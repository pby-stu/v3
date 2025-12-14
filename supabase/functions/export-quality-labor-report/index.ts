import {serve} from 'https://deno.land/std@0.168.0/http/server.ts'
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  ImageRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle
} from 'npm:docx@8.5.0'

// CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
}

// 报告数据接口
interface ReportData {
  studentName: string
  studentId: string
  quality: {
    collectiveActivities: Array<{
      activityName: string
      level: string
      date: string
      score: number
      hours?: number
      role?: string
      certificateImages: string[]
    }>
    socialWork: Array<{
      roleName: string
      level: string
      department: string
      startDate: string
      endDate: string
      score: number
      certificateImages: string[]
    }>
    honors: Array<{
      honorName: string
      level: string
      date: string
      ranking?: string
      score: number
      certificateImages: string[]
    }>
    totalScore: number
    collectiveScore: number
    socialScore: number
    honorScore: number
  }
  labor: {
    activities: Array<{
      activityName: string
      date: string
      hours: number
      score: number
      campus: string
      certificateImages: string[]
    }>
    totalHours: number
    totalScore: number
  }
}

// 工具函数：创建标题段落
function createHeading(text: string, level: HeadingLevel = HeadingLevel.HEADING_1) {
  return new Paragraph({
    text,
    heading: level,
    spacing: {after: 200},
    alignment: AlignmentType.LEFT
  })
}

// 工具函数：创建普通段落
function createParagraph(text: string, bold = false) {
  return new Paragraph({
    children: [
      new TextRun({
        text,
        bold
      })
    ],
    spacing: {after: 100},
    alignment: AlignmentType.LEFT
  })
}

// 工具函数：创建表格单元格
function createCell(text: string, options: {bold?: boolean; width?: number; center?: boolean} = {}) {
  return new TableCell({
    width: {
      size: options.width ?? 2000,
      type: WidthType.DXA
    },
    children: [
      new Paragraph({
        children: [
          new TextRun({
            text,
            bold: options.bold ?? false
          })
        ],
        alignment: options.center ? AlignmentType.CENTER : AlignmentType.LEFT
      })
    ]
  })
}

// 生成素质拓展部分表格
function createQualityTable(data: ReportData['quality']) {
  const rows: TableRow[] = []

  // 表头
  rows.push(
    new TableRow({
      children: [
        createCell('类型', {bold: true, center: true}),
        createCell('名称', {bold: true, center: true}),
        createCell('级别/职务', {bold: true, center: true}),
        createCell('时间', {bold: true, center: true}),
        createCell('时长/排名', {bold: true, center: true}),
        createCell('评分', {bold: true, center: true})
      ]
    })
  )

  // 集体活动
  data.collectiveActivities.forEach((item) => {
    rows.push(
      new TableRow({
        children: [
          createCell('集体活动'),
          createCell(item.activityName),
          createCell(item.level),
          createCell(item.date),
          createCell(item.hours ? `${item.hours}小时` : ''),
          createCell(item.score.toFixed(2), {center: true})
        ]
      })
    )
  })

  // 社会工作
  data.socialWork.forEach((item) => {
    rows.push(
      new TableRow({
        children: [
          createCell('社会工作'),
          createCell(item.roleName),
          createCell(`${item.level} - ${item.department}`),
          createCell(`${item.startDate} 至 ${item.endDate}`),
          createCell(item.roleName),
          createCell(item.score.toFixed(2), {center: true})
        ]
      })
    )
  })

  // 荣誉获奖
  data.honors.forEach((item) => {
    rows.push(
      new TableRow({
        children: [
          createCell('荣誉获奖'),
          createCell(item.honorName),
          createCell(item.level),
          createCell(item.date),
          createCell(item.ranking ?? ''),
          createCell(item.score.toFixed(2), {center: true})
        ]
      })
    )
  })

  return new Table({
    width: {
      size: 100,
      type: WidthType.PERCENTAGE
    },
    rows,
    borders: {
      top: {style: BorderStyle.SINGLE, size: 1, color: '000000'},
      bottom: {style: BorderStyle.SINGLE, size: 1, color: '000000'},
      left: {style: BorderStyle.SINGLE, size: 1, color: '000000'},
      right: {style: BorderStyle.SINGLE, size: 1, color: '000000'},
      insideHorizontal: {style: BorderStyle.SINGLE, size: 1, color: '000000'},
      insideVertical: {style: BorderStyle.SINGLE, size: 1, color: '000000'}
    }
  })
}

// 生成劳育部分表格
function createLaborTable(data: ReportData['labor']) {
  const rows: TableRow[] = []

  // 表头
  rows.push(
    new TableRow({
      children: [
        createCell('活动名称', {bold: true, center: true}),
        createCell('时间', {bold: true, center: true}),
        createCell('地点', {bold: true, center: true}),
        createCell('时长', {bold: true, center: true}),
        createCell('评分', {bold: true, center: true})
      ]
    })
  )

  data.activities.forEach((item) => {
    rows.push(
      new TableRow({
        children: [
          createCell(item.activityName),
          createCell(item.date),
          createCell(item.campus),
          createCell(`${item.hours}小时`),
          createCell(item.score.toFixed(2), {center: true})
        ]
      })
    )
  })

  return new Table({
    width: {
      size: 100,
      type: WidthType.PERCENTAGE
    },
    rows,
    borders: {
      top: {style: BorderStyle.SINGLE, size: 1, color: '000000'},
      bottom: {style: BorderStyle.SINGLE, size: 1, color: '000000'},
      left: {style: BorderStyle.SINGLE, size: 1, color: '000000'},
      right: {style: BorderStyle.SINGLE, size: 1, color: '000000'},
      insideHorizontal: {style: BorderStyle.SINGLE, size: 1, color: '000000'},
      insideVertical: {style: BorderStyle.SINGLE, size: 1, color: '000000'}
    }
  })
}

// 生成 Word 文档
async function generateWordDocument(data: ReportData): Promise<Uint8Array> {
  const sections: Paragraph[] = []

  // 标题
  sections.push(
    new Paragraph({
      children: [
        new TextRun({
          text: '综合测评报告',
          bold: true,
          size: 32
        })
      ],
      spacing: {after: 300},
      alignment: AlignmentType.CENTER
    })
  )

  // 基本信息
  sections.push(createHeading('一、基本信息', HeadingLevel.HEADING_2))
  sections.push(createParagraph(`学生姓名：${data.studentName}`))
  sections.push(createParagraph(`学号：${data.studentId}`))

  // 素质拓展部分
  sections.push(createHeading('二、素质拓展测评成绩', HeadingLevel.HEADING_2))
  sections.push(createParagraph(`总分：${data.quality.totalScore.toFixed(2)}分`, true))
  sections.push(
    createParagraph(
      `其中：集体活动分 ${data.quality.collectiveScore.toFixed(
        2
      )} 分，社会工作分 ${data.quality.socialScore.toFixed(
        2
      )} 分，荣誉获奖分 ${data.quality.honorScore.toFixed(2)} 分。`
    )
  )

  sections.push(createParagraph('详细记录如下：'))
  sections.push(createParagraph(''))
  sections.push(createParagraph('（一）集体活动、社会工作及荣誉获奖情况：'))
  sections.push(createParagraph(''))

  sections.push(createParagraph('1. 集体活动、社会工作及荣誉获奖明细表：'))
  sections.push(createParagraph(''))
  sections.push(createQualityTable(data.quality) as any)
  sections.push(createParagraph(''))

  // 劳育部分
  sections.push(createHeading('三、劳育评价成绩', HeadingLevel.HEADING_2))
  sections.push(createParagraph(`总时长：${data.labor.totalHours}小时`, true))
  sections.push(createParagraph(`劳育评价总分：${data.labor.totalScore}分`, true))

  sections.push(createParagraph('详细记录如下：'))
  sections.push(createParagraph(''))
  sections.push(createParagraph('1. 劳育活动明细表：'))
  sections.push(createParagraph(''))
  sections.push(createLaborTable(data.labor) as any)

  // 创建文档
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: sections
      }
    ]
  })

  // 生成文档
  const buffer = await Packer.toBuffer(doc)
  return buffer
}

serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', {headers: corsHeaders})
  }

  try {
    // 解析请求数据
    const data: ReportData = await req.json()

    // 生成Word文档
    const docBuffer = await generateWordDocument(data)

    // 生成一个只包含 ASCII 字符的安全文件名（避免 Edge Runtime ByteString 错误）
    const safeFileName = `report_${Date.now()}.docx`

    // 返回文档
    return new Response(docBuffer, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="${safeFileName}"`
      }
    })
  } catch (error) {
    console.error('生成文档失败:', error)
    return new Response(JSON.stringify({error: (error as Error).message}), {
      status: 500,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json'
      }
    })
  }
})
