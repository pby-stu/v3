import {ScrollView, Text, View} from '@tarojs/components'
import Taro, {useDidShow} from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import {useCallback, useState} from 'react'
import {calculateComprehensiveScore, getCurrentUser} from '@/db/api'
import type {ComprehensiveScore, Profile} from '@/db/types'

const Home: React.FC = () => {
  const {user} = useAuth({guard: true})
  const [profile, setProfile] = useState<Profile | null>(null)
  const [score, setScore] = useState<ComprehensiveScore | null>(null)
  const [loading, setLoading] = useState(true)

  const loadData = useCallback(async () => {
    if (!user) return

    try {
      setLoading(true)
      const userProfile = await getCurrentUser()
      setProfile(userProfile)

      if (userProfile) {
        const currentSemester = '2024-2025-1'
        const comprehensiveScore = await calculateComprehensiveScore(userProfile.id, currentSemester)
        setScore(comprehensiveScore)
      }
    } catch (error) {
      console.error('加载数据失败:', error)
      Taro.showToast({
        title: '加载数据失败',
        icon: 'none',
        duration: 2000
      })
    } finally {
      setLoading(false)
    }
  }, [user])

  useDidShow(() => {
    loadData()
  })

  const navigateTo = (url: string) => {
    Taro.navigateTo({url})
  }

  const switchToTab = (url: string) => {
    Taro.switchTab({url})
  }

  if (loading) {
    return (
      <View className="flex items-center justify-center min-h-screen bg-background">
        <Text className="text-muted-foreground">加载中...</Text>
      </View>
    )
  }

  return (
    <View style={{background: 'linear-gradient(to bottom, #e8f5e9, #f1f8e9)', minHeight: '100vh'}}>
      <ScrollView scrollY className="box-border" style={{background: 'transparent', height: '100vh'}}>
        <View className="p-4">
          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <View className="flex flex-row items-center justify-between mb-4">
              <View>
                <Text className="text-2xl font-bold text-foreground mb-1">{profile?.name || '未设置姓名'}</Text>
                <Text className="text-sm text-muted-foreground">学号：{profile?.student_id || '未设置'}</Text>
              </View>
              <View className="bg-primary rounded-full px-4 py-2">
                <Text className="text-primary-foreground text-sm font-medium">
                  {profile?.role === 'counselor' ? '辅导员' : profile?.role === 'monitor' ? '班长' : '学生'}
                </Text>
              </View>
            </View>
          </View>

          {profile?.role !== 'counselor' && score && (
            <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
              <Text className="text-xl font-bold text-foreground mb-4">综测成绩</Text>
              <View className="bg-primary/10 rounded-xl p-4 mb-4">
                <Text className="text-center text-3xl font-bold text-primary mb-1">{score.totalScore.toFixed(2)}</Text>
                <Text className="text-center text-sm text-muted-foreground">综测总分</Text>
              </View>
              <View className="grid grid-cols-2 gap-3">
                <View className="bg-muted rounded-lg p-3">
                  <Text className="text-xs text-muted-foreground mb-1">德育成绩</Text>
                  <Text className="text-lg font-bold text-foreground">{score.moralScore.toFixed(2)}</Text>
                </View>
                <View className="bg-muted rounded-lg p-3">
                  <Text className="text-xs text-muted-foreground mb-1">操行成绩</Text>
                  <Text className="text-lg font-bold text-foreground">{score.conductScore.toFixed(2)}</Text>
                </View>
                <View className="bg-muted rounded-lg p-3">
                  <Text className="text-xs text-muted-foreground mb-1">智育成绩</Text>
                  <Text className="text-lg font-bold text-foreground">{score.intellectualScore.toFixed(2)}</Text>
                </View>
                <View className="bg-muted rounded-lg p-3">
                  <Text className="text-xs text-muted-foreground mb-1">体育成绩</Text>
                  <Text className="text-lg font-bold text-foreground">{score.physicalScore.toFixed(2)}</Text>
                </View>
              </View>
            </View>
          )}

          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <Text className="text-xl font-bold text-foreground mb-4">快捷入口</Text>
            <View className="grid grid-cols-2 gap-3">
              <View
                className="bg-primary/10 rounded-xl p-4 flex flex-col items-center"
                onClick={() => switchToTab('/pages/quality/index')}>
                <View className="i-mdi-trophy text-4xl text-primary mb-2" />
                <Text className="text-sm font-medium text-foreground">素质拓展</Text>
              </View>
              <View
                className="bg-primary/10 rounded-xl p-4 flex flex-col items-center"
                onClick={() => switchToTab('/pages/moral/index')}>
                <View className="i-mdi-heart text-4xl text-primary mb-2" />
                <Text className="text-sm font-medium text-foreground">德育评价</Text>
              </View>
              {profile?.role !== 'counselor' && (
                <View
                  className="bg-primary/10 rounded-xl p-4 flex flex-col items-center"
                  onClick={() => navigateTo('/pages/grade/index')}>
                  <View className="i-mdi-school text-4xl text-primary mb-2" />
                  <Text className="text-sm font-medium text-foreground">成绩查询</Text>
                </View>
              )}
              {profile?.role !== 'counselor' && (
                <View
                  className="bg-primary/10 rounded-xl p-4 flex flex-col items-center"
                  onClick={() => navigateTo('/pages/score/index')}>
                  <View className="i-mdi-chart-line text-4xl text-primary mb-2" />
                  <Text className="text-sm font-medium text-foreground">综测详情</Text>
                </View>
              )}
              {profile?.role === 'counselor' && (
                <View
                  className="bg-primary/10 rounded-xl p-4 flex flex-col items-center"
                  onClick={() => navigateTo('/pages/admin/index')}>
                  <View className="i-mdi-cog text-4xl text-primary mb-2" />
                  <Text className="text-sm font-medium text-foreground">管理中心</Text>
                </View>
              )}
              {profile?.role === 'monitor' && (
                <View
                  className="bg-primary/10 rounded-xl p-4 flex flex-col items-center"
                  onClick={() => navigateTo('/pages/monitor/index')}>
                  <View className="i-mdi-account-group text-4xl text-primary mb-2" />
                  <Text className="text-sm font-medium text-foreground">班级管理</Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

export default Home
