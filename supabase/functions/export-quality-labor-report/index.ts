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
      proofImages: string[]
    }>
    socialWorks: Array<{
      positionName: string
      level: string
      startDate: string
      endDate: string
      score: number
      proofImages: string[]
    }>
    honorAwards: Array<{
      awardName: string
      category: string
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
      category: string
      type: string
      score: number
      proofImages: string[]
    }>
    totalScore: number
    categoryScores: {[key: string]: number}
  }
  generatedAt: string
}

// 下载图片并转换为Buffer
async function downloadImage(url: string): Promise<Uint8Array | null> {
  try {
    const response = await fetch(url)
    if (!response.ok) return null
    const arrayBuffer = await response.arrayBuffer()
    return new Uint8Array(arrayBuffer)
  } catch (error) {
    console.error('下载图片失败:', url, error)
    return null
  }
}

// 创建标题段落
function createHeading(text: string, level: HeadingLevel): Paragraph {
  return new Paragraph({
    text,
    heading: level,
    alignment: AlignmentType.CENTER,
    spacing: {before: 200, after: 200}
  })
}

// 创建普通段落
function createParagraph(text: string, bold: boolean = false): Paragraph {
  return new Paragraph({
    children: [
      new TextRun({
        text,
        bold,
        size: 24
      })
    ],
    spacing: {before: 100, after: 100}
  })
}

// 创建图片段落
async function createImageParagraph(imageUrl: string): Promise<Paragraph | null> {
  const imageData = await downloadImage(imageUrl)
  if (!imageData) return null

  return new Paragraph({
    children: [
      new ImageRun({
        data: imageData,
        transformation: {
          width: 400,
          height: 300
        }
      })
    ],
    alignment: AlignmentType.CENTER,
    spacing: {before: 100, after: 100}
  })
}

// 创建分数表格
function createScoreTable(items: Array<{label: string; value: string}>): Table {
  const rows = items.map(
    (item) =>
      new TableRow({
        children: [
          new TableCell({
            children: [new Paragraph({text: item.label})],
            width: {size: 30, type: WidthType.PERCENTAGE}
          }),
          new TableCell({
            children: [new Paragraph({text: item.value})],
            width: {size: 70, type: WidthType.PERCENTAGE}
          })
        ]
      })
  )

  return new Table({
    rows,
    width: {size: 100, type: WidthType.PERCENTAGE},
    borders: {
      top: {style: BorderStyle.SINGLE, size: 1},
      bottom: {style: BorderStyle.SINGLE, size: 1},
      left: {style: BorderStyle.SINGLE, size: 1},
      right: {style: BorderStyle.SINGLE, size: 1},
      insideHorizontal: {style: BorderStyle.SINGLE, size: 1},
      insideVertical: {style: BorderStyle.SINGLE, size: 1}
    }
  })
}

// 生成Word文档
async function generateWordDocument(data: ReportData): Promise<Uint8Array> {
  const sections: Paragraph[] = []

  // 文档标题
  sections.push(createHeading('综合测评报告', HeadingLevel.HEADING_1))
  sections.push(createParagraph(`学生姓名：${data.studentName}`))
  sections.push(createParagraph(`学号：${data.studentId}`))
  sections.push(createParagraph(`生成时间：${new Date(data.generatedAt).toLocaleString('zh-CN')}`))
  sections.push(new Paragraph({text: ''})) // 空行

  // 素质拓展测评部分
  sections.push(createHeading('一、素质拓展测评', HeadingLevel.HEADING_2))

  // 集体活动
  if (data.quality.collectiveActivities.length > 0) {
    sections.push(createHeading('（一）集体活动', HeadingLevel.HEADING_3))
    for (const activity of data.quality.collectiveActivities) {
      sections.push(createParagraph(`活动名称：${activity.activityName}`, true))
      sections.push(createParagraph(`活动级别：${activity.level}`))
      sections.push(createParagraph(`活动日期：${activity.date}`))
      sections.push(createParagraph(`得分：${activity.score}分`))

      // 添加证明图片
      if (activity.proofImages && activity.proofImages.length > 0) {
        sections.push(createParagraph('证明材料：'))
        for (const imageUrl of activity.proofImages) {
          const imageParagraph = await createImageParagraph(imageUrl)
          if (imageParagraph) sections.push(imageParagraph)
        }
      }
      sections.push(new Paragraph({text: ''})) // 空行
    }
    sections.push(createParagraph(`集体活动总分：${data.quality.collectiveScore}分`, true))
    sections.push(new Paragraph({text: ''}))
  }

  // 社会工作
  if (data.quality.socialWorks.length > 0) {
    sections.push(createHeading('（二）社会工作', HeadingLevel.HEADING_3))
    for (const work of data.quality.socialWorks) {
      sections.push(createParagraph(`职务名称：${work.positionName}`, true))
      sections.push(createParagraph(`职务级别：${work.level}`))
      sections.push(createParagraph(`任职时间：${work.startDate} 至 ${work.endDate}`))
      sections.push(createParagraph(`得分：${work.score}分`))

      // 添加证明图片
      if (work.proofImages && work.proofImages.length > 0) {
        sections.push(createParagraph('证明材料：'))
        for (const imageUrl of work.proofImages) {
          const imageParagraph = await createImageParagraph(imageUrl)
          if (imageParagraph) sections.push(imageParagraph)
        }
      }
      sections.push(new Paragraph({text: ''}))
    }
    sections.push(createParagraph(`社会工作总分：${data.quality.socialScore}分`, true))
    sections.push(new Paragraph({text: ''}))
  }

  // 荣誉获奖
  if (data.quality.honorAwards.length > 0) {
    sections.push(createHeading('（三）荣誉获奖', HeadingLevel.HEADING_3))
    for (const award of data.quality.honorAwards) {
      sections.push(createParagraph(`奖项名称：${award.awardName}`, true))
      sections.push(createParagraph(`奖项类别：${award.category}`))
      sections.push(createParagraph(`奖项级别：${award.level}`))
      sections.push(createParagraph(`获奖日期：${award.date}`))
      if (award.ranking) {
        sections.push(createParagraph(`排名：${award.ranking}`))
      }
      sections.push(createParagraph(`得分：${award.score}分`))

      // 添加证书图片
      if (award.certificateImages && award.certificateImages.length > 0) {
        sections.push(createParagraph('证书材料：'))
        for (const imageUrl of award.certificateImages) {
          const imageParagraph = await createImageParagraph(imageUrl)
          if (imageParagraph) sections.push(imageParagraph)
        }
      }
      sections.push(new Paragraph({text: ''}))
    }
    sections.push(createParagraph(`荣誉获奖总分：${data.quality.honorScore}分`, true))
    sections.push(new Paragraph({text: ''}))
  }

  sections.push(createParagraph(`素质拓展测评总分：${data.quality.totalScore}分`, true))
  sections.push(new Paragraph({text: ''}))

  // 劳育评价部分
  if (data.labor.activities.length > 0) {
    sections.push(createHeading('二、劳育评价', HeadingLevel.HEADING_2))

    for (const activity of data.labor.activities) {
      sections.push(createParagraph(`活动名称：${activity.activityName}`, true))
      sections.push(createParagraph(`活动类别：${activity.category}`))
      sections.push(createParagraph(`活动类型：${activity.type}`))
      sections.push(createParagraph(`得分：${activity.score}分`))

      // 添加证明图片
      if (activity.proofImages && activity.proofImages.length > 0) {
        sections.push(createParagraph('证明材料：'))
        for (const imageUrl of activity.proofImages) {
          const imageParagraph = await createImageParagraph(imageUrl)
          if (imageParagraph) sections.push(imageParagraph)
        }
      }
      sections.push(new Paragraph({text: ''}))
    }

    // 分类得分统计
    sections.push(createParagraph('分类得分统计：', true))
    for (const [category, score] of Object.entries(data.labor.categoryScores)) {
      sections.push(createParagraph(`${category}：${score}分`))
    }
    sections.push(new Paragraph({text: ''}))
    sections.push(createParagraph(`劳育评价总分：${data.labor.totalScore}分`, true))
  }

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
  return new Uint8Array(buffer)
}

serve(async (req) => {
  // 处理CORS预检请求
  if (req.method === 'OPTIONS') {
    return new Response('ok', {headers: corsHeaders})
  }

  try {
    // 解析请求数据
    const data: ReportData = await req.json()

    // 生成Word文档
    const docBuffer = await generateWordDocument(data)

    // 返回文档
    return new Response(docBuffer, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="综合测评报告_${data.studentName}_${Date.now()}.docx"`
      }
    })
  } catch (error) {
    console.error('生成文档失败:', error)
    return new Response(JSON.stringify({error: error.message}), {
      status: 500,
      headers: {...corsHeaders, 'Content-Type': 'application/json'}
    })
  }
})
