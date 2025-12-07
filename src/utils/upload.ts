// 图片上传工具
import Taro from '@tarojs/taro'
import {supabase} from '@/client/supabase'
import {checkImageFingerprint, saveImageFingerprint} from '@/db/api'
import {calculateImageFingerprint, formatFileSize} from './imageFingerprint'

export interface UploadFileInput {
  path: string
  size: number
  name?: string
  originalFileObj?: File
}

export interface UploadResult {
  success: boolean
  url?: string
  error?: string
  fingerprint?: string
  filePath?: string
}

export interface UploadOptions {
  usageType?: string // 使用类型：collective_activity, honor_award等
  usageId?: string // 关联的记录ID
  skipFingerprintCheck?: boolean // 是否跳过指纹检查（默认false）
  scope?: string // 作用范围：quality(素质拓展), five_education(五育评价)
}

const BUCKET_NAME = 'app-81slu2z28iyp_proofs'
const MAX_SIZE = 1024 * 1024 // 1MB

// 生成唯一文件名
function generateFileName(originalPath: string): string {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 15)
  const ext = originalPath.split('.').pop() || 'jpg'
  return `${timestamp}_${random}.${ext}`
}

// 检查文件大小
export function checkFileSize(size: number): {
  needCompress: boolean
  message?: string
} {
  if (size > MAX_SIZE) {
    const sizeMB = (size / (1024 * 1024)).toFixed(2)
    return {
      needCompress: true,
      message: `检测到大图片（共${sizeMB}MB），将自动压缩后上传。建议：使用相机直接拍照可获得更小的文件。`
    }
  }
  return {needCompress: false}
}

// 压缩图片
async function compressImage(filePath: string): Promise<string> {
  try {
    const result = await Taro.compressImage({
      src: filePath,
      quality: 80
    })
    return result.tempFilePath
  } catch (error) {
    console.error('压缩图片失败:', error)
    return filePath
  }
}

// 上传单个文件（带指纹检验）
export async function uploadFile(file: UploadFileInput, options: UploadOptions = {}): Promise<UploadResult> {
  try {
    // 获取当前用户ID
    const {
      data: {user}
    } = await supabase.auth.getUser()

    if (!user) {
      return {success: false, error: '用户未登录'}
    }

    // 设置默认scope
    const scope = options.scope || 'quality'

    // 1. 计算图片指纹
    let fingerprint: string
    try {
      fingerprint = await calculateImageFingerprint(file)
    } catch (error) {
      console.error('计算指纹失败:', error)
      return {success: false, error: '计算图片指纹失败，请重试'}
    }

    // 2. 检查指纹是否已存在（除非跳过检查）
    if (!options.skipFingerprintCheck) {
      const existingFingerprint = await checkImageFingerprint(fingerprint, user.id, scope)
      if (existingFingerprint) {
        const uploadTime = new Date(existingFingerprint.uploaded_at).toLocaleString('zh-CN')
        const fileSize = formatFileSize(existingFingerprint.file_size)
        return {
          success: false,
          error: `该图片已在 ${uploadTime} 上传过（文件大小：${fileSize}），不能重复上传`,
          fingerprint
        }
      }
    }

    // 3. 检查文件大小，如果需要则压缩
    let filePath = file.path
    let finalSize = file.size
    const sizeCheck = checkFileSize(file.size)
    if (sizeCheck.needCompress) {
      Taro.showToast({
        title: '正在压缩图片...',
        icon: 'loading',
        duration: 2000
      })
      filePath = await compressImage(file.path)

      // 重新计算压缩后的文件大小
      try {
        const fileInfo = await Taro.getFileInfo({filePath})
        finalSize = (fileInfo as any).size || file.size
      } catch (_e) {
        // 如果获取失败，使用原大小
        finalSize = file.size
      }
    }

    // 4. 上传文件
    const fileName = file.name || generateFileName(file.path)
    const fileContent = file.originalFileObj || ({tempFilePath: filePath} as any)

    const {data, error} = await supabase.storage.from(BUCKET_NAME).upload(fileName, fileContent)

    if (error) {
      return {success: false, error: error.message}
    }

    // 5. 获取公共URL
    const {
      data: {publicUrl}
    } = supabase.storage.from(BUCKET_NAME).getPublicUrl(data.path)

    // 6. 保存指纹记录
    try {
      await saveImageFingerprint({
        fingerprint,
        file_path: data.path,
        file_size: finalSize,
        uploaded_by: user.id,
        usage_type: options.usageType || null,
        usage_id: options.usageId || null,
        scope
      })
    } catch (error) {
      console.error('保存指纹记录失败:', error)
      // 不影响上传结果，只记录错误
    }

    return {
      success: true,
      url: publicUrl,
      fingerprint,
      filePath: data.path
    }
  } catch (error) {
    console.error('上传文件失败:', error)
    return {success: false, error: '上传失败'}
  }
}

// 批量上传文件
export async function uploadFiles(files: UploadFileInput[], options: UploadOptions = {}): Promise<UploadResult[]> {
  const results: UploadResult[] = []

  for (const file of files) {
    const result = await uploadFile(file, options)
    results.push(result)
  }

  return results
}

// 选择图片并上传
export async function chooseAndUploadImages(count: number = 9, options: UploadOptions = {}): Promise<string[]> {
  try {
    const res = await Taro.chooseImage({
      count,
      sizeType: ['original', 'compressed'],
      sourceType: ['album', 'camera']
    })

    const uploadFileList: UploadFileInput[] = res.tempFiles.map((file, index) => ({
      path: file.path,
      size: file.size || 0,
      name: `image_${Date.now()}_${index}.jpg`,
      originalFileObj: (file as any).originalFileObj
    }))

    // 检查是否有大文件
    const largeFiles = uploadFileList.filter((f) => f.size > MAX_SIZE)
    if (largeFiles.length > 0) {
      const totalSize = (largeFiles.reduce((sum, f) => sum + f.size, 0) / (1024 * 1024)).toFixed(2)
      Taro.showToast({
        title: `检测到${largeFiles.length}张大图片（共${totalSize}MB），将自动压缩后上传`,
        icon: 'none',
        duration: 3000
      })
    }

    Taro.showLoading({title: '上传中...'})

    const results = await uploadFiles(uploadFileList, options)

    Taro.hideLoading()

    // 统计成功和失败的数量
    const successResults = results.filter((r) => r.success && r.url)
    const failedResults = results.filter((r) => !r.success)

    // 显示详细的上传结果
    if (failedResults.length > 0) {
      // 检查是否有重复图片
      const duplicateErrors = failedResults.filter((r) => r.error?.includes('已上传过'))
      if (duplicateErrors.length > 0) {
        Taro.showModal({
          title: '发现重复图片',
          content: `${duplicateErrors.length}张图片已经上传过，无法重复上传。${successResults.length}张图片上传成功。`,
          showCancel: false
        })
      } else {
        Taro.showToast({
          title: `${successResults.length}/${results.length}张图片上传成功`,
          icon: 'none',
          duration: 2000
        })
      }
    } else {
      Taro.showToast({
        title: '上传成功',
        icon: 'success',
        duration: 2000
      })
    }

    return successResults.map((r) => r.url as string)
  } catch (error) {
    console.error('选择图片失败:', error)
    Taro.showToast({
      title: '选择图片失败',
      icon: 'none',
      duration: 2000
    })
    return []
  }
}
