// 报告数据类型定义

// 集体活动项
export interface CollectiveActivityItem {
  id: string
  activityName: string
  level: string // 校级及以上/院级/班级
  date: string
  score: number
  proofImages: string[]
  createdAt: string
}

// 社会工作项
export interface SocialWorkItem {
  id: string
  positionName: string
  level: string
  startDate: string
  endDate: string
  score: number
  proofImages: string[]
  createdAt: string
}

// 荣誉获奖项
export interface HonorAwardItem {
  id: string
  awardName: string
  category: string // 学术科研与技能类/集体获奖类/先进个人类
  level: string
  date: string
  ranking?: string
  score: number
  certificateImages: string[]
  createdAt: string
}

// 劳育活动项
export interface LaborActivityItem {
  id: string
  activityName: string
  category: string
  type: string
  score: number
  proofImages: string[]
  createdAt: string
}

// 素质拓展报告数据
export interface QualityReportData {
  collectiveActivities: CollectiveActivityItem[]
  socialWorks: SocialWorkItem[]
  honorAwards: HonorAwardItem[]
  totalScore: number
  collectiveScore: number
  socialScore: number
  honorScore: number
}

// 劳育报告数据
export interface LaborReportData {
  activities: LaborActivityItem[]
  totalScore: number
  categoryScores: {
    [category: string]: number
  }
}

// 完整报告数据
export interface FullReportData {
  studentName: string
  studentId: string
  quality: QualityReportData
  labor: LaborReportData
  generatedAt: string
}

// 排序选项
export type SortOption = 'category' | 'time'

// 导出选项
export interface ExportOptions {
  sortBy: SortOption
  includeQuality: boolean
  includeLaborEducation: boolean
  format: 'docx' | 'pdf'
}
