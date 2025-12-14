import React from 'react'
import { ScrollView, Text, View, Button,Input } from '@tarojs/components'
import Taro, { reLaunch, switchTab } from '@tarojs/taro'
import { createClient } from '@supabase/supabase-js' // 导入 Supabase 客户端




const supabaseUrl = process.env.TARO_APP_SUPABASE_URL
const supabaseKey = process.env.TARO_APP_SUPABASE_ANON_KEY
const supabase = createClient(supabaseUrl, supabaseKey)

const isH5Dev =
  process.env.NODE_ENV === 'development' && process.env.TARO_ENV === 'h5'

const HOME_PATH = '/pages/home/index'

const goHome = () => {
  try {
    switchTab({ url: HOME_PATH })
  } catch (_e) {
    reLaunch({ url: HOME_PATH })
  }
}

const Login: React.FC = () => {
  const [phone, setPhone] = React.useState('')
  const [code, setCode] = React.useState('')
  const [isCodeSent, setIsCodeSent] = React.useState(false)
   console.log('Phone:', phone)
  console.log('Code:', code)
  console.log('Is Code Sent:', isCodeSent)

  const handleLoginSuccess = async (user: any) => {
    console.log('Login success:', user) // 在这里打印登录成功信息
    if (typeof Taro !== 'undefined' && Taro.showToast) {
      Taro.showToast({
        title: '登录成功',
        icon: 'success'
      })
    }
  }
  
  const handleLoginSuccess = async (_user: any) => {
    if (typeof (Taro as any).showToast === 'function') {
      Taro.showToast({
        title: '登录成功',
        icon: 'success',
        duration: 1500
      })

      setTimeout(() => {
        goHome()
      }, 1500)
    } else {
      goHome()
    }
  }

  const handleDevSkip = () => {
    if (!isH5Dev) return
    goHome()
  }

  // 发送验证码
  const handleSendCode = async () => {
    if (!phone) {
      alert('请输入手机号')
      return
    }
    const { error } = await supabase.auth.signInWithOtp({ phone })
    if (error) {
      alert('发送验证码失败：' + error.message)
    } else {
      alert('验证码已发送，请查收')
      setIsCodeSent(true)
    }
  }

  // 验证验证码并登录
  const handleVerifyCode = async () => {
    if (!code) {
      alert('请输入验证码')
      return
    }
    const { error } = await supabase.auth.verifyOtp({ phone, token: code, type: 'sms' })
    if (error) {
      alert('登录失败：' + error.message)
    } else {
      handleLoginSuccess(null)  // 登录成功回调
    }
  }

  return (
    <View
      style={{
        background: 'linear-gradient(to bottom, #e8f5e9, #f1f8e9)',
        minHeight: '100vh'
      }}
    >
      <ScrollView
        scrollY
        className="box-border"
        style={{ background: 'transparent', height: '100vh' }}
      >
        <View className="p-4">
          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg mt-20">
            <View className="text-center mb-6">
              <Text className="text-3xl font-bold text-primary mb-2">
                综合测评助手
              </Text>
              <Text className="text-sm text-muted-foreground">
                中国药科大学学生综合测评管理系统
              </Text>
            </View>

            {/* 手机号输入 */}
            <View className="mb-4">
              <Text>手机号</Text>
              <Input
                value={phone}
                onInput={(e) => setPhone(e.detail.value)}
                type="number"
                placeholder="请输入手机号"
                className="mt-2"
              />
            </View>

            {/* 发送验证码按钮 */}
            {!isCodeSent ? (
              <Button onClick={handleSendCode}>发送验证码</Button>
            ) : (
              <Text>验证码已发送，等待输入</Text>
            )}

            {/* 输入验证码 */}
            <View className="mb-4">
              <Text>验证码</Text>
              <Input
                value={code}
                onInput={(e) => setCode(e.detail.value)}
                type="number"
                placeholder="请输入验证码"
                className="mt-2"
              />
            </View>

            {/* 登录按钮 */}
            <Button onClick={handleVerifyCode} type="primary">
              登录
            </Button>

            {/* 本地 H5 调试专用按钮 */}
            {isH5Dev && (
              <View className="mt-4">
                <Button onClick={handleDevSkip} type="default">
                  本地调试：跳过登录直接进入
                </Button>
              </View>
            )}

            <View className="mt-6 bg-muted rounded-lg p-4">
              <Text className="text-xs text-muted-foreground leading-relaxed">
                使用说明：
                {'\n'}1. 输入您的手机号
                {'\n'}2. 点击"发送验证码"按钮
                {'\n'}3. 查收手机中的验证码
                {'\n'}4. 输入验证码完成登录
                {'\n\n'}首次登录的用户将自动注册，第一个注册的用户将成为辅导员。
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

export default Login
