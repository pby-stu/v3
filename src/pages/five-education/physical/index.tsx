import {Button, Input, ScrollView, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import {useState} from 'react'

const PhysicalEducation: React.FC = () => {
  const {user} = useAuth({guard: true})
  const [scoreType, setScoreType] = useState<'course' | 'test'>('course')
  const [score, setScore] = useState('')

  const handleSubmit = () => {
    if (!score || Number(score) < 0 || Number(score) > 100) {
      Taro.showToast({title: '请输入有效分数（0-100）', icon: 'none'})
      return
    }

    Taro.showToast({title: '保存成功', icon: 'success'})
  }

  return (
    <View style={{background: 'linear-gradient(to bottom, #e8f5e9, #f1f8e9)', minHeight: '100vh'}}>
      <ScrollView scrollY className="box-border" style={{background: 'transparent', height: '100vh'}}>
        <View className="p-4">
          {/* 体育成绩总览 */}
          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <Text className="text-xl font-bold text-foreground mb-4">体育评分</Text>
            <View className="bg-orange-50 rounded-xl p-4 mb-4">
              <Text className="text-center text-3xl font-bold text-orange-600 mb-1">{score || '0.00'}</Text>
              <Text className="text-center text-sm text-muted-foreground">体育成绩（满分10分）</Text>
            </View>
            <View className="bg-primary/5 rounded-lg p-3">
              <Text className="text-xs text-muted-foreground text-center">体育成绩 = 体育课成绩或体测成绩</Text>
            </View>
          </View>

          {/* 成绩类型选择 */}
          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <Text className="text-lg font-bold text-foreground mb-4">成绩类型</Text>
            <View className="flex flex-row gap-3 mb-4">
              <View
                className={`flex-1 rounded-lg p-3 text-center ${scoreType === 'course' ? 'bg-primary' : 'bg-muted'}`}
                onClick={() => setScoreType('course')}>
                <Text className={`text-sm font-medium ${scoreType === 'course' ? 'text-white' : 'text-foreground'}`}>
                  体育课成绩
                </Text>
              </View>
              <View
                className={`flex-1 rounded-lg p-3 text-center ${scoreType === 'test' ? 'bg-primary' : 'bg-muted'}`}
                onClick={() => setScoreType('test')}>
                <Text className={`text-sm font-medium ${scoreType === 'test' ? 'text-white' : 'text-foreground'}`}>
                  体测成绩
                </Text>
              </View>
            </View>

            <View className="mb-4">
              <Text className="text-sm font-medium text-foreground mb-2">
                {scoreType === 'course' ? '体育课成绩' : '体测成绩'}（0-100）
              </Text>
              <View style={{overflow: 'hidden'}}>
                <Input
                  className="bg-input text-foreground px-3 py-2 rounded border border-border w-full"
                  type="digit"
                  placeholder="请输入成绩"
                  value={score}
                  onInput={(e) => setScore(e.detail.value)}
                />
              </View>
            </View>

            <Button
              className="w-full bg-primary text-primary-foreground py-3 rounded break-keep text-base"
              size="default"
              onClick={handleSubmit}>
              保存成绩
            </Button>
          </View>

          {/* 功能开发中提示 */}
          <View className="bg-yellow-50 rounded-lg p-4 mb-4">
            <Text className="text-sm text-yellow-800 text-center">
              💡 功能开发中：后续将对接体育部门系统自动获取成绩
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

export default PhysicalEducation
