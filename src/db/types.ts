// 数据库类型定义

export type UserRole = 'student' | 'monitor' | 'counselor'

export interface Profile {
  id: string
  student_id: string | null
  name: string | null
  role: UserRole
  class_id: string | null
  phone: string | null
  email: string | null
  created_at: string
}

export interface Class {
  id: string
  name: string
  grade: string | null
  major: string | null
  monitor_id: string | null
  counselor_id: string | null
  created_at: string
}

export interface CollectiveActivity {
  id: string
  user_id: string
  activity_name: string
  activity_level: string
  activity_date: string | null
  semester: string | null
  score: number
  proof_images: string[] | null
  status: string
  reviewed_by: string | null
  reviewed_at: string | null
  created_at: string
}

export interface SocialWork {
  id: string
  user_id: string
  position_name: string
  position_level: string
  start_date: string | null
  end_date: string | null
  score: number
  proof_images: string[] | null
  status: string
  reviewed_by: string | null
  reviewed_at: string | null
  created_at: string
}

export interface HonorAward {
  id: string
  user_id: string
  award_name: string
  award_category: string
  award_level: string
  award_date: string | null
  ranking: string | null
  score: number
  certificate_images: string[] | null
  status: string
  reviewed_by: string | null
  reviewed_at: string | null
  created_at: string
}

export interface MoralEvaluation {
  id: string
  user_id: string
  evaluator_id: string | null
  semester: string
  score: number
  is_self_evaluation: boolean
  created_at: string
}

export interface Grade {
  id: string
  user_id: string
  course_name: string
  course_type: string
  credit: number
  score: number
  semester: string
  academic_year: string | null
  created_at: string
}

export interface AwardCatalog {
  id: string
  award_name: string
  award_category: string
  award_level: string
  base_score: number
  created_by: string | null
  created_at: string
}

// 图片指纹类型
export interface ImageFingerprint {
  id: string
  fingerprint: string
  file_path: string
  file_size: number
  uploaded_by: string | null
  uploaded_at: string
  usage_type: string | null
  usage_id: string | null
  scope: string // 作用范围：quality(素质拓展), five_education(五育评价)
}

// 综测计算结果类型
export interface ComprehensiveScore {
  userId: string
  moralScore: number // 德育成绩（10分）
  conductScore: number // 操行成绩（10分）
  intellectualScore: number // 智育成绩（70分）
  physicalScore: number // 体育成绩（10分）
  totalScore: number // 综测总分
  collectiveActivityScore: number // 集体活动分（最终分数）
  socialWorkScore: number // 社会工作分（最终分数）
  honorAwardScore: number // 荣誉获奖分（最终分数）
  collectiveActivitySelfScore: number // 集体活动自评分
  socialWorkSelfScore: number // 社会工作自评分
  honorAwardSelfScore: number // 荣誉获奖自评分
}

export interface LaborActivity {
  id: string
  user_id: string
  category: string // 活动类别：日常生活劳动/生产劳动/公益服务劳动
  activity_name: string // 活动名称
  activity_type: string // 活动类型
  proof_images: string[] | null // 证明图片
  score: number // 自评分数
  final_score: number // 最终分数
  status: string // 审核状态：pending/approved/rejected
  created_at: string
}
