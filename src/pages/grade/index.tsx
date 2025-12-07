import {ScrollView, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import {useCallback, useEffect, useState} from 'react'
import NavigationBar from '@/components/NavigationBar'
import {getCurrentUser, getGrades} from '@/db/api'
import type {Grade} from '@/db/types'

const GradePage: React.FC = () => {
  const {user} = useAuth({guard: true})
  const [grades, setGrades] = useState<Grade[]>([])

  const loadData = useCallback(async () => {
    if (!user) return

    try {
      const profile = await getCurrentUser()
      if (profile) {
        const data = await getGrades(profile.id)
        setGrades(data)
      }
    } catch (error) {
      console.error('加载数据失败:', error)
      Taro.showToast({title: '加载数据失败', icon: 'none'})
    }
  }, [user])

  useEffect(() => {
    loadData()
  }, [loadData])

  const calculateGPA = () => {
    if (grades.length === 0) return 0
    const totalCredits = grades.reduce((sum, g) => sum + g.credit, 0)
    const weightedScore = grades.reduce((sum, g) => sum + g.score * g.credit, 0)
    return totalCredits > 0 ? weightedScore / totalCredits : 0
  }

  const gpa = calculateGPA()

  return (
    <View style={{background: 'linear-gradient(to bottom, #e8f5e9, #f1f8e9)', minHeight: '100vh'}}>
      <NavigationBar title="成绩查询" />
      <ScrollView scrollY className="box-border" style={{background: 'transparent', height: 'calc(100vh - 48px)'}}>
        <View className="p-4">
          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <Text className="text-xl font-bold text-foreground mb-4">成绩概览</Text>
            <View className="bg-primary/10 rounded-xl p-4">
              <Text className="text-center text-3xl font-bold text-primary mb-1">{gpa.toFixed(2)}</Text>
              <Text className="text-center text-sm text-muted-foreground">平均学分绩点</Text>
            </View>
          </View>

          {grades.length === 0 ? (
            <View className="bg-card rounded-2xl p-8 text-center">
              <Text className="text-muted-foreground">暂无成绩记录</Text>
            </View>
          ) : (
            grades.map((grade) => (
              <View key={grade.id} className="bg-card rounded-2xl p-4 mb-3 shadow">
                <View className="flex flex-row items-center justify-between mb-2">
                  <Text className="text-base font-bold text-foreground">{grade.course_name}</Text>
                  <Text className="text-lg font-bold text-primary">{grade.score}</Text>
                </View>
                <View className="flex flex-row items-center justify-between">
                  <Text className="text-sm text-muted-foreground">学分：{grade.credit}</Text>
                  <Text className="text-sm text-muted-foreground">学期：{grade.semester}</Text>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  )
}

export default GradePage
