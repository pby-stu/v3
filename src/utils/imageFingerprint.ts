// 图片指纹计算工具
import Taro from '@tarojs/taro'
import CryptoJS from 'crypto-js'

/**
 * 计算图片文件的MD5指纹
 * @param file 图片文件对象
 * @returns MD5哈希值
 */
export async function calculateImageFingerprint(file: {
  path: string
  size: number
  originalFileObj?: File
}): Promise<string> {
  try {
    // H5环境
    if (file.originalFileObj) {
      return await calculateFingerprintFromFile(file.originalFileObj)
    }

    // 小程序环境
    return await calculateFingerprintFromPath(file.path)
  } catch (error) {
    console.error('计算图片指纹失败:', error)
    throw new Error('计算图片指纹失败')
  }
}

/**
 * 从File对象计算指纹（H5环境）
 */
async function calculateFingerprintFromFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const arrayBuffer = e.target?.result as ArrayBuffer
        const wordArray = CryptoJS.lib.WordArray.create(arrayBuffer as any)
        const hash = CryptoJS.MD5(wordArray).toString()
        resolve(hash)
      } catch (error) {
        reject(error)
      }
    }

    reader.onerror = () => {
      reject(new Error('读取文件失败'))
    }

    reader.readAsArrayBuffer(file)
  })
}

/**
 * 从文件路径计算指纹（小程序环境）
 */
async function calculateFingerprintFromPath(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const fs = Taro.getFileSystemManager()

    fs.readFile({
      filePath,
      success: (res) => {
        try {
          // 将ArrayBuffer转换为WordArray
          const arrayBuffer = res.data as ArrayBuffer
          const wordArray = CryptoJS.lib.WordArray.create(arrayBuffer as any)
          const hash = CryptoJS.MD5(wordArray).toString()
          resolve(hash)
        } catch (error) {
          reject(error)
        }
      },
      fail: (error) => {
        reject(new Error(`读取文件失败: ${error.errMsg}`))
      }
    })
  })
}

/**
 * 格式化文件大小
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${(bytes / k ** i).toFixed(2)} ${sizes[i]}`
}
