/*
# 创建劳动教育活动表

1. 新建表
    - `labor_activities`
        - `id` (uuid, 主键, 默认: gen_random_uuid())
        - `user_id` (uuid, 外键关联 profiles.id)
        - `category` (text, 活动类别: 日常生活劳动/生产劳动/公益服务劳动)
        - `activity_name` (text, 活动名称)
        - `activity_type` (text, 活动类型)
        - `proof_images` (text[], 证明图片数组)
        - `score` (numeric, 自评分数)
        - `final_score` (numeric, 最终分数, 默认0)
        - `status` (text, 审核状态: pending/approved/rejected, 默认pending)
        - `created_at` (timestamptz, 创建时间, 默认now())

2. 安全策略
    - 启用RLS
    - 用户可以查看自己的劳动活动记录
    - 用户可以创建自己的劳动活动记录
    - 用户可以更新自己的劳动活动记录
    - 用户可以删除自己的劳动活动记录
    - 管理员可以查看所有劳动活动记录
    - 管理员可以更新所有劳动活动记录的审核状态和最终分数
*/

CREATE TABLE IF NOT EXISTS labor_activities (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
    category text NOT NULL,
    activity_name text NOT NULL,
    activity_type text NOT NULL,
    proof_images text[] DEFAULT '{}',
    score numeric DEFAULT 0,
    final_score numeric DEFAULT 0,
    status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    created_at timestamptz DEFAULT now()
);

ALTER TABLE labor_activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own labor activities" ON labor_activities
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own labor activities" ON labor_activities
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own labor activities" ON labor_activities
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own labor activities" ON labor_activities
    FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Admins have full access to labor activities" ON labor_activities
    FOR ALL TO authenticated USING (is_admin(auth.uid()));