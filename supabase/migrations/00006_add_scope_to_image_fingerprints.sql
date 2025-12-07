/*
# 为图片指纹表添加scope字段

## 功能说明
为了实现基于 user_id + scope 的图片去重机制，需要在 image_fingerprints 表中添加 scope 字段。

## 变更内容
1. 添加字段
    - `scope` (text, 非空, 默认: 'quality') - 作用范围
      - 'quality': 素质拓展大类（集体活动、社会工作、荣誉获奖）
      - 'five_education': 五育评价中劳育/志愿服务等模块

2. 修改唯一约束
    - 删除原有的 fingerprint 唯一约束
    - 创建新的复合唯一约束：(fingerprint, uploaded_by, scope)
    - 这样同一用户在不同scope下可以使用同一张图片
    - 不同用户可以使用同一张图片

3. 创建索引
    - 为 (uploaded_by, scope) 创建复合索引，加快查询速度
*/

-- 1. 添加 scope 字段
ALTER TABLE image_fingerprints 
ADD COLUMN IF NOT EXISTS scope text NOT NULL DEFAULT 'quality';

-- 2. 删除原有的 fingerprint 唯一约束
ALTER TABLE image_fingerprints 
DROP CONSTRAINT IF EXISTS image_fingerprints_fingerprint_key;

-- 3. 创建新的复合唯一约束
ALTER TABLE image_fingerprints 
ADD CONSTRAINT image_fingerprints_unique_per_user_scope 
UNIQUE (fingerprint, uploaded_by, scope);

-- 4. 创建复合索引
CREATE INDEX IF NOT EXISTS idx_image_fingerprints_user_scope 
ON image_fingerprints(uploaded_by, scope);

-- 5. 添加注释
COMMENT ON COLUMN image_fingerprints.scope IS '作用范围：quality(素质拓展), five_education(五育评价)';
