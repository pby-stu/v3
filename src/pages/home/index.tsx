import {ScrollView, Text, View} from '@tarojs/components'
import Taro, {useDidShow} from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import {useCallback, useState} from 'react'
import {calculateComprehensiveScore, getCurrentUser, getFiveEducationSelfScores} from '@/db/api'
import type {ComprehensiveScore, Profile} from '@/db/types'

const Home: React.FC = () => {
  const {user} = useAuth({guard: true})
  const [profile, setProfile] = useState<Profile | null>(null)
  const [score, setScore] = useState<ComprehensiveScore | null>(null)
  const [fiveEducationScores, setFiveEducationScores] = useState({
    moralSelfScore: 0,
    intellectualSelfScore: 0,
    physicalSelfScore: 0,
    aestheticSelfScore: 0,
    laborSelfScore: 0
  })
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

        // 获取五育自评分数
        const fiveEducationSelfScores = await getFiveEducationSelfScores(userProfile.id)
        setFiveEducationScores(fiveEducationSelfScores)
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
            <>
              {/* 综合测评成绩展示 */}
              <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
                <View className="flex flex-row items-center justify-between mb-4">
                  <Text className="text-xl font-bold text-foreground">综合测评成绩</Text>
                  <View className="flex flex-row gap-2">
                    <View className="bg-muted rounded-full px-3 py-1">
                      <Text className="text-xs text-muted-foreground">查看详情</Text>
                    </View>
                    <View className="bg-primary rounded-full px-3 py-1">
                      <Text className="text-xs text-primary-foreground">重新计算</Text>
                    </View>
                  </View>
                </View>
                <View className="bg-gradient-to-r from-primary/20 to-primary/10 rounded-xl p-6 mb-4">
                  <Text className="text-sm text-muted-foreground mb-2">总分</Text>
                  <Text className="text-5xl font-bold text-primary">{score.totalScore.toFixed(2)}</Text>
                </View>

                {/* 五育成绩 */}
                <Text className="text-base font-bold text-foreground mb-3">五育成绩</Text>
                <View className="space-y-2 mb-4">
                  <View className="flex flex-row items-center justify-between">
                    <Text className="text-sm text-muted-foreground">• 德育成绩</Text>
                    <View className="flex flex-row items-center gap-2">
                      <Text className="text-base font-medium text-foreground">{score.moralScore.toFixed(2)}</Text>
                    </View>
                  </View>
                  <View className="flex flex-row items-center justify-end">
                    <Text className="text-xs text-blue-600">
                      自评分数 {fiveEducationScores.moralSelfScore.toFixed(2)}
                    </Text>
                  </View>
                  <View className="flex flex-row items-center justify-between">
                    <Text className="text-sm text-muted-foreground">• 智育成绩</Text>
                    <View className="flex flex-row items-center gap-2">
                      <Text className="text-base font-medium text-foreground">
                        {score.intellectualScore.toFixed(2)}
                      </Text>
                    </View>
                  </View>
                  <View className="flex flex-row items-center justify-end">
                    <Text className="text-xs text-blue-600">
                      自评分数 {fiveEducationScores.intellectualSelfScore.toFixed(2)}
                    </Text>
                  </View>
                  <View className="flex flex-row items-center justify-between">
                    <Text className="text-sm text-muted-foreground">• 体育成绩</Text>
                    <View className="flex flex-row items-center gap-2">
                      <Text className="text-base font-medium text-foreground">{score.physicalScore.toFixed(2)}</Text>
                    </View>
                  </View>
                  <View className="flex flex-row items-center justify-end">
                    <Text className="text-xs text-blue-600">
                      自评分数 {fiveEducationScores.physicalSelfScore.toFixed(2)}
                    </Text>
                  </View>
                  <View className="flex flex-row items-center justify-between">
                    <Text className="text-sm text-muted-foreground">• 美育成绩</Text>
                    <View className="flex flex-row items-center gap-2">
                      <Text className="text-base font-medium text-foreground">0.00</Text>
                    </View>
                  </View>
                  <View className="flex flex-row items-center justify-end">
                    <Text className="text-xs text-blue-600">
                      自评分数 {fiveEducationScores.aestheticSelfScore.toFixed(2)}
                    </Text>
                  </View>
                  <View className="flex flex-row items-center justify-between">
                    <Text className="text-sm text-muted-foreground">• 劳育成绩</Text>
                    <View className="flex flex-row items-center gap-2">
                      <Text className="text-base font-medium text-foreground">0.00</Text>
                    </View>
                  </View>
                  <View className="flex flex-row items-center justify-end">
                    <Text className="text-xs text-blue-600">
                      自评分数 {fiveEducationScores.laborSelfScore.toFixed(2)}
                    </Text>
                  </View>
                </View>

                {/* 素质拓展成绩 */}
                <Text className="text-base font-bold text-foreground mb-3">素质拓展成绩（满分15分）</Text>

                {/* 自评总分展示 */}
                <View className="bg-blue-50 rounded-lg p-3 mb-3">
                  <View className="flex flex-row items-center justify-between">
                    <Text className="text-sm text-blue-600 font-medium">自评总分</Text>
                    <Text className="text-lg font-bold text-blue-600">
                      {(
                        score.collectiveActivitySelfScore +
                        score.socialWorkSelfScore +
                        score.honorAwardSelfScore
                      ).toFixed(2)}
                    </Text>
                  </View>
                </View>

                <View className="bg-primary/5 rounded-lg p-4 mb-2">
                  <View className="flex flex-row items-center justify-between mb-3">
                    <Text className="text-sm text-foreground font-medium">操行成绩</Text>
                    <Text className="text-lg font-bold text-primary">{score.conductScore.toFixed(2)}</Text>
                  </View>
                  <View className="space-y-2">
                    <View className="bg-white rounded-lg p-3">
                      <View className="flex flex-row items-center justify-between mb-2">
                        <Text className="text-xs text-muted-foreground">集体活动（满分5分）</Text>
                        <Text className="text-sm font-medium text-foreground">
                          {score.collectiveActivityScore.toFixed(2)}
                        </Text>
                      </View>
                      <View className="flex flex-row items-center justify-between">
                        <Text className="text-xs text-blue-600">自评分数</Text>
                        <Text className="text-xs text-blue-600">{score.collectiveActivitySelfScore.toFixed(2)}</Text>
                      </View>
                    </View>
                    <View className="bg-white rounded-lg p-3">
                      <View className="flex flex-row items-center justify-between mb-2">
                        <Text className="text-xs text-muted-foreground">社会工作（满分2分）</Text>
                        <Text className="text-sm font-medium text-foreground">{score.socialWorkScore.toFixed(2)}</Text>
                      </View>
                      <View className="flex flex-row items-center justify-between">
                        <Text className="text-xs text-blue-600">自评分数</Text>
                        <Text className="text-xs text-blue-600">{score.socialWorkSelfScore.toFixed(2)}</Text>
                      </View>
                    </View>
                    <View className="bg-white rounded-lg p-3">
                      <View className="flex flex-row items-center justify-between mb-2">
                        <Text className="text-xs text-muted-foreground">荣誉获奖（满分8分）</Text>
                        <Text className="text-sm font-medium text-foreground">{score.honorAwardScore.toFixed(2)}</Text>
                      </View>
                      <View className="flex flex-row items-center justify-between">
                        <Text className="text-xs text-blue-600">自评分数</Text>
                        <Text className="text-xs text-blue-600">{score.honorAwardSelfScore.toFixed(2)}</Text>
                      </View>
                    </View>
                  </View>
                </View>
              </View>

              {/* 五育评分卡片 */}
              <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
                <Text className="text-xl font-bold text-foreground mb-4">五育评分</Text>
                <View className="grid grid-cols-2 gap-3">
                  <View
                    className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 flex flex-col items-center"
                    onClick={() => navigateTo('/pages/five-education/moral/index')}>
                    <View className="i-mdi-heart text-3xl text-green-600 mb-2" />
                    <Text className="text-sm font-medium text-foreground">德育评分</Text>
                  </View>
                  <View
                    className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 flex flex-col items-center"
                    onClick={() => navigateTo('/pages/five-education/intellectual/index')}>
                    <View className="i-mdi-school text-3xl text-blue-600 mb-2" />
                    <Text className="text-sm font-medium text-foreground">智育评分</Text>
                  </View>
                  <View
                    className="bg-gradient-to-br from-cyan-50 to-cyan-100 rounded-xl p-4 flex flex-col items-center"
                    onClick={() => navigateTo('/pages/five-education/physical/index')}>
                    <View className="i-mdi-run text-3xl text-cyan-600 mb-2" />
                    <Text className="text-sm font-medium text-foreground">体育评分</Text>
                  </View>
                  <View
                    className="bg-gradient-to-br from-pink-50 to-pink-100 rounded-xl p-4 flex flex-col items-center"
                    onClick={() => navigateTo('/pages/five-education/aesthetic/index')}>
                    <View className="i-mdi-palette text-3xl text-pink-600 mb-2" />
                    <Text className="text-sm font-medium text-foreground">美育评分</Text>
                  </View>
                  <View
                    className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-4 flex flex-col items-center"
                    onClick={() => navigateTo('/pages/five-education/labor/index')}>
                    <View className="i-mdi-hammer-wrench text-3xl text-orange-600 mb-2" />
                    <Text className="text-sm font-medium text-foreground">劳育评分</Text>
                  </View>
                </View>
              </View>
            </>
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
