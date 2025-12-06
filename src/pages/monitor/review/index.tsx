import {Button, Image, ScrollView, Text, View} from '@tarojs/components'
import Taro, {useDidShow} from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import {useCallback, useState} from 'react'
import {getCurrentUser, getPendingCollectiveActivities, updateCollectiveActivity} from '@/db/api'
import type {CollectiveActivity} from '@/db/types'

const MonitorReview: React.FC = () => {
  const {user} = useAuth({guard: true})
  const [activities, setActivities] = useState<CollectiveActivity[]>([])

  const loadData = useCallback(async () => {
    if (!user) return

    try {
      const profile = await getCurrentUser()
      if (profile?.class_id) {
        const data = await getPendingCollectiveActivities(profile.class_id)
        setActivities(data)
      }
    } catch (error) {
      console.error('加载数据失败:', error)
    }
  }, [user])

  useDidShow(() => {
    loadData()
  })

  const handleReview = async (activityId: string, status: 'approved' | 'rejected') => {
    try {
      const profile = await getCurrentUser()
      if (!profile) return

      await updateCollectiveActivity(activityId, {
        status,
        reviewed_by: profile.id,
        reviewed_at: new Date().toISOString()
      })

      Taro.showToast({
        title: status === 'approved' ? '已通过' : '已拒绝',
        icon: 'success'
      })
      loadData()
    } catch (error) {
      console.error('审核失败:', error)
      Taro.showToast({title: '审核失败', icon: 'none'})
    }
  }

  const getLevelText = (level: string) => {
    switch (level) {
      case 'national':
        return '校级及以上'
      case 'college':
        return '院级'
      case 'class':
        return '班级'
      default:
        return level
    }
  }

  return (
    <View style={{background: 'linear-gradient(to bottom, #e8f5e9, #f1f8e9)', minHeight: '100vh'}}>
      <ScrollView scrollY className="box-border" style={{background: 'transparent', height: '100vh'}}>
        <View className="p-4">
          {activities.length === 0 ? (
            <View className="bg-card rounded-2xl p-8 text-center">
              <Text className="text-muted-foreground">暂无待审核项目</Text>
            </View>
          ) : (
            activities.map((activity) => (
              <View key={activity.id} className="bg-card rounded-2xl p-4 mb-4 shadow">
                <Text className="text-lg font-bold text-foreground mb-2">{activity.activity_name}</Text>
                <View className="mb-2">
                  <Text className="text-sm text-muted-foreground">级别：{getLevelText(activity.activity_level)}</Text>
                </View>
                <View className="mb-2">
                  <Text className="text-sm text-muted-foreground">学期：{activity.semester}</Text>
                </View>
                <View className="mb-3">
                  <Text className="text-sm text-muted-foreground">得分：{activity.score.toFixed(2)}分</Text>
                </View>
                {activity.proof_images && activity.proof_images.length > 0 && (
                  <View className="grid grid-cols-3 gap-2 mb-3">
                    {activity.proof_images.map((url, index) => (
                      <Image key={index} src={url} mode="aspectFill" className="w-full h-24 rounded" />
                    ))}
                  </View>
                )}
                <View className="flex flex-row gap-3">
                  <Button
                    className="flex-1 bg-destructive text-destructive-foreground py-3 rounded break-keep text-base"
                    size="default"
                    onClick={() => handleReview(activity.id, 'rejected')}>
                    拒绝
                  </Button>
                  <Button
                    className="flex-1 bg-primary text-primary-foreground py-3 rounded break-keep text-base"
                    size="default"
                    onClick={() => handleReview(activity.id, 'approved')}>
                    通过
                  </Button>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  )
}

export default MonitorReview
