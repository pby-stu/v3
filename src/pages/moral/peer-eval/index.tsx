import {Button, ScrollView, Slider, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import {useCallback, useEffect, useState} from 'react'
import {createMoralEvaluation, getClassStudents, getCurrentUser} from '@/db/api'
import type {Profile} from '@/db/types'

const PeerEval: React.FC = () => {
  const {user} = useAuth({guard: true})
  const [students, setStudents] = useState<Profile[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [score, setScore] = useState(80)
  const currentSemester = '2024-2025-1'

  const loadData = useCallback(async () => {
    if (!user) return

    try {
      const profile = await getCurrentUser()
      if (profile?.class_id) {
        const classStudents = await getClassStudents(profile.class_id)
        const otherStudents = classStudents.filter((s) => s.id !== profile.id)
        setStudents(otherStudents)
      }
    } catch (error) {
      console.error('加载数据失败:', error)
    }
  }, [user])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleSubmit = async () => {
    if (currentIndex >= students.length) return

    try {
      const profile = await getCurrentUser()
      if (!profile) return

      const targetStudent = students[currentIndex]

      await createMoralEvaluation({
        user_id: targetStudent.id,
        evaluator_id: profile.id,
        semester: currentSemester,
        score,
        is_self_evaluation: false
      })

      if (currentIndex < students.length - 1) {
        setCurrentIndex(currentIndex + 1)
        setScore(80)
        Taro.showToast({title: '评价成功', icon: 'success', duration: 1000})
      } else {
        Taro.showToast({title: '全部评价完成', icon: 'success'})
        setTimeout(() => {
          Taro.navigateBack()
        }, 1500)
      }
    } catch (error) {
      console.error('提交失败:', error)
      Taro.showToast({title: '提交失败', icon: 'none'})
    }
  }

  if (students.length === 0) {
    return (
      <View className="flex items-center justify-center min-h-screen bg-background">
        <Text className="text-muted-foreground">暂无可评价的同学</Text>
      </View>
    )
  }

  const currentStudent = students[currentIndex]

  return (
    <View style={{background: 'linear-gradient(to bottom, #e8f5e9, #f1f8e9)', minHeight: '100vh'}}>
      <ScrollView scrollY className="box-border" style={{background: 'transparent', height: '100vh'}}>
        <View className="p-4">
          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <View className="flex flex-row items-center justify-between mb-4">
              <Text className="text-xl font-bold text-foreground">德育互评</Text>
              <Text className="text-sm text-muted-foreground">
                {currentIndex + 1} / {students.length}
              </Text>
            </View>

            <View className="bg-primary/10 rounded-xl p-4 mb-6">
              <Text className="text-center text-lg font-bold text-foreground mb-1">
                {currentStudent.name || '未设置姓名'}
              </Text>
              <Text className="text-center text-sm text-muted-foreground">
                学号：{currentStudent.student_id || '未设置'}
              </Text>
            </View>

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
              />
            </View>

            <View className="bg-muted rounded-lg p-4 mb-6">
              <Text className="text-sm text-muted-foreground leading-relaxed">
                请客观公正地为同学评分，评分范围0-100分。评价标准包括：思想品德、遵纪守法、团结同学、参与活动等方面。
              </Text>
            </View>

            <Button
              className="w-full bg-primary text-primary-foreground py-3 rounded break-keep text-base"
              size="default"
              onClick={handleSubmit}>
              {currentIndex < students.length - 1 ? '下一位' : '完成评价'}
            </Button>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

export default PeerEval
