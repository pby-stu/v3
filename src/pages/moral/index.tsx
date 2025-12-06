import {ScrollView, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import {useCallback, useEffect, useState} from 'react'
import {getCurrentUser, getMoralEvaluations, getSelfEvaluation} from '@/db/api'

const Moral: React.FC = () => {
  const {user} = useAuth({guard: true})
  const [hasSelfEval, setHasSelfEval] = useState(false)
  const [avgScore, setAvgScore] = useState(0)
  const currentSemester = '2024-2025-1'

  const loadData = useCallback(async () => {
    if (!user) return

    try {
      const profile = await getCurrentUser()
      if (profile) {
        const selfEval = await getSelfEvaluation(profile.id, currentSemester)
        setHasSelfEval(!!selfEval)

        const evals = await getMoralEvaluations(profile.id, currentSemester)
        if (evals.length > 0) {
          const total = evals.reduce((sum, e) => sum + e.score, 0)
          setAvgScore(total / evals.length)
        }
      }
    } catch (error) {
      console.error('加载数据失败:', error)
    }
  }, [user])

  useEffect(() => {
    loadData()
  }, [loadData])

  const navigateTo = (url: string) => {
    Taro.navigateTo({url})
  }

  return (
    <View style={{background: 'linear-gradient(to bottom, #e8f5e9, #f1f8e9)', minHeight: '100vh'}}>
      <ScrollView scrollY className="box-border" style={{background: 'transparent', height: '100vh'}}>
        <View className="p-4">
          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <Text className="text-xl font-bold text-foreground mb-4">德育评价</Text>
            <View className="bg-primary/10 rounded-xl p-4">
              <Text className="text-center text-3xl font-bold text-primary mb-1">{avgScore.toFixed(2)}</Text>
              <Text className="text-center text-sm text-muted-foreground">德育平均分（满分100分）</Text>
            </View>
          </View>

          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <Text className="text-lg font-bold text-foreground mb-4">评价入口</Text>
            <View className="space-y-3">
              <View
                className="bg-primary/10 rounded-xl p-4 flex flex-row items-center justify-between"
                onClick={() => navigateTo('/pages/moral/self-eval/index')}>
                <View className="flex flex-row items-center">
                  <View className="i-mdi-account-edit text-3xl text-primary mr-3" />
                  <View>
                    <Text className="text-base font-medium text-foreground">德育自评</Text>
                    <Text className="text-xs text-muted-foreground">{hasSelfEval ? '已完成' : '未完成'}</Text>
                  </View>
                </View>
                <View className="i-mdi-chevron-right text-2xl text-muted-foreground" />
              </View>

              <View
                className="bg-primary/10 rounded-xl p-4 flex flex-row items-center justify-between"
                onClick={() => navigateTo('/pages/moral/peer-eval/index')}>
                <View className="flex flex-row items-center">
                  <View className="i-mdi-account-group text-3xl text-primary mr-3" />
                  <View>
                    <Text className="text-base font-medium text-foreground">德育互评</Text>
                    <Text className="text-xs text-muted-foreground">为同学评分</Text>
                  </View>
                </View>
                <View className="i-mdi-chevron-right text-2xl text-muted-foreground" />
              </View>
            </View>
          </View>

          <View className="bg-card rounded-2xl p-4 mb-4">
            <Text className="text-sm text-muted-foreground leading-relaxed">
              德育成绩 = 自评分数 + 互评平均分。请认真完成自评和互评，评价结果将影响综测成绩。
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

export default Moral
