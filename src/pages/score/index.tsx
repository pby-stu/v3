import {ScrollView, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import {useCallback, useEffect, useState} from 'react'
import NavigationBar from '@/components/NavigationBar'
import {calculateComprehensiveScore, getCurrentUser} from '@/db/api'
import type {ComprehensiveScore} from '@/db/types'

const ScorePage: React.FC = () => {
  const {user} = useAuth({guard: true})
  const [score, setScore] = useState<ComprehensiveScore | null>(null)
  const currentSemester = '2024-2025-1'

  const loadData = useCallback(async () => {
    if (!user) return

    try {
      const profile = await getCurrentUser()
      if (profile) {
        const comprehensiveScore = await calculateComprehensiveScore(profile.id, currentSemester)
        setScore(comprehensiveScore)
      }
    } catch (error) {
      console.error('加载数据失败:', error)
      Taro.showToast({title: '加载数据失败', icon: 'none'})
    }
  }, [user])

  useEffect(() => {
    loadData()
  }, [loadData])

  if (!score) {
    return (
      <View className="flex items-center justify-center min-h-screen bg-background">
        <Text className="text-muted-foreground">加载中...</Text>
      </View>
    )
  }

  return (
    <View style={{background: 'linear-gradient(to bottom, #e8f5e9, #f1f8e9)', minHeight: '100vh'}}>
      <NavigationBar title="综测详情" />
      <ScrollView scrollY className="box-border" style={{background: 'transparent', height: 'calc(100vh - 48px)'}}>
        <View className="p-4">
          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <Text className="text-xl font-bold text-foreground mb-4">综测总分</Text>
            <View className="bg-primary/10 rounded-xl p-6">
              <Text className="text-center text-5xl font-bold text-primary mb-2">{score.totalScore.toFixed(2)}</Text>
              <Text className="text-center text-sm text-muted-foreground">综合测评总分（满分100分）</Text>
            </View>
          </View>

          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <Text className="text-lg font-bold text-foreground mb-4">成绩明细</Text>
            <View className="space-y-3">
              <View className="bg-muted rounded-lg p-4">
                <View className="flex flex-row items-center justify-between mb-2">
                  <Text className="text-sm text-muted-foreground">德育成绩</Text>
                  <Text className="text-lg font-bold text-foreground">{score.moralScore.toFixed(2)}</Text>
                </View>
                <Text className="text-xs text-muted-foreground">满分10分</Text>
              </View>

              <View className="bg-muted rounded-lg p-4">
                <View className="flex flex-row items-center justify-between mb-2">
                  <Text className="text-sm text-muted-foreground">操行成绩</Text>
                  <Text className="text-lg font-bold text-foreground">{score.conductScore.toFixed(2)}</Text>
                </View>
                <Text className="text-xs text-muted-foreground">满分10分</Text>
                <View className="mt-2 pt-2 border-t border-border">
                  <View className="flex flex-row items-center justify-between mb-1">
                    <Text className="text-xs text-muted-foreground">集体活动</Text>
                    <Text className="text-xs text-foreground">{score.collectiveActivityScore.toFixed(2)}分</Text>
                  </View>
                  <View className="flex flex-row items-center justify-between mb-1">
                    <Text className="text-xs text-muted-foreground">社会工作</Text>
                    <Text className="text-xs text-foreground">{score.socialWorkScore.toFixed(2)}分</Text>
                  </View>
                  <View className="flex flex-row items-center justify-between">
                    <Text className="text-xs text-muted-foreground">荣誉获奖</Text>
                    <Text className="text-xs text-foreground">{score.honorAwardScore.toFixed(2)}分</Text>
                  </View>
                </View>
              </View>

              <View className="bg-muted rounded-lg p-4">
                <View className="flex flex-row items-center justify-between mb-2">
                  <Text className="text-sm text-muted-foreground">智育成绩</Text>
                  <Text className="text-lg font-bold text-foreground">{score.intellectualScore.toFixed(2)}</Text>
                </View>
                <Text className="text-xs text-muted-foreground">满分70分</Text>
              </View>

              <View className="bg-muted rounded-lg p-4">
                <View className="flex flex-row items-center justify-between mb-2">
                  <Text className="text-sm text-muted-foreground">体育成绩</Text>
                  <Text className="text-lg font-bold text-foreground">{score.physicalScore.toFixed(2)}</Text>
                </View>
                <Text className="text-xs text-muted-foreground">满分10分</Text>
              </View>
            </View>
          </View>

          <View className="bg-card rounded-2xl p-4 mb-4">
            <Text className="text-sm text-muted-foreground leading-relaxed">
              综测总分 = 德育成绩（10分）+ 操行成绩（10分）+ 智育成绩（70分）+ 体育成绩（10分）
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

export default ScorePage
