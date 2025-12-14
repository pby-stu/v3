import { View, Button } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { LoginPanel } from 'miaoda-auth-taro'
import type { FC } from 'react'

/**
 * 只在 H5 + 开发环境下为 true
 */
const isH5Dev =
  process.env.NODE_ENV === 'development' && process.env.TARO_ENV === 'h5'

const LoginPage: FC = () => {
  // 正常登录成功后的跳转（如果原来有 onLoginSuccess 逻辑，可以在这里补上）
  const handleLoginSuccess = () => {
    Taro.reLaunch({ url: '/pages/index/index' }) // 换成你的首页路径
  }

  // 本地调试：跳过登录，直接进首页
  const handleDevSkip = () => {
    if (!isH5Dev) return
    Taro.reLaunch({ url: '/pages/index/index' }) // 同上，改成你的首页页面
  }

  return (
    <View className="login-page">
      {/* 原来的登录组件 */}
      <LoginPanel onLoginSuccess={handleLoginSuccess} />

      {/* 只在 H5 开发模式下显示这个按钮 */}
      {isH5Dev && (
        <View style={{ marginTop: 16, padding: '0 24rpx' }}>
          <Button type="default" onClick={handleDevSkip}>
            本地调试：跳过登录直接进入
          </Button>
        </View>
      )}
    </View>
  )
}

export default LoginPage
