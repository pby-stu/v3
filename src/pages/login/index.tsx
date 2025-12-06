import {ScrollView, Text, View} from '@tarojs/components'
import Taro, {reLaunch, switchTab} from '@tarojs/taro'
import {LoginPanel} from 'miaoda-auth-taro'
import type React from 'react'

const Login: React.FC = () => {
  const handleLoginSuccess = async (_user: any) => {
    Taro.showToast({
      title: '登录成功',
      icon: 'success',
      duration: 1500
    })

    setTimeout(() => {
      const path = '/pages/home/index'
      try {
        switchTab({url: path})
      } catch (_e) {
        reLaunch({url: path})
      }
    }, 1500)
  }

  return (
    <View style={{background: 'linear-gradient(to bottom, #e8f5e9, #f1f8e9)', minHeight: '100vh'}}>
      <ScrollView scrollY className="box-border" style={{background: 'transparent', height: '100vh'}}>
        <View className="p-4">
          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg mt-20">
            <View className="text-center mb-6">
              <Text className="text-3xl font-bold text-primary mb-2">综合测评助手</Text>
              <Text className="text-sm text-muted-foreground">中国药科大学学生综合测评管理系统</Text>
            </View>

            <LoginPanel onLoginSuccess={handleLoginSuccess} />

            <View className="mt-6 bg-muted rounded-lg p-4">
              <Text className="text-xs text-muted-foreground leading-relaxed">
                使用说明：
                {'\n'}1. 输入您的邮箱地址
                {'\n'}2. 点击"发送验证码"按钮
                {'\n'}3. 查收邮箱中的验证码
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
