import {Button, Image, ScrollView, Text, View} from '@tarojs/components'
import Taro, {useDidShow} from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import {useCallback, useState} from 'react'
import {deleteLaborActivity, getCurrentUser, getLaborActivities} from '@/db/api'
import type {LaborActivity, Profile} from '@/db/types'

const LaborEducation: React.FC = () => {
  const {user} = useAuth({guard: true})
  const [_profile, setProfile] = useState<Profile | null>(null)
  const [activities, setActivities] = useState<LaborActivity[]>([])

  const loadData = useCallback(async () => {
    if (!user) return

    try {
      const userProfile = await getCurrentUser()
      setProfile(userProfile)

      if (userProfile) {
        const laborActivities = await getLaborActivities(userProfile.id)
        setActivities(laborActivities)
      }
    } catch (error) {
      console.error('加载数据失败:', error)
    }
  }, [user])

  useDidShow(() => {
    loadData()
  })

  // 计算总分
  const calculateTotalScore = () => {
    const approvedActivities = activities.filter((a) => a.status === 'approved')
    return approvedActivities.reduce((sum, a) => sum + a.final_score, 0)
  }

  // 计算自评总分
  const calculateSelfScore = () => {
    return activities.reduce((sum, a) => sum + a.score, 0)
  }

  const handleDelete = (activity: LaborActivity) => {
    Taro.showModal({
      title: '确认删除',
      content: `确定要删除"${activity.activity_name}"吗？`,
      success: async (res) => {
        if (res.confirm) {
          const success = await deleteLaborActivity(activity.id)
          if (success) {
            Taro.showToast({title: '删除成功', icon: 'success'})
            loadData()
          } else {
            Taro.showToast({title: '删除失败', icon: 'none'})
          }
        }
      }
    })
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'approved':
        return '已通过'
      case 'rejected':
        return '已拒绝'
      default:
        return '待审核'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'text-green-600'
      case 'rejected':
        return 'text-red-600'
      default:
        return 'text-orange-600'
    }
  }

  return (
    <View style={{background: 'linear-gradient(to bottom, #e8f5e9, #f1f8e9)', minHeight: '100vh'}}>
      <ScrollView scrollY className="box-border" style={{background: 'transparent', height: '100vh'}}>
        <View className="p-4">
          {/* 劳育成绩总览 */}
          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <Text className="text-xl font-bold text-foreground mb-4">劳育评分</Text>

            {/* 自评总分 */}
            <View className="bg-blue-50 rounded-xl p-4 mb-3">
              <Text className="text-center text-3xl font-bold text-blue-600 mb-1">
                {calculateSelfScore().toFixed(2)}
              </Text>
              <Text className="text-center text-sm text-muted-foreground">劳育自评总分（满分5分）</Text>
            </View>

            {/* 最终总分 */}
            <View className="bg-yellow-50 rounded-xl p-4 mb-4">
              <Text className="text-center text-3xl font-bold text-yellow-600 mb-1">
                {calculateTotalScore().toFixed(2)}
              </Text>
              <Text className="text-center text-sm text-muted-foreground">劳育最终总分（满分5分）</Text>
            </View>

            <View className="bg-primary/5 rounded-lg p-3">
              <Text className="text-xs text-muted-foreground text-center">
                已录入 {activities.length} 项劳动教育活动，其中{' '}
                {activities.filter((a) => a.status === 'approved').length} 项已通过审核
              </Text>
            </View>
          </View>

          {/* 添加活动按钮 */}
          <View className="mb-4">
            <Button
              className="w-full bg-primary text-primary-foreground py-3 rounded break-keep text-base"
              size="default"
              onClick={() => Taro.navigateTo({url: '/pages/five-education/labor/add/index'})}>
              + 添加劳动教育活动
            </Button>
          </View>

          {/* 活动列表 */}
          {activities.length > 0 && (
            <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
              <Text className="text-lg font-bold text-foreground mb-4">活动列表</Text>
              <View className="space-y-3">
                {activities.map((activity) => (
                  <View key={activity.id} className="bg-muted rounded-lg p-4">
                    <View className="flex flex-row items-center justify-between mb-2">
                      <Text className="text-base font-medium text-foreground">{activity.activity_name}</Text>
                      <View className="i-mdi-delete text-xl text-destructive" onClick={() => handleDelete(activity)} />
                    </View>
                    <View className="mb-2">
                      <Text className="text-sm text-muted-foreground">类别：{activity.category}</Text>
                      <Text className="text-sm text-muted-foreground">类型：{activity.activity_type}</Text>
                    </View>

                    {/* 证明图片 */}
                    {activity.proof_images && activity.proof_images.length > 0 && (
                      <View className="flex flex-row flex-wrap gap-2 mb-2">
                        {activity.proof_images.map((url, index) => (
                          <Image key={index} src={url} mode="aspectFill" className="w-16 h-16 rounded" />
                        ))}
                      </View>
                    )}

                    {/* 分数显示 */}
                    <View className="flex flex-row items-center justify-between pt-2 border-t border-border">
                      <View className="flex flex-row items-center gap-2">
                        <Text className="text-xs text-blue-600">自评：{activity.score.toFixed(2)}学时</Text>
                        <Text className={`text-xs font-medium ${getStatusColor(activity.status)}`}>
                          {activity.status === 'approved'
                            ? `最终：${activity.final_score.toFixed(2)}学时`
                            : getStatusText(activity.status)}
                        </Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* 说明 */}
          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <Text className="text-base font-bold text-foreground mb-3">评分说明</Text>
            <View className="space-y-2">
              <View>
                <Text className="text-sm font-medium text-foreground mb-1">日常生活劳动实践</Text>
                <Text className="text-xs text-muted-foreground">• 宿舍卫生劳动：平均分&gt;80分获3学时</Text>
                <Text className="text-xs text-muted-foreground">• 主题生活实践：完成活动获1.5学时</Text>
                <Text className="text-xs text-muted-foreground">• 长青杯等竞赛：获奖0.2学时</Text>
                <Text className="text-xs text-muted-foreground">• 校园美化劳动：参加活动获0.2学时</Text>
              </View>
              <View>
                <Text className="text-sm font-medium text-foreground mb-1">生产劳动实践</Text>
                <Text className="text-xs text-muted-foreground">• 职业生涯规划类：参加活动获0.5学时</Text>
                <Text className="text-xs text-muted-foreground">• 创新创业类：参加活动获0.2学时</Text>
              </View>
              <View>
                <Text className="text-sm font-medium text-foreground mb-1">公益服务劳动实践</Text>
                <Text className="text-xs text-muted-foreground">• 校园公益劳动：参加活动获0.5学时</Text>
                <Text className="text-xs text-muted-foreground">• 屏幕护眼实践：参加活动获0.2学时</Text>
                <Text className="text-xs text-muted-foreground">• 志愿服务：参加活动获0.2学时</Text>
                <Text className="text-xs text-muted-foreground">• 传统节日劳动：参加活动获0.2学时</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

export default LaborEducation
