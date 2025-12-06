import {Button, Picker, ScrollView, Text, View} from '@tarojs/components'
import Taro, {useDidShow} from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import {useCallback, useState} from 'react'
import {createSocialWork, getCurrentUser, getSocialWork} from '@/db/api'
import type {SocialWork} from '@/db/types'

const SocialWorkPage: React.FC = () => {
  const {user} = useAuth({guard: true})
  const [works, setWorks] = useState<SocialWork[]>([])
  const [showAdd, setShowAdd] = useState(false)
  const [formData, setFormData] = useState({
    positionName: '',
    positionLevel: '',
    startDate: '',
    endDate: ''
  })

  const positions = [
    {name: '校团委学生副书记/校学生会主席团成员', score: 2.0},
    {name: '校级学生组织负责人', score: 1.8},
    {name: '院部团委学生副书记', score: 1.8},
    {name: '党支部书记', score: 1.8},
    {name: '团支书/班长', score: 1.8},
    {name: '党支部委员/团支部委员/班委成员', score: 1.2},
    {name: '校院社区学生组织负责人', score: 1.2},
    {name: '校院学生社团负责人', score: 1.2},
    {name: '宿舍长/楼层长/课代表', score: 0.5},
    {name: '各类学生社团部门负责人', score: 0.5},
    {name: '校院社区学生组织干事', score: 0.5}
  ]

  const [positionIndex, setPositionIndex] = useState(0)

  const loadData = useCallback(async () => {
    if (!user) return

    try {
      const profile = await getCurrentUser()
      if (profile) {
        const data = await getSocialWork(profile.id)
        setWorks(data)
      }
    } catch (error) {
      console.error('加载数据失败:', error)
    }
  }, [user])

  useDidShow(() => {
    loadData()
  })

  const handleSubmit = async () => {
    if (!formData.startDate || !formData.endDate) {
      Taro.showToast({title: '请选择任职时间', icon: 'none'})
      return
    }

    try {
      const profile = await getCurrentUser()
      if (!profile) return

      const selectedPosition = positions[positionIndex]
      const score = selectedPosition.score

      await createSocialWork({
        user_id: profile.id,
        position_name: selectedPosition.name,
        position_level: selectedPosition.name,
        start_date: formData.startDate,
        end_date: formData.endDate,
        score,
        proof_images: null,
        status: 'pending',
        reviewed_by: null,
        reviewed_at: null
      })

      Taro.showToast({title: '提交成功', icon: 'success'})
      setShowAdd(false)
      setFormData({
        positionName: '',
        positionLevel: '',
        startDate: '',
        endDate: ''
      })
      setPositionIndex(0)
      loadData()
    } catch (error) {
      console.error('提交失败:', error)
      Taro.showToast({title: '提交失败', icon: 'none'})
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return '待审核'
      case 'approved':
        return '已通过'
      case 'rejected':
        return '已拒绝'
      default:
        return status
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'text-yellow-600'
      case 'approved':
        return 'text-primary'
      case 'rejected':
        return 'text-destructive'
      default:
        return 'text-muted-foreground'
    }
  }

  if (showAdd) {
    return (
      <View style={{background: 'linear-gradient(to bottom, #e8f5e9, #f1f8e9)', minHeight: '100vh'}}>
        <ScrollView scrollY className="box-border" style={{background: 'transparent', height: '100vh'}}>
          <View className="p-4">
            <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
              <Text className="text-xl font-bold text-foreground mb-4">添加社会工作</Text>

              <View className="mb-4">
                <Text className="text-sm font-medium text-foreground mb-2">职位名称</Text>
                <Picker
                  mode="selector"
                  range={positions.map((p) => p.name)}
                  value={positionIndex}
                  onChange={(e) => setPositionIndex(Number(e.detail.value))}>
                  <View className="bg-input px-3 py-2 rounded border border-border">
                    <Text className="text-foreground text-sm">{positions[positionIndex].name}</Text>
                  </View>
                </Picker>
                <Text className="text-xs text-muted-foreground mt-1">基础分值：{positions[positionIndex].score}分</Text>
              </View>

              <View className="mb-4">
                <Text className="text-sm font-medium text-foreground mb-2">开始日期</Text>
                <Picker
                  mode="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({...formData, startDate: e.detail.value})}>
                  <View className="bg-input px-3 py-2 rounded border border-border">
                    <Text className="text-foreground">{formData.startDate || '请选择日期'}</Text>
                  </View>
                </Picker>
              </View>

              <View className="mb-4">
                <Text className="text-sm font-medium text-foreground mb-2">结束日期</Text>
                <Picker
                  mode="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({...formData, endDate: e.detail.value})}>
                  <View className="bg-input px-3 py-2 rounded border border-border">
                    <Text className="text-foreground">{formData.endDate || '请选择日期'}</Text>
                  </View>
                </Picker>
              </View>

              <View className="bg-muted rounded-lg p-3 mb-4">
                <Text className="text-xs text-muted-foreground">
                  注意：任期满1学年计全分，未满1学年减半加分。相关任职只计最高分，不累计。
                </Text>
              </View>

              <View className="flex flex-row gap-3">
                <Button
                  className="flex-1 bg-muted text-foreground py-3 rounded break-keep text-base"
                  size="default"
                  onClick={() => setShowAdd(false)}>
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
          </View>
        </ScrollView>
      </View>
    )
  }

  return (
    <View style={{background: 'linear-gradient(to bottom, #e8f5e9, #f1f8e9)', minHeight: '100vh'}}>
      <ScrollView scrollY className="box-border" style={{background: 'transparent', height: '100vh'}}>
        <View className="p-4">
          <View className="bg-card rounded-2xl p-4 mb-4 shadow-lg">
            <Button
              className="w-full bg-primary text-primary-foreground py-3 rounded break-keep text-base"
              size="default"
              onClick={() => setShowAdd(true)}>
              添加社会工作
            </Button>
          </View>

          {works.length === 0 ? (
            <View className="bg-card rounded-2xl p-8 text-center">
              <Text className="text-muted-foreground">暂无记录</Text>
            </View>
          ) : (
            works.map((work) => (
              <View key={work.id} className="bg-card rounded-2xl p-4 mb-3 shadow">
                <View className="flex flex-row items-center justify-between mb-2">
                  <Text className="text-base font-bold text-foreground">{work.position_name}</Text>
                  <Text className={`text-sm font-medium ${getStatusColor(work.status)}`}>
                    {getStatusText(work.status)}
                  </Text>
                </View>
                <View className="mb-2">
                  <Text className="text-sm text-muted-foreground">
                    任职时间：{work.start_date} 至 {work.end_date}
                  </Text>
                </View>
                <View>
                  <Text className="text-sm text-muted-foreground">得分：{work.score.toFixed(2)}分</Text>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  )
}

export default SocialWorkPage
