/*
# 创建图片指纹表

## 功能说明
用于存储已上传图片的指纹信息，防止同一张图片被重复上传到系统中。

## 表结构
1. 新建表
    - `image_fingerprints`
        - `id` (uuid, 主键, 默认: gen_random_uuid())
        - `fingerprint` (text, 唯一, 非空) - 图片MD5指纹
        - `file_path` (text, 非空) - 图片在存储桶中的路径
        - `file_size` (bigint, 非空) - 图片文件大小（字节）
        - `uploaded_by` (uuid, 外键 -> profiles.id) - 上传者ID
        - `uploaded_at` (timestamptz, 默认: now()) - 上传时间
        - `usage_type` (text) - 使用类型（collective_activity/honor_award等）
        - `usage_id` (uuid) - 关联的记录ID

## 安全策略
    - 启用RLS
    - 所有用户可以查询指纹（用于检查重复）
    - 只有上传者可以删除自己的指纹记录
    - 管理员可以查看和删除所有指纹记录

## 索引
    - fingerprint字段创建唯一索引，加快查询速度
*/

-- 创建图片指纹表
CREATE TABLE IF NOT EXISTS image_fingerprints (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    fingerprint text UNIQUE NOT NULL,
    file_path text NOT NULL,
    file_size bigint NOT NULL,
    uploaded_by uuid REFERENCES profiles(id) ON DELETE CASCADE,
    uploaded_at timestamptz DEFAULT now(),
    usage_type text,
    usage_id uuid
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_image_fingerprints_fingerprint ON image_fingerprints(fingerprint);
CREATE INDEX IF NOT EXISTS idx_image_fingerprints_uploaded_by ON image_fingerprints(uploaded_by);

-- 启用RLS
ALTER TABLE image_fingerprints ENABLE ROW LEVEL SECURITY;

-- 所有认证用户可以查询指纹（用于检查重复）
CREATE POLICY "所有用户可以查询指纹" ON image_fingerprints
    FOR SELECT TO authenticated USING (true);

-- 用户可以插入自己的指纹记录
CREATE POLICY "用户可以插入指纹记录" ON image_fingerprints
    FOR INSERT TO authenticated WITH CHECK (auth.uid() = uploaded_by);

-- 用户可以删除自己的指纹记录
CREATE POLICY "用户可以删除自己的指纹" ON image_fingerprints
    FOR DELETE TO authenticated USING (auth.uid() = uploaded_by);

-- 管理员可以删除所有指纹记录
CREATE POLICY "管理员可以删除所有指纹" ON image_fingerprints
    FOR DELETE TO authenticated USING (is_admin(auth.uid()));