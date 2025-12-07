// 数据库API封装
import {supabase} from '@/client/supabase'
import type {
  AwardCatalog,
  Class,
  CollectiveActivity,
  ComprehensiveScore,
  Grade,
  HonorAward,
  ImageFingerprint,
  LaborActivity,
  MoralEvaluation,
  Profile,
  SocialWork
} from './types'

// ============ 用户相关 ============
export async function getCurrentUser(): Promise<Profile | null> {
  const {
    data: {user}
  } = await supabase.auth.getUser()
  if (!user) return null

  const {data} = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle()

  return data
}

export async function updateProfile(userId: string, updates: Partial<Profile>): Promise<boolean> {
  const {error} = await supabase.from('profiles').update(updates).eq('id', userId)

  return !error
}

export async function getAllProfiles(): Promise<Profile[]> {
  const {data} = await supabase.from('profiles').select('*').order('created_at', {ascending: false})

  return Array.isArray(data) ? data : []
}

// ============ 班级相关 ============
export async function getAllClasses(): Promise<Class[]> {
  const {data} = await supabase.from('classes').select('*').order('name', {ascending: true})

  return Array.isArray(data) ? data : []
}

export async function getClassById(classId: string): Promise<Class | null> {
  const {data} = await supabase.from('classes').select('*').eq('id', classId).maybeSingle()

  return data
}

export async function getClassStudents(classId: string): Promise<Profile[]> {
  const {data} = await supabase
    .from('profiles')
    .select('*')
    .eq('class_id', classId)
    .order('student_id', {ascending: true})

  return Array.isArray(data) ? data : []
}

// ============ 集体活动相关 ============
export async function getCollectiveActivities(userId: string): Promise<CollectiveActivity[]> {
  const {data} = await supabase
    .from('collective_activities')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', {ascending: false})

  return Array.isArray(data) ? data : []
}

export async function createCollectiveActivity(
  activity: Omit<CollectiveActivity, 'id' | 'created_at'>
): Promise<CollectiveActivity | null> {
  const {data} = await supabase.from('collective_activities').insert(activity).select().maybeSingle()

  return data
}

export async function updateCollectiveActivity(id: string, updates: Partial<CollectiveActivity>): Promise<boolean> {
  const {error} = await supabase.from('collective_activities').update(updates).eq('id', id)

  return !error
}

export async function deleteCollectiveActivity(id: string): Promise<boolean> {
  const {error} = await supabase.from('collective_activities').delete().eq('id', id)

  return !error
}

export async function getPendingCollectiveActivities(classId: string): Promise<CollectiveActivity[]> {
  const {data} = await supabase
    .from('collective_activities')
    .select('*, profiles!inner(class_id, name, student_id)')
    .eq('status', 'pending')
    .eq('profiles.class_id', classId)
    .order('created_at', {ascending: false})

  return Array.isArray(data) ? data : []
}

// 获取所有待审核的集体活动（辅导员用）
export async function getAllPendingCollectiveActivities(): Promise<CollectiveActivity[]> {
  const {data} = await supabase
    .from('collective_activities')
    .select('*, profiles!inner(class_id, name, student_id, classes(name))')
    .eq('status', 'pending')
    .order('created_at', {ascending: false})

  return Array.isArray(data) ? data : []
}

// ============ 社会工作相关 ============
export async function getSocialWork(userId: string): Promise<SocialWork[]> {
  const {data} = await supabase
    .from('social_work')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', {ascending: false})

  return Array.isArray(data) ? data : []
}

export async function createSocialWork(work: Omit<SocialWork, 'id' | 'created_at'>): Promise<SocialWork | null> {
  const {data} = await supabase.from('social_work').insert(work).select().maybeSingle()

  return data
}

export async function updateSocialWork(id: string, updates: Partial<SocialWork>): Promise<boolean> {
  const {error} = await supabase.from('social_work').update(updates).eq('id', id)

  return !error
}

export async function deleteSocialWork(id: string): Promise<boolean> {
  const {error} = await supabase.from('social_work').delete().eq('id', id)

  return !error
}

// ============ 荣誉获奖相关 ============
export async function getHonorAwards(userId: string): Promise<HonorAward[]> {
  const {data} = await supabase
    .from('honors_awards')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', {ascending: false})

  return Array.isArray(data) ? data : []
}

export async function createHonorAward(award: Omit<HonorAward, 'id' | 'created_at'>): Promise<HonorAward | null> {
  const {data} = await supabase.from('honors_awards').insert(award).select().maybeSingle()

  return data
}

export async function updateHonorAward(id: string, updates: Partial<HonorAward>): Promise<boolean> {
  const {error} = await supabase.from('honors_awards').update(updates).eq('id', id)

  return !error
}

export async function deleteHonorAward(id: string): Promise<boolean> {
  const {error} = await supabase.from('honors_awards').delete().eq('id', id)

  return !error
}

export async function getPendingHonorAwards(): Promise<HonorAward[]> {
  const {data} = await supabase
    .from('honors_awards')
    .select('*, profiles!inner(class_id, name, student_id, classes(name))')
    .eq('status', 'pending')
    .order('created_at', {ascending: false})

  return Array.isArray(data) ? data : []
}

// 按班级获取待审核的荣誉获奖
export async function getPendingHonorAwardsByClass(classId: string): Promise<HonorAward[]> {
  const {data} = await supabase
    .from('honors_awards')
    .select('*, profiles!inner(class_id, name, student_id)')
    .eq('status', 'pending')
    .eq('profiles.class_id', classId)
    .order('created_at', {ascending: false})

  return Array.isArray(data) ? data : []
}

// ============ 德育评价相关 ============
export async function getMoralEvaluations(userId: string, semester: string): Promise<MoralEvaluation[]> {
  const {data} = await supabase
    .from('moral_evaluations')
    .select('*')
    .eq('user_id', userId)
    .eq('semester', semester)
    .order('created_at', {ascending: false})

  return Array.isArray(data) ? data : []
}

export async function createMoralEvaluation(
  evaluation: Omit<MoralEvaluation, 'id' | 'created_at'>
): Promise<MoralEvaluation | null> {
  const {data} = await supabase.from('moral_evaluations').insert(evaluation).select().maybeSingle()

  return data
}

export async function getSelfEvaluation(userId: string, semester: string): Promise<MoralEvaluation | null> {
  const {data} = await supabase
    .from('moral_evaluations')
    .select('*')
    .eq('user_id', userId)
    .eq('semester', semester)
    .eq('is_self_evaluation', true)
    .maybeSingle()

  return data
}

export async function getClassMoralEvaluations(classId: string, semester: string): Promise<MoralEvaluation[]> {
  const {data} = await supabase
    .from('moral_evaluations')
    .select('*, profiles!inner(class_id)')
    .eq('profiles.class_id', classId)
    .eq('semester', semester)
    .order('created_at', {ascending: false})

  return Array.isArray(data) ? data : []
}

// ============ 成绩相关 ============
export async function getGrades(userId: string): Promise<Grade[]> {
  const {data} = await supabase.from('grades').select('*').eq('user_id', userId).order('semester', {ascending: false})

  return Array.isArray(data) ? data : []
}

export async function createGrade(grade: Omit<Grade, 'id' | 'created_at'>): Promise<Grade | null> {
  const {data} = await supabase.from('grades').insert(grade).select().maybeSingle()

  return data
}

export async function batchCreateGrades(grades: Omit<Grade, 'id' | 'created_at'>[]): Promise<boolean> {
  const {error} = await supabase.from('grades').insert(grades)

  return !error
}

// ============ 奖项名录相关 ============
export async function getAwardCatalog(): Promise<AwardCatalog[]> {
  const {data} = await supabase.from('award_catalog').select('*').order('award_category', {ascending: true})

  return Array.isArray(data) ? data : []
}

export async function createAwardCatalog(award: Omit<AwardCatalog, 'id' | 'created_at'>): Promise<AwardCatalog | null> {
  const {data} = await supabase.from('award_catalog').insert(award).select().maybeSingle()

  return data
}

export async function batchCreateAwardCatalog(awards: Omit<AwardCatalog, 'id' | 'created_at'>[]): Promise<boolean> {
  const {error} = await supabase.from('award_catalog').insert(awards)

  return !error
}

// ============ 综测计算相关 ============
export async function calculateComprehensiveScore(userId: string, semester: string): Promise<ComprehensiveScore> {
  // 获取集体活动分数
  const activities = await getCollectiveActivities(userId)
  const approvedActivities = activities.filter((a) => a.status === 'approved' && a.semester === semester)
  const collectiveActivityScore = Math.min(
    approvedActivities.reduce((sum, a) => sum + a.score, 0),
    5
  )
  // 计算集体活动自评分数（所有记录的分数总和）
  const collectiveActivitySelfScore = Math.min(
    activities.filter((a) => a.semester === semester).reduce((sum, a) => sum + a.score, 0),
    5
  )

  // 获取社会工作分数
  const socialWorks = await getSocialWork(userId)
  const approvedSocialWorks = socialWorks.filter((w) => w.status === 'approved')
  const socialWorkScore = Math.min(
    approvedSocialWorks.reduce((sum, w) => sum + w.score, 0),
    2
  )
  // 计算社会工作自评分数（所有记录的分数总和）
  const socialWorkSelfScore = Math.min(
    socialWorks.reduce((sum, w) => sum + w.score, 0),
    2
  )

  // 获取荣誉获奖分数
  const awards = await getHonorAwards(userId)
  const approvedAwards = awards.filter((a) => a.status === 'approved')
  const honorAwardScore = Math.min(
    approvedAwards.reduce((sum, a) => sum + a.score, 0),
    8
  )
  // 计算荣誉获奖自评分数（所有记录的分数总和）
  const honorAwardSelfScore = Math.min(
    awards.reduce((sum, a) => sum + a.score, 0),
    8
  )

  // 计算操行成绩
  const qualityScore = collectiveActivityScore + socialWorkScore + honorAwardScore
  const conductScore = Math.min(qualityScore / 2, 10)

  // 获取德育评价
  const moralEvals = await getMoralEvaluations(userId, semester)
  const moralScore =
    moralEvals.length > 0 ? moralEvals.reduce((sum, e) => sum + e.score, 0) / moralEvals.length / 10 : 0

  // 获取智育成绩
  const grades = await getGrades(userId)
  const semesterGrades = grades.filter((g) => g.semester === semester)
  let intellectualScore = 0
  if (semesterGrades.length > 0) {
    const totalCredits = semesterGrades.reduce((sum, g) => sum + g.credit, 0)
    const weightedScore = semesterGrades.reduce((sum, g) => sum + g.score * g.credit, 0)
    intellectualScore = totalCredits > 0 ? (weightedScore / totalCredits / 100) * 70 : 0
  }

  // 获取体育成绩
  const peGrades = grades.filter((g) => g.course_type === 'pe' && g.semester === semester)
  const physicalScore =
    peGrades.length > 0 ? (peGrades.reduce((sum, g) => sum + g.score, 0) / peGrades.length / 100) * 10 : 0

  // 计算总分
  const totalScore = moralScore + conductScore + intellectualScore + physicalScore

  return {
    userId,
    moralScore,
    conductScore,
    intellectualScore,
    physicalScore,
    totalScore,
    collectiveActivityScore,
    socialWorkScore,
    honorAwardScore,
    collectiveActivitySelfScore,
    socialWorkSelfScore,
    honorAwardSelfScore
  }
}

// ============ 图片指纹相关 ============

/**
 * 检查图片指纹是否已存在（基于 user_id + scope）
 * @param fingerprint 图片MD5指纹
 * @param userId 用户ID
 * @param scope 作用范围（quality: 素质拓展, five_education: 五育评价）
 * @returns 已存在的指纹记录，不存在则返回null
 */
export async function checkImageFingerprint(
  fingerprint: string,
  userId: string,
  scope: string
): Promise<ImageFingerprint | null> {
  const {data} = await supabase
    .from('image_fingerprints')
    .select('*')
    .eq('fingerprint', fingerprint)
    .eq('uploaded_by', userId)
    .eq('scope', scope)
    .maybeSingle()

  return data
}

/**
 * 保存图片指纹
 * @param fingerprint 图片指纹信息
 * @returns 是否保存成功
 */
export async function saveImageFingerprint(
  fingerprint: Omit<ImageFingerprint, 'id' | 'uploaded_at'>
): Promise<boolean> {
  const {error} = await supabase.from('image_fingerprints').insert(fingerprint)

  return !error
}

/**
 * 删除图片指纹
 * @param fingerprint 图片MD5指纹
 * @returns 是否删除成功
 */
export async function deleteImageFingerprint(fingerprint: string): Promise<boolean> {
  const {error} = await supabase.from('image_fingerprints').delete().eq('fingerprint', fingerprint)

  return !error
}

/**
 * 根据文件路径删除图片指纹
 * @param filePath 文件路径
 * @returns 是否删除成功
 */
export async function deleteImageFingerprintByPath(filePath: string): Promise<boolean> {
  const {error} = await supabase.from('image_fingerprints').delete().eq('file_path', filePath)

  return !error
}

/**
 * 获取用户上传的所有图片指纹
 * @param userId 用户ID
 * @returns 图片指纹列表
 */
export async function getUserImageFingerprints(userId: string): Promise<ImageFingerprint[]> {
  const {data} = await supabase
    .from('image_fingerprints')
    .select('*')
    .eq('uploaded_by', userId)
    .order('uploaded_at', {ascending: false})

  return Array.isArray(data) ? data : []
}

// ==================== 劳动教育活动相关 ====================

/**
 * 获取用户的劳动教育活动记录
 * @param userId 用户ID
 * @returns 劳动教育活动列表
 */
export async function getLaborActivities(userId: string): Promise<LaborActivity[]> {
  const {data} = await supabase
    .from('labor_activities')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', {ascending: false})

  return Array.isArray(data) ? data : []
}

/**
 * 创建劳动教育活动记录
 */
export async function createLaborActivity(activity: {
  user_id: string
  category: string
  activity_name: string
  activity_type: string
  proof_images: string[]
  score: number
}): Promise<LaborActivity | null> {
  const {data} = await supabase
    .from('labor_activities')
    .insert({
      user_id: activity.user_id,
      category: activity.category,
      activity_name: activity.activity_name,
      activity_type: activity.activity_type,
      proof_images: activity.proof_images,
      score: activity.score,
      final_score: 0,
      status: 'pending'
    })
    .select()
    .maybeSingle()

  return data
}

/**
 * 更新劳动教育活动记录
 */
export async function updateLaborActivity(
  id: string,
  updates: {
    category?: string
    activity_name?: string
    activity_type?: string
    proof_images?: string[]
    score?: number
    status?: string
  }
): Promise<LaborActivity | null> {
  const {data} = await supabase.from('labor_activities').update(updates).eq('id', id).select().maybeSingle()

  return data
}

/**
 * 删除劳动教育活动记录
 */
export async function deleteLaborActivity(id: string): Promise<boolean> {
  const {error} = await supabase.from('labor_activities').delete().eq('id', id)
  return !error
}

/**
 * 获取用户的五育自评分数
 * @param userId 用户ID
 * @returns 五育自评分数
 */
export async function getFiveEducationSelfScores(userId: string): Promise<{
  moralSelfScore: number
  intellectualSelfScore: number
  physicalSelfScore: number
  aestheticSelfScore: number
  laborSelfScore: number
}> {
  // 德育自评分数（从德育评价表获取）
  const {data: moralData} = await supabase
    .from('moral_evaluations')
    .select('score')
    .eq('evaluated_user_id', userId)
    .eq('is_self_evaluation', true)
    .maybeSingle()

  const moralSelfScore = moralData?.score || 0

  // 智育自评分数（暂时返回0，需要从课程成绩计算）
  const intellectualSelfScore = 0

  // 体育自评分数（暂时返回0，需要从体育成绩获取）
  const physicalSelfScore = 0

  // 美育自评分数（暂时返回0，功能开发中）
  const aestheticSelfScore = 0

  // 劳育自评分数（从劳动教育活动表获取）
  const {data: laborData} = await supabase.from('labor_activities').select('score').eq('user_id', userId)

  const laborSelfScore = Array.isArray(laborData) ? laborData.reduce((sum, item) => sum + item.score, 0) : 0

  return {
    moralSelfScore,
    intellectualSelfScore,
    physicalSelfScore,
    aestheticSelfScore,
    laborSelfScore
  }
}

/**
 * 获取用户的五育评价详细信息（包含审核状态）
 * @param userId 用户ID
 * @returns 五育评价详细信息
 */
export async function getFiveEducationDetails(userId: string): Promise<{
  moral: {selfScore: number; finalScore: number; status: string}
  intellectual: {selfScore: number; finalScore: number; status: string}
  physical: {selfScore: number; finalScore: number; status: string}
  aesthetic: {selfScore: number; finalScore: number; status: string}
  labor: {selfScore: number; finalScore: number; status: string}
  totalScore: number
}> {
  // 德育评价
  const {data: moralSelfData} = await supabase
    .from('moral_evaluations')
    .select('score')
    .eq('evaluated_user_id', userId)
    .eq('is_self_evaluation', true)
    .maybeSingle()

  const moralSelfScore = moralSelfData?.score || 0

  // 获取德育互评平均分
  const {data: moralPeerData} = await supabase
    .from('moral_evaluations')
    .select('score')
    .eq('evaluated_user_id', userId)
    .eq('is_self_evaluation', false)

  const moralPeerScores = Array.isArray(moralPeerData) ? moralPeerData.map((item) => item.score) : []
  const moralPeerAvg =
    moralPeerScores.length > 0 ? moralPeerScores.reduce((a, b) => a + b, 0) / moralPeerScores.length : 0
  const moralFinalScore = moralSelfScore + moralPeerAvg
  const moralStatus = moralSelfScore > 0 ? '已完成' : '待评价'

  // 智育评价（暂时返回0）
  const intellectualSelfScore = 0
  const intellectualFinalScore = 0
  const intellectualStatus = '待评价'

  // 体育评价（暂时返回0）
  const physicalSelfScore = 0
  const physicalFinalScore = 0
  const physicalStatus = '待评价'

  // 美育评价（功能开发中）
  const aestheticSelfScore = 0
  const aestheticFinalScore = 0
  const aestheticStatus = '功能开发中'

  // 劳育评价
  const {data: laborData} = await supabase
    .from('labor_activities')
    .select('score, final_score, status')
    .eq('user_id', userId)

  const laborSelfScore = Array.isArray(laborData) ? laborData.reduce((sum, item) => sum + item.score, 0) : 0
  const laborFinalScore = Array.isArray(laborData)
    ? laborData.reduce((sum, item) => sum + (item.final_score || 0), 0)
    : 0

  // 判断劳育状态：如果有待审核的活动，显示"待审核"；如果全部审核通过，显示"已完成"；否则显示"待评价"
  const hasPendingLabor = Array.isArray(laborData) && laborData.some((item) => item.status === 'pending')
  const hasApprovedLabor = Array.isArray(laborData) && laborData.some((item) => item.status === 'approved')
  const laborStatus = hasPendingLabor ? '待审核' : hasApprovedLabor ? '已完成' : '待评价'

  const totalScore =
    moralFinalScore + intellectualFinalScore + physicalFinalScore + aestheticFinalScore + laborFinalScore

  return {
    moral: {selfScore: moralSelfScore, finalScore: moralFinalScore, status: moralStatus},
    intellectual: {selfScore: intellectualSelfScore, finalScore: intellectualFinalScore, status: intellectualStatus},
    physical: {selfScore: physicalSelfScore, finalScore: physicalFinalScore, status: physicalStatus},
    aesthetic: {selfScore: aestheticSelfScore, finalScore: aestheticFinalScore, status: aestheticStatus},
    labor: {selfScore: laborSelfScore, finalScore: laborFinalScore, status: laborStatus},
    totalScore
  }
}
