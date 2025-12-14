import { createClient } from '@supabase/supabase-js'
import Taro, { showToast } from '@tarojs/taro'

const supabaseUrl: string = process.env.TARO_APP_SUPABASE_URL
const supabaseAnonKey: string =
  process.env.TARO_APP_SUPABASE_ANON_KEY || 'TOKEN'
const appId: string = process.env.TARO_APP_APP_ID

let noticed = false

// 统一的请求函数：H5 用原生 fetch，小程序用 Taro.request
export const customFetch: typeof fetch = async (url: string, options: RequestInit) => {
  const env = Taro.getEnv()

  // H5 环境：直接用浏览器原生 fetch，Taro.request 在 H5 下本来就不存在
  if (env === Taro.ENV_TYPE.WEB) {
    try {
      return await fetch(url, options)
    } catch (error) {
      if (!noticed) {
        noticed = true
        showToast({
          title: '网络错误，请检查网络后重试',
          icon: 'none',
          duration: 2000
        })
        setTimeout(() => {
          noticed = false
        }, 2000)
      }
      throw error
    }
  }

  // 非 H5（微信小程序等）环境：走 Taro.request，手动拼一个 Response
  let headers: HeadersInit = options.headers || {}
  const { method = 'GET', body } = options

  if (options.headers instanceof Map) {
    headers = Object.fromEntries(options.headers)
  }

  // 规整成普通对象
  let headerObj: Record<string, string> = {}
  if (headers instanceof Headers) {
    headers.forEach((value, key) => {
      headerObj[key] = value
    })
  } else if (Array.isArray(headers)) {
    headers.forEach(([key, value]) => {
      headerObj[key] = String(value)
    })
  } else {
    headerObj = headers as Record<string, string>
  }

  return await new Promise<Response>((resolve, reject) => {
    Taro.request({
      url,
      method: method as any,
      data: body as any,
      header: headerObj,
      success(res) {
        const resp: Response = {
          ok: res.statusCode >= 200 && res.statusCode < 300,
          status: res.statusCode,
          statusText: String(res.statusCode),
          url,
          // @ts-expect-error 简化 Response 实现
          json: async () => res.data,
          // @ts-expect-error 简化 Response 实现
          text: async () =>
            typeof res.data === 'string'
              ? res.data
              : JSON.stringify(res.data),
          // 简单实现 headers.get
          // @ts-expect-error 简化 Response 实现
          headers: {
            get: (key: string) => (res.header as any)?.[key]
          }
        }
        resolve(resp)
      },
      fail(err) {
        if (!noticed) {
          noticed = true
          showToast({
            title: '网络错误，请检查网络后重试',
            icon: 'none',
            duration: 2000
          })
          setTimeout(() => {
            noticed = false
          }, 2000)
        }
        reject(err)
      }
    })
  })
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  global: {
    fetch: customFetch
  },
  auth: {
    storageKey: `${appId}-auth-token`
  }
})
