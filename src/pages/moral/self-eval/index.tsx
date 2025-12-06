import {Button, ScrollView, Slider, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import {useCallback, useEffect, useState} from 'react'
import {createMoralEvaluation, getCurrentUser, getSelfEvaluation} from '@/db/api'

const SelfEval: React.FC = () => {
  const {user} = useAuth({guard: true})
  const [score, setScore] = useState(80)
  const [hasEvaluated, setHasEvaluated] = useState(false)
  const currentSemester = '2024-2025-1'

  const loadData = useCallback(async () => {
    if (!user) return

    try {
      const profile = await getCurrentUser()
      if (profile) {
        const selfEval = await getSelfEvaluation(profile.id, currentSemester)
        if (selfEval) {
          setHasEvaluated(true)
          setScore(selfEval.score)
        }
      }
    } catch (error) {
      console.error('加载数据失败:', error)
    }
  }, [user])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleSubmit = async () => {
    try {
      const profile = await getCurrentUser()
      if (!profile) return

      await createMoralEvaluation({
        user_id: profile.id,
        evaluator_id: profile.id,
        semester: currentSemester,
        score,
        is_self_evaluation: true
      })

      Taro.showToast({title: '提交成功', icon: 'success'})
      setTimeout(() => {
        Taro.navigateBack()
      }, 1500)
    } catch (error) {
      console.error('提交失败:', error)
      Taro.showToast({title: '提交失败', icon: 'none'})
    }
  }

  return (
    <View style={{background: 'linear-gradient(to bottom, #e8f5e9, #f1f8e9)', minHeight: '100vh'}}>
      <ScrollView scrollY className="box-border" style={{background: 'transparent', height: '100vh'}}>
        <View className="p-4">
          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <Text className="text-xl font-bold text-foreground mb-4">德育自评</Text>

            <View className="bg-primary/10 rounded-xl p-6 mb-6">
              <Text className="text-center text-5xl font-bold text-primary mb-2">{score}</Text>
              <Text className="text-center text-sm text-muted-foreground">分</Text>
            </View>

            <View className="mb-6">
              <Slider
                value={score}
                min={0}
                max={100}
                step={1}
                activeColor="#2d8659"
                backgroundColor="#e0e0e0"
                blockSize={24}
                onChange={(e) => setScore(e.detail.value)}
                disabled={hasEvaluated}
              />
            </View>

            <View className="bg-muted rounded-lg p-4 mb-6">
              <Text className="text-sm text-muted-foreground leading-relaxed">
                请根据本学期的表现进行自我评价，评分范围0-100分。评价标准包括：思想品德、遵纪守法、团结同学、参与活动等方面。
              </Text>
            </View>

            {!hasEvaluated && (
              <Button
                className="w-full bg-primary text-primary-foreground py-3 rounded break-keep text-base"
                size="default"
                onClick={handleSubmit}>
                提交自评
              </Button>
            )}

            {hasEvaluated && (
              <View className="bg-primary/10 rounded-lg p-4 text-center">
                <Text className="text-primary font-medium">已完成自评</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

export default SelfEval
