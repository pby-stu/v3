import {Button, Input, ScrollView, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import {useState} from 'react'

interface Course {
  id: string
  name: string
  score: number
  credit: number
}

const IntellectualEducation: React.FC = () => {
  const {user} = useAuth({guard: true})
  const [courses, setCourses] = useState<Course[]>([])
  const [showAdd, setShowAdd] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    score: '',
    credit: ''
  })

  // 计算加权平均分
  const calculateWeightedAverage = () => {
    if (courses.length === 0) return 0
    const totalCredits = courses.reduce((sum, c) => sum + c.credit, 0)
    if (totalCredits === 0) return 0
    const weightedSum = courses.reduce((sum, c) => sum + c.score * c.credit, 0)
    return weightedSum / totalCredits
  }

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      Taro.showToast({title: '请输入科目名称', icon: 'none'})
      return
    }
    if (!formData.score || Number(formData.score) < 0 || Number(formData.score) > 100) {
      Taro.showToast({title: '请输入有效分数（0-100）', icon: 'none'})
      return
    }
    if (!formData.credit || Number(formData.credit) <= 0) {
      Taro.showToast({title: '请输入有效学分', icon: 'none'})
      return
    }

    const newCourse: Course = {
      id: Date.now().toString(),
      name: formData.name,
      score: Number(formData.score),
      credit: Number(formData.credit)
    }

    setCourses([...courses, newCourse])
    setFormData({name: '', score: '', credit: ''})
    setShowAdd(false)
    Taro.showToast({title: '添加成功', icon: 'success'})
  }

  const handleDelete = (id: string) => {
    Taro.showModal({
      title: '确认删除',
      content: '确定要删除这门课程吗？',
      success: (res) => {
        if (res.confirm) {
          setCourses(courses.filter((c) => c.id !== id))
          Taro.showToast({title: '删除成功', icon: 'success'})
        }
      }
    })
  }

  return (
    <View style={{background: 'linear-gradient(to bottom, #e8f5e9, #f1f8e9)', minHeight: '100vh'}}>
      <ScrollView scrollY className="box-border" style={{background: 'transparent', height: '100vh'}}>
        <View className="p-4">
          {/* 智育成绩总览 */}
          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <Text className="text-xl font-bold text-foreground mb-4">智育评分</Text>
            <View className="bg-blue-50 rounded-xl p-4 mb-4">
              <Text className="text-center text-3xl font-bold text-blue-600 mb-1">
                {calculateWeightedAverage().toFixed(2)}
              </Text>
              <Text className="text-center text-sm text-muted-foreground">课程加权平均分（满分70分）</Text>
            </View>
            <View className="bg-primary/5 rounded-lg p-3">
              <Text className="text-xs text-muted-foreground text-center">
                智育成绩 = 课程成绩加权平均。已录入 {courses.length} 门课程。
              </Text>
            </View>
          </View>

          {/* 添加课程按钮 */}
          {!showAdd && (
            <View className="mb-4">
              <Button
                className="w-full bg-primary text-primary-foreground py-3 rounded break-keep text-base"
                size="default"
                onClick={() => setShowAdd(true)}>
                + 添加课程成绩
              </Button>
            </View>
          )}

          {/* 添加课程表单 */}
          {showAdd && (
            <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
              <Text className="text-lg font-bold text-foreground mb-4">添加课程</Text>

              <View className="mb-4">
                <Text className="text-sm font-medium text-foreground mb-2">科目名称</Text>
                <View style={{overflow: 'hidden'}}>
                  <Input
                    className="bg-input text-foreground px-3 py-2 rounded border border-border w-full"
                    placeholder="请输入科目名称"
                    value={formData.name}
                    onInput={(e) => setFormData({...formData, name: e.detail.value})}
                  />
                </View>
              </View>

              <View className="mb-4">
                <Text className="text-sm font-medium text-foreground mb-2">课程得分（0-100）</Text>
                <View style={{overflow: 'hidden'}}>
                  <Input
                    className="bg-input text-foreground px-3 py-2 rounded border border-border w-full"
                    type="digit"
                    placeholder="请输入课程得分"
                    value={formData.score}
                    onInput={(e) => setFormData({...formData, score: e.detail.value})}
                  />
                </View>
              </View>

              <View className="mb-4">
                <Text className="text-sm font-medium text-foreground mb-2">学分</Text>
                <View style={{overflow: 'hidden'}}>
                  <Input
                    className="bg-input text-foreground px-3 py-2 rounded border border-border w-full"
                    type="digit"
                    placeholder="请输入学分"
                    value={formData.credit}
                    onInput={(e) => setFormData({...formData, credit: e.detail.value})}
                  />
                </View>
              </View>

              <View className="flex flex-row gap-3">
                <Button
                  className="flex-1 bg-muted text-foreground py-3 rounded break-keep text-base"
                  size="default"
                  onClick={() => {
                    setShowAdd(false)
                    setFormData({name: '', score: '', credit: ''})
                  }}>
                  取消
                </Button>
                <Button
                  className="flex-1 bg-primary text-primary-foreground py-3 rounded break-keep text-base"
                  size="default"
                  onClick={handleSubmit}>
                  提交
                </Button>
              </View>
            </View>
          )}

          {/* 课程列表 */}
          {courses.length > 0 && (
            <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
              <Text className="text-lg font-bold text-foreground mb-4">课程列表</Text>
              <View className="space-y-3">
                {courses.map((course) => (
                  <View key={course.id} className="bg-muted rounded-lg p-4">
                    <View className="flex flex-row items-center justify-between mb-2">
                      <Text className="text-base font-medium text-foreground">{course.name}</Text>
                      <View className="i-mdi-delete text-xl text-destructive" onClick={() => handleDelete(course.id)} />
                    </View>
                    <View className="flex flex-row items-center justify-between">
                      <Text className="text-sm text-muted-foreground">得分：{course.score}</Text>
                      <Text className="text-sm text-muted-foreground">学分：{course.credit}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* 功能开发中提示 */}
          <View className="bg-yellow-50 rounded-lg p-4 mb-4">
            <Text className="text-sm text-yellow-800 text-center">💡 功能开发中：后续将对接教务处系统自动获取成绩</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

export default IntellectualEducation
