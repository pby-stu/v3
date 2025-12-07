# 综合测评助手 v2 更新日志

## 版本：v2.0.0
**发布日期**：2025-12-06

---

## 🎉 重大更新

### 图片指纹检验系统

为了确保证明材料的真实性和唯一性，v2版本引入了**图片指纹检验系统**，防止同一张图片在系统中被重复上传使用。

---

## ✨ 新增功能

### 1. 图片指纹计算与验证

#### 功能描述
- 每次上传图片时，系统会自动计算图片的**MD5指纹**（唯一标识）
- 上传前自动检查该图片是否已经在系统中存在
- 如果检测到重复图片，会拒绝上传并提示用户

#### 技术实现
- 使用 **crypto-js** 库计算图片的MD5哈希值
- 支持 **H5** 和 **小程序** 两种环境
- H5环境：使用 FileReader 读取文件内容
- 小程序环境：使用 Taro.getFileSystemManager 读取文件

#### 应用场景
- **集体活动证明上传**：防止同一张证明被多次提交
- **荣誉获奖证书上传**：确保每张证书只能使用一次

### 2. 数据库表结构更新

#### 新增表：image_fingerprints
```sql
CREATE TABLE image_fingerprints (
    id uuid PRIMARY KEY,
    fingerprint text UNIQUE NOT NULL,        -- 图片MD5指纹
    file_path text NOT NULL,                 -- 文件路径
    file_size bigint NOT NULL,               -- 文件大小（字节）
    uploaded_by uuid,                        -- 上传者ID
    uploaded_at timestamptz DEFAULT now(),   -- 上传时间
    usage_type text,                         -- 使用类型
    usage_id uuid                            -- 关联记录ID
);
```

#### 字段说明
- **fingerprint**：图片的MD5哈希值，全局唯一
- **file_path**：图片在Supabase存储桶中的路径
- **file_size**：图片文件大小，用于显示给用户
- **uploaded_by**：上传者的用户ID
- **uploaded_at**：首次上传时间
- **usage_type**：使用类型（如：collective_activity、honor_award）
- **usage_id**：关联的记录ID（如：活动ID、奖项ID）

#### 安全策略
- 启用行级安全（RLS）
- 所有认证用户可以查询指纹（用于检查重复）
- 用户只能删除自己上传的图片指纹
- 辅导员可以删除所有图片指纹

### 3. 上传工具增强

#### 更新的API接口

##### uploadFile()
```typescript
export async function uploadFile(
  file: UploadFileInput,
  options: UploadOptions = {}
): Promise<UploadResult>
```

**新增参数**：
- `options.usageType`：使用类型（可选）
- `options.usageId`：关联记录ID（可选）
- `options.skipFingerprintCheck`：是否跳过指纹检查（默认false）

**返回值增强**：
```typescript
interface UploadResult {
  success: boolean
  url?: string
  error?: string
  fingerprint?: string    // 新增：图片指纹
  filePath?: string       // 新增：文件路径
}
```

##### chooseAndUploadImages()
```typescript
export async function chooseAndUploadImages(
  count: number = 9,
  options: UploadOptions = {}
): Promise<string[]>
```

**新增参数**：
- `options`：上传选项，支持指定使用类型和关联ID

### 4. 数据库API函数

#### 新增函数

##### checkImageFingerprint()
```typescript
export async function checkImageFingerprint(
  fingerprint: string
): Promise<ImageFingerprint | null>
```
检查图片指纹是否已存在，返回指纹记录或null。

##### saveImageFingerprint()
```typescript
export async function saveImageFingerprint(
  fingerprint: Omit<ImageFingerprint, 'id' | 'uploaded_at'>
): Promise<boolean>
```
保存图片指纹记录到数据库。

##### deleteImageFingerprint()
```typescript
export async function deleteImageFingerprint(
  fingerprint: string
): Promise<boolean>
```
根据指纹删除记录。

##### deleteImageFingerprintByPath()
```typescript
export async function deleteImageFingerprintByPath(
  filePath: string
): Promise<boolean>
```
根据文件路径删除指纹记录。

##### getUserImageFingerprints()
```typescript
export async function getUserImageFingerprints(
  userId: string
): Promise<ImageFingerprint[]>
```
获取用户上传的所有图片指纹列表。

---

## 🔧 技术改进

### 1. 依赖更新
- 新增 `crypto-js@^4.2.0`：用于计算MD5哈希
- 新增 `@types/crypto-js@^4.2.2`：TypeScript类型定义

### 2. 工具函数
新增 `src/utils/imageFingerprint.ts`：
- `calculateImageFingerprint()`：计算图片指纹
- `formatFileSize()`：格式化文件大小显示

### 3. 类型定义
新增 `ImageFingerprint` 接口：
```typescript
export interface ImageFingerprint {
  id: string
  fingerprint: string
  file_path: string
  file_size: number
  uploaded_by: string | null
  uploaded_at: string
  usage_type: string | null
  usage_id: string | null
}
```

---

## 📱 用户体验优化

### 1. 重复图片提示
当用户尝试上传已存在的图片时，系统会显示详细的错误信息：
```
该图片已在 2025-12-06 14:30:25 上传过（文件大小：1.23 MB），不能重复上传
```

### 2. 批量上传反馈
批量上传时，如果检测到重复图片，会弹出模态框提示：
```
发现重复图片
3张图片已经上传过，无法重复上传。2张图片上传成功。
```

### 3. 上传流程优化
上传流程现在包含以下步骤：
1. 计算图片指纹
2. 检查指纹是否已存在
3. 检查文件大小（必要时压缩）
4. 上传文件到存储桶
5. 保存指纹记录到数据库

---

## 🔒 安全性增强

### 1. 防止证明材料重复使用
- 同一张证明照片不能在多个活动中重复使用
- 同一张获奖证书不能被多次提交

### 2. 数据完整性
- 每张图片都有唯一的指纹标识
- 记录上传者和上传时间，便于追溯

### 3. 权限控制
- 普通用户只能查看和删除自己的图片指纹
- 辅导员可以管理所有图片指纹记录

---

## 📊 性能优化

### 1. 指纹计算
- 使用高效的MD5算法
- 支持大文件的流式读取
- 压缩后重新计算指纹，确保准确性

### 2. 数据库索引
- 在 `fingerprint` 字段创建唯一索引
- 在 `uploaded_by` 字段创建索引
- 提高查询性能

---

## 🐛 已知限制

### 1. 图片编辑后可以重新上传
如果用户对图片进行了编辑（如裁剪、调整大小、添加水印等），图片的MD5值会改变，可以重新上传。这是正常的设计行为。

### 2. 不同格式的相同图片
同一张图片保存为不同格式（如JPG和PNG），会被识别为不同的图片。

---

## 📝 使用示例

### 示例1：上传集体活动证明
```typescript
import {chooseAndUploadImages} from '@/utils/upload'

// 上传图片并关联到集体活动
const imageUrls = await chooseAndUploadImages(9, {
  usageType: 'collective_activity',
  usageId: activityId
})
```

### 示例2：上传荣誉获奖证书
```typescript
import {chooseAndUploadImages} from '@/utils/upload'

// 上传图片并关联到荣誉获奖
const imageUrls = await chooseAndUploadImages(9, {
  usageType: 'honor_award',
  usageId: awardId
})
```

### 示例3：检查图片是否已上传
```typescript
import {checkImageFingerprint} from '@/db/api'
import {calculateImageFingerprint} from '@/utils/imageFingerprint'

// 计算图片指纹
const fingerprint = await calculateImageFingerprint(file)

// 检查是否已存在
const existing = await checkImageFingerprint(fingerprint)
if (existing) {
  console.log('图片已存在，上传时间：', existing.uploaded_at)
}
```

---

## 🔄 迁移指南

### 从v1升级到v2

#### 1. 数据库迁移
系统会自动创建 `image_fingerprints` 表，无需手动操作。

#### 2. 代码兼容性
所有现有的上传代码都可以正常工作，指纹检验会自动生效。

#### 3. 可选配置
如果某些场景需要跳过指纹检查，可以使用：
```typescript
await uploadFile(file, {skipFingerprintCheck: true})
```

---

## 🎯 未来计划

### v2.1 计划功能
- [ ] 图片相似度检测（识别经过轻微编辑的图片）
- [ ] 批量删除指纹记录
- [ ] 指纹记录导出功能
- [ ] 管理员查看所有指纹记录的界面

### v2.2 计划功能
- [ ] 图片水印功能
- [ ] OCR文字识别增强
- [ ] 图片质量评估

---

## 📞 技术支持

如有问题或建议，请联系技术支持团队。

---

**版本历史**：
- v1.0.0 (2025-12-05) - 初始版本
- v2.0.0 (2025-12-06) - 新增图片指纹检验系统
