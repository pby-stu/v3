// 报告数据收集工具

import {getCollectiveActivities, getCurrentUser, getHonorAwards, getLaborActivities, getSocialWork} from '@/db/api'
import type {
  CollectiveActivityItem,
  FullReportData,
  HonorAwardItem,
  LaborActivityItem,
  LaborReportData,
  QualityReportData,
  SocialWorkItem,
  SortOption
} from '@/types/report'

// 计算集体活动总分（满分5分）
function calculateCollectiveScore(activities: CollectiveActivityItem[]): number {
  const score = activities.reduce((sum, item) => sum + item.score, 0)
  return Math.min(score, 5)
}

// 计算社会工作总分（满分2分）
function calculateSocialScore(works: SocialWorkItem[]): number {
  // 社会工作只计最高分，不累计
  if (works.length === 0) return 0
  const maxScore = Math.max(...works.map((w) => w.score))
  return Math.min(maxScore, 2)
}

// 计算荣誉获奖总分（满分8分）
function calculateHonorScore(awards: HonorAwardItem[]): number {
  const score = awards.reduce((sum, item) => sum + item.score, 0)
  return Math.min(score, 8)
}

// 计算劳育分类得分
function calculateLaborCategoryScores(activities: LaborActivityItem[]): {[category: string]: number} {
  const categoryScores: {[category: string]: number} = {}
  activities.forEach((activity) => {
    if (!categoryScores[activity.category]) {
      categoryScores[activity.category] = 0
    }
    categoryScores[activity.category] += activity.score
  })
  return categoryScores
}

// 按类别排序
function sortByCategory<T extends {category?: string; level?: string}>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const categoryA = a.category || a.level || ''
    const categoryB = b.category || b.level || ''
    return categoryA.localeCompare(categoryB, 'zh-CN')
  })
}

// 按时间排序
function sortByTime<T extends {date?: string; createdAt: string}>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const dateA = a.date || a.createdAt
    const dateB = b.date || b.createdAt
    return new Date(dateB).getTime() - new Date(dateA).getTime()
  })
}

// 收集素质拓展数据
export async function collectQualityData(userId: string, sortBy: SortOption = 'time'): Promise<QualityReportData> {
  // 获取数据
  const collectiveActivities = await getCollectiveActivities(userId)
  const socialWorks = await getSocialWork(userId)
  const honorAwards = await getHonorAwards(userId)

  // 转换为报告格式
  const collectiveItems: CollectiveActivityItem[] = collectiveActivities.map((item) => ({
    id: item.id,
    activityName: item.activity_name,
    level: item.activity_level,
    date: item.activity_date || '',
    score: item.score,
    proofImages: item.proof_images || [],
    createdAt: item.created_at
  }))

  const socialItems: SocialWorkItem[] = socialWorks.map((item) => ({
    id: item.id,
    positionName: item.position_name,
    level: item.position_level,
    startDate: item.start_date || '',
    endDate: item.end_date || '',
    score: item.score,
    proofImages: item.proof_images || [],
    createdAt: item.created_at
  }))

  const honorItems: HonorAwardItem[] = honorAwards.map((item) => ({
    id: item.id,
    awardName: item.award_name,
    category: item.award_category,
    level: item.award_level,
    date: item.award_date || '',
    ranking: item.ranking || undefined,
    score: item.score,
    certificateImages: item.certificate_images || [],
    createdAt: item.created_at
  }))

  // 排序
  const sortedCollective = sortBy === 'category' ? sortByCategory(collectiveItems) : sortByTime(collectiveItems)
  const sortedSocial = sortBy === 'category' ? sortByCategory(socialItems) : sortByTime(socialItems)
  const sortedHonor = sortBy === 'category' ? sortByCategory(honorItems) : sortByTime(honorItems)

  // 计算得分
  const collectiveScore = calculateCollectiveScore(collectiveItems)
  const socialScore = calculateSocialScore(socialItems)
  const honorScore = calculateHonorScore(honorItems)
  const totalScore = collectiveScore + socialScore + honorScore

  return {
    collectiveActivities: sortedCollective,
    socialWorks: sortedSocial,
    honorAwards: sortedHonor,
    totalScore,
    collectiveScore,
    socialScore,
    honorScore
  }
}

// 收集劳育数据
export async function collectLaborData(userId: string, sortBy: SortOption = 'time'): Promise<LaborReportData> {
  // 获取数据
  const laborActivities = await getLaborActivities(userId)

  // 转换为报告格式
  const laborItems: LaborActivityItem[] = laborActivities.map((item) => ({
    id: item.id,
    activityName: item.activity_name,
    category: item.category,
    type: item.activity_type,
    score: item.score,
    proofImages: item.proof_images || [],
    createdAt: item.created_at
  }))

  // 排序
  const sortedActivities = sortBy === 'category' ? sortByCategory(laborItems) : sortByTime(laborItems)

  // 计算得分
  const categoryScores = calculateLaborCategoryScores(laborItems)
  const totalScore = Object.values(categoryScores).reduce((sum, score) => sum + score, 0)

  return {
    activities: sortedActivities,
    totalScore,
    categoryScores
  }
}

// 收集完整报告数据
export async function collectFullReportData(userId: string, sortBy: SortOption = 'time'): Promise<FullReportData> {
  // 获取用户信息
  const profile = await getCurrentUser()

  // 收集数据
  const quality = await collectQualityData(userId, sortBy)
  const labor = await collectLaborData(userId, sortBy)

  return {
    studentName: profile?.name || '未知',
    studentId: profile?.student_id || '未知',
    quality,
    labor,
    generatedAt: new Date().toISOString()
  }
}
