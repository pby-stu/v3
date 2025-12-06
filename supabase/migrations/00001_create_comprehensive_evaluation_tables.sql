/*
# 综合测评助手数据库表结构

## 1. 新建表

### 1.1 profiles - 用户信息表
- `id` (uuid, primary key) - 用户ID，关联auth.users
- `student_id` (text, unique) - 学号
- `name` (text) - 姓名
- `role` (user_role enum) - 角色：student/monitor/counselor
- `class_id` (uuid, foreign key) - 班级ID
- `phone` (text) - 手机号
- `email` (text) - 邮箱
- `created_at` (timestamptz) - 创建时间

### 1.2 classes - 班级信息表
- `id` (uuid, primary key) - 班级ID
- `name` (text) - 班级名称
- `grade` (text) - 年级
- `major` (text) - 专业
- `monitor_id` (uuid) - 班长ID
- `counselor_id` (uuid) - 辅导员ID
- `created_at` (timestamptz) - 创建时间

### 1.3 collective_activities - 集体活动记录表
- `id` (uuid, primary key) - 记录ID
- `user_id` (uuid, foreign key) - 学生ID
- `activity_name` (text) - 活动名称
- `activity_level` (text) - 活动级别：national/school/college/class
- `activity_date` (date) - 活动日期
- `semester` (text) - 学期
- `score` (numeric) - 得分
- `proof_images` (text[]) - 证明图片URL数组
- `status` (text) - 审核状态：pending/approved/rejected
- `reviewed_by` (uuid) - 审核人ID
- `reviewed_at` (timestamptz) - 审核时间
- `created_at` (timestamptz) - 创建时间

### 1.4 social_work - 社会工作记录表
- `id` (uuid, primary key) - 记录ID
- `user_id` (uuid, foreign key) - 学生ID
- `position_name` (text) - 职位名称
- `position_level` (text) - 职位级别
- `start_date` (date) - 开始日期
- `end_date` (date) - 结束日期
- `score` (numeric) - 得分
- `proof_images` (text[]) - 证明文件URL数组
- `status` (text) - 审核状态
- `reviewed_by` (uuid) - 审核人ID
- `reviewed_at` (timestamptz) - 审核时间
- `created_at` (timestamptz) - 创建时间

### 1.5 honors_awards - 荣誉获奖记录表
- `id` (uuid, primary key) - 记录ID
- `user_id` (uuid, foreign key) - 学生ID
- `award_name` (text) - 奖项名称
- `award_category` (text) - 奖项类别：academic/collective/individual
- `award_level` (text) - 奖项级别：national/provincial/school/college
- `award_date` (date) - 获奖日期
- `ranking` (text) - 排名/等级
- `score` (numeric) - 得分
- `certificate_images` (text[]) - 证书图片URL数组
- `status` (text) - 审核状态
- `reviewed_by` (uuid) - 审核人ID
- `reviewed_at` (timestamptz) - 审核时间
- `created_at` (timestamptz) - 创建时间

### 1.6 moral_evaluations - 德育评价表
- `id` (uuid, primary key) - 记录ID
- `user_id` (uuid, foreign key) - 被评价学生ID
- `evaluator_id` (uuid) - 评价人ID（null表示自评）
- `semester` (text) - 学期
- `score` (numeric) - 评分
- `is_self_evaluation` (boolean) - 是否自评
- `created_at` (timestamptz) - 创建时间

### 1.7 grades - 成绩记录表
- `id` (uuid, primary key) - 记录ID
- `user_id` (uuid, foreign key) - 学生ID
- `course_name` (text) - 课程名称
- `course_type` (text) - 课程类型：regular/pe/art/labor
- `credit` (numeric) - 学分
- `score` (numeric) - 成绩
- `semester` (text) - 学期
- `academic_year` (text) - 学年
- `created_at` (timestamptz) - 创建时间

### 1.8 award_catalog - 奖项名录表（辅导员管理）
- `id` (uuid, primary key) - 记录ID
- `award_name` (text) - 奖项名称
- `award_category` (text) - 奖项类别
- `award_level` (text) - 奖项级别
- `base_score` (numeric) - 基础分值
- `created_by` (uuid) - 创建人ID
- `created_at` (timestamptz) - 创建时间

## 2. 安全策略
- 所有表启用RLS
- 学生只能查看和修改自己的数据
- 班长可以审核本班学生的集体活动
- 辅导员拥有所有数据的完整访问权限
- 第一个注册用户自动成为辅导员

## 3. 触发器
- 创建触发器：首个用户自动设置为辅导员角色
*/

-- 创建角色枚举类型
CREATE TYPE user_role AS ENUM ('student', 'monitor', 'counselor');

-- 创建班级表
CREATE TABLE IF NOT EXISTS classes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    grade text,
    major text,
    monitor_id uuid,
    counselor_id uuid,
    created_at timestamptz DEFAULT now()
);

-- 创建用户信息表
CREATE TABLE IF NOT EXISTS profiles (
    id uuid PRIMARY KEY,
    student_id text UNIQUE,
    name text,
    role user_role DEFAULT 'student'::user_role NOT NULL,
    class_id uuid REFERENCES classes(id),
    phone text,
    email text,
    created_at timestamptz DEFAULT now()
);

-- 创建集体活动记录表
CREATE TABLE IF NOT EXISTS collective_activities (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) NOT NULL,
    activity_name text NOT NULL,
    activity_level text NOT NULL,
    activity_date date,
    semester text,
    score numeric DEFAULT 0,
    proof_images text[],
    status text DEFAULT 'pending',
    reviewed_by uuid REFERENCES profiles(id),
    reviewed_at timestamptz,
    created_at timestamptz DEFAULT now()
);

-- 创建社会工作记录表
CREATE TABLE IF NOT EXISTS social_work (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) NOT NULL,
    position_name text NOT NULL,
    position_level text NOT NULL,
    start_date date,
    end_date date,
    score numeric DEFAULT 0,
    proof_images text[],
    status text DEFAULT 'pending',
    reviewed_by uuid REFERENCES profiles(id),
    reviewed_at timestamptz,
    created_at timestamptz DEFAULT now()
);

-- 创建荣誉获奖记录表
CREATE TABLE IF NOT EXISTS honors_awards (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) NOT NULL,
    award_name text NOT NULL,
    award_category text NOT NULL,
    award_level text NOT NULL,
    award_date date,
    ranking text,
    score numeric DEFAULT 0,
    certificate_images text[],
    status text DEFAULT 'pending',
    reviewed_by uuid REFERENCES profiles(id),
    reviewed_at timestamptz,
    created_at timestamptz DEFAULT now()
);

-- 创建德育评价表
CREATE TABLE IF NOT EXISTS moral_evaluations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) NOT NULL,
    evaluator_id uuid REFERENCES profiles(id),
    semester text NOT NULL,
    score numeric NOT NULL CHECK (score >= 0 AND score <= 100),
    is_self_evaluation boolean DEFAULT false,
    created_at timestamptz DEFAULT now()
);

-- 创建成绩记录表
CREATE TABLE IF NOT EXISTS grades (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) NOT NULL,
    course_name text NOT NULL,
    course_type text DEFAULT 'regular',
    credit numeric DEFAULT 0,
    score numeric NOT NULL,
    semester text NOT NULL,
    academic_year text,
    created_at timestamptz DEFAULT now()
);

-- 创建奖项名录表
CREATE TABLE IF NOT EXISTS award_catalog (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    award_name text NOT NULL,
    award_category text NOT NULL,
    award_level text NOT NULL,
    base_score numeric NOT NULL,
    created_by uuid REFERENCES profiles(id),
    created_at timestamptz DEFAULT now()
);

-- 启用RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE collective_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_work ENABLE ROW LEVEL SECURITY;
ALTER TABLE honors_awards ENABLE ROW LEVEL SECURITY;
ALTER TABLE moral_evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE grades ENABLE ROW LEVEL SECURITY;
ALTER TABLE award_catalog ENABLE ROW LEVEL SECURITY;

-- 创建辅导员检查函数
CREATE OR REPLACE FUNCTION is_counselor(uid uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER AS $$
    SELECT EXISTS (
        SELECT 1 FROM profiles p
        WHERE p.id = uid AND p.role = 'counselor'::user_role
    );
$$;

-- 创建班长检查函数
CREATE OR REPLACE FUNCTION is_monitor(uid uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER AS $$
    SELECT EXISTS (
        SELECT 1 FROM profiles p
        WHERE p.id = uid AND p.role = 'monitor'::user_role
    );
$$;

-- profiles表策略
CREATE POLICY "辅导员可以访问所有用户信息" ON profiles
    FOR ALL TO authenticated USING (is_counselor(auth.uid()));

CREATE POLICY "用户可以查看自己的信息" ON profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "用户可以更新自己的信息" ON profiles
    FOR UPDATE USING (auth.uid() = id);

-- classes表策略
CREATE POLICY "辅导员可以管理所有班级" ON classes
    FOR ALL TO authenticated USING (is_counselor(auth.uid()));

CREATE POLICY "班长可以查看自己的班级" ON classes
    FOR SELECT USING (monitor_id = auth.uid());

CREATE POLICY "学生可以查看自己的班级" ON classes
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles p
            WHERE p.id = auth.uid() AND p.class_id = classes.id
        )
    );

-- collective_activities表策略
CREATE POLICY "辅导员可以管理所有集体活动记录" ON collective_activities
    FOR ALL TO authenticated USING (is_counselor(auth.uid()));

CREATE POLICY "班长可以审核本班学生的集体活动" ON collective_activities
    FOR ALL TO authenticated USING (
        is_monitor(auth.uid()) AND EXISTS (
            SELECT 1 FROM profiles p1, profiles p2
            WHERE p1.id = auth.uid() AND p2.id = collective_activities.user_id
            AND p1.class_id = p2.class_id
        )
    );

CREATE POLICY "学生可以管理自己的集体活动记录" ON collective_activities
    FOR ALL TO authenticated USING (auth.uid() = user_id);

-- social_work表策略
CREATE POLICY "辅导员可以管理所有社会工作记录" ON social_work
    FOR ALL TO authenticated USING (is_counselor(auth.uid()));

CREATE POLICY "班长可以审核本班学生的社会工作" ON social_work
    FOR ALL TO authenticated USING (
        is_monitor(auth.uid()) AND EXISTS (
            SELECT 1 FROM profiles p1, profiles p2
            WHERE p1.id = auth.uid() AND p2.id = social_work.user_id
            AND p1.class_id = p2.class_id
        )
    );

CREATE POLICY "学生可以管理自己的社会工作记录" ON social_work
    FOR ALL TO authenticated USING (auth.uid() = user_id);

-- honors_awards表策略
CREATE POLICY "辅导员可以管理所有荣誉获奖记录" ON honors_awards
    FOR ALL TO authenticated USING (is_counselor(auth.uid()));

CREATE POLICY "学生可以管理自己的荣誉获奖记录" ON honors_awards
    FOR ALL TO authenticated USING (auth.uid() = user_id);

-- moral_evaluations表策略
CREATE POLICY "辅导员可以查看所有德育评价" ON moral_evaluations
    FOR SELECT TO authenticated USING (is_counselor(auth.uid()));

CREATE POLICY "班长可以查看本班学生的德育评价" ON moral_evaluations
    FOR SELECT TO authenticated USING (
        is_monitor(auth.uid()) AND EXISTS (
            SELECT 1 FROM profiles p1, profiles p2
            WHERE p1.id = auth.uid() AND p2.id = moral_evaluations.user_id
            AND p1.class_id = p2.class_id
        )
    );

CREATE POLICY "学生可以查看自己的德育评价" ON moral_evaluations
    FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "学生可以进行德育评价" ON moral_evaluations
    FOR INSERT TO authenticated WITH CHECK (auth.uid() = evaluator_id OR is_self_evaluation = true);

-- grades表策略
CREATE POLICY "辅导员可以管理所有成绩" ON grades
    FOR ALL TO authenticated USING (is_counselor(auth.uid()));

CREATE POLICY "学生可以查看自己的成绩" ON grades
    FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- award_catalog表策略
CREATE POLICY "辅导员可以管理奖项名录" ON award_catalog
    FOR ALL TO authenticated USING (is_counselor(auth.uid()));

CREATE POLICY "所有人可以查看奖项名录" ON award_catalog
    FOR SELECT TO authenticated USING (true);

-- 创建触发器：首个用户自动设置为辅导员
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
    user_count int;
BEGIN
    IF OLD.confirmed_at IS NULL AND NEW.confirmed_at IS NOT NULL THEN
        SELECT COUNT(*) INTO user_count FROM profiles;
        INSERT INTO profiles (id, phone, email, role)
        VALUES (
            NEW.id,
            NEW.phone,
            NEW.email,
            CASE WHEN user_count = 0 THEN 'counselor'::user_role ELSE 'student'::user_role END
        );
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_confirmed ON auth.users;
CREATE TRIGGER on_auth_user_confirmed
AFTER UPDATE ON auth.users
FOR EACH ROW
EXECUTE FUNCTION handle_new_user();

-- 插入初始数据：创建默认班级
INSERT INTO classes (name, grade, major) VALUES
('药学2021级1班', '2021', '药学'),
('药学2021级2班', '2021', '药学'),
('中药学2021级1班', '2021', '中药学');
