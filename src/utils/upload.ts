// 图片上传工具
import Taro from '@tarojs/taro'
import {supabase} from '@/client/supabase'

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

// 上传单个文件
export async function uploadFile(file: UploadFileInput): Promise<UploadResult> {
  try {
    let filePath = file.path

    // 检查文件大小，如果需要则压缩
    const sizeCheck = checkFileSize(file.size)
    if (sizeCheck.needCompress) {
      Taro.showToast({
        title: '正在压缩图片...',
        icon: 'loading',
        duration: 2000
      })
      filePath = await compressImage(file.path)
    }

    const fileName = file.name || generateFileName(file.path)
    const fileContent = file.originalFileObj || ({tempFilePath: filePath} as any)

    const {data, error} = await supabase.storage.from(BUCKET_NAME).upload(fileName, fileContent)

    if (error) {
      return {success: false, error: error.message}
    }

    // 获取公共URL
    const {
      data: {publicUrl}
    } = supabase.storage.from(BUCKET_NAME).getPublicUrl(data.path)

    return {success: true, url: publicUrl}
  } catch (error) {
    console.error('上传文件失败:', error)
    return {success: false, error: '上传失败'}
  }
}

// 批量上传文件
export async function uploadFiles(files: UploadFileInput[]): Promise<UploadResult[]> {
  const results: UploadResult[] = []

  for (const file of files) {
    const result = await uploadFile(file)
    results.push(result)
  }

  return results
}

// 选择图片并上传
export async function chooseAndUploadImages(count: number = 9): Promise<string[]> {
  try {
    const res = await Taro.chooseImage({
      count,
      sizeType: ['compressed'],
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

    const results = await uploadFiles(uploadFileList)

    Taro.hideLoading()

    const successUrls = results.filter((r) => r.success && r.url).map((r) => r.url as string)

    if (successUrls.length < results.length) {
      Taro.showToast({
        title: `${successUrls.length}/${results.length}张图片上传成功`,
        icon: 'none',
        duration: 2000
      })
    } else {
      Taro.showToast({
        title: '上传成功',
        icon: 'success',
        duration: 2000
      })
    }

    return successUrls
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
