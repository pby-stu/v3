/*
# 创建存储桶用于图片上传

## 1. 存储桶
- `app-81slu2z28iyp_proofs` - 存储证明和证书图片

## 2. 安全策略
- 所有认证用户可以上传图片
- 所有认证用户可以查看图片
- 文件大小限制：1MB
*/

-- 创建存储桶
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'app-81slu2z28iyp_proofs',
    'app-81slu2z28iyp_proofs',
    true,
    1048576,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
);

-- 允许所有认证用户上传
CREATE POLICY "认证用户可以上传图片" ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (bucket_id = 'app-81slu2z28iyp_proofs');

-- 允许所有人查看图片（因为bucket是public）
CREATE POLICY "所有人可以查看图片" ON storage.objects
    FOR SELECT TO authenticated
    USING (bucket_id = 'app-81slu2z28iyp_proofs');

-- 允许用户删除自己上传的图片
CREATE POLICY "用户可以删除自己的图片" ON storage.objects
    FOR DELETE TO authenticated
    USING (bucket_id = 'app-81slu2z28iyp_proofs' AND owner::text = auth.uid()::text);
