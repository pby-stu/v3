import {Button, Image, Input, ScrollView, Text, View} from '@tarojs/components'
import Taro, {useDidShow} from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import {useCallback, useState} from 'react'
import NavigationBar from '@/components/NavigationBar'
import {getCurrentUser, getPendingCollectiveActivities, updateCollectiveActivity} from '@/db/api'
import type {CollectiveActivity} from '@/db/types'

interface ActivityWithProfile extends CollectiveActivity {
  profiles?: {
    name: string
    student_id: string
    class_id: string
  }
}

const MonitorReview: React.FC = () => {
  const {user} = useAuth({guard: true})
  const [activities, setActivities] = useState<ActivityWithProfile[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editScore, setEditScore] = useState<string>('')

  const loadData = useCallback(async () => {
    if (!user) return

    try {
      const profile = await getCurrentUser()
      if (profile?.class_id) {
        const data = await getPendingCollectiveActivities(profile.class_id)
        setActivities(data as ActivityWithProfile[])
      }
    } catch (error) {
      console.error('加载数据失败:', error)
    }
  }, [user])

  useDidShow(() => {
    loadData()
  })

  const handleEditScore = (activityId: string, currentScore: number) => {
    setEditingId(activityId)
    setEditScore(currentScore.toString())
  }

  const handleSaveScore = async (activityId: string) => {
    const newScore = Number.parseFloat(editScore)
    if (Number.isNaN(newScore) || newScore < 0) {
      Taro.showToast({title: '请输入有效的分数', icon: 'none'})
      return
    }

    try {
      await updateCollectiveActivity(activityId, {score: newScore})
      Taro.showToast({title: '分数已更新', icon: 'success'})
      setEditingId(null)
      loadData()
    } catch (error) {
      console.error('更新分数失败:', error)
      Taro.showToast({title: '更新失败', icon: 'none'})
    }
  }

  const handleReview = async (activityId: string, status: 'approved' | 'rejected', finalScore?: number) => {
    try {
      const profile = await getCurrentUser()
      if (!profile) return

      const updates: Partial<CollectiveActivity> = {
        status,
        reviewed_by: profile.id,
        reviewed_at: new Date().toISOString()
      }

      if (finalScore !== undefined) {
        updates.score = finalScore
      }

      await updateCollectiveActivity(activityId, updates)

      Taro.showToast({
        title: status === 'approved' ? '审核通过' : '已拒绝',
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
      <NavigationBar title="集体活动审核" />
      <ScrollView scrollY className="box-border" style={{background: 'transparent', height: 'calc(100vh - 48px)'}}>
        <View className="p-4">
          <View className="bg-card rounded-2xl p-4 mb-4">
            <Text className="text-base text-muted-foreground">共 {activities.length} 项待审核</Text>
          </View>

          {activities.length === 0 ? (
            <View className="bg-card rounded-2xl p-8 text-center">
              <Text className="text-muted-foreground">暂无待审核项目</Text>
            </View>
          ) : (
            activities.map((activity) => (
              <View key={activity.id} className="bg-card rounded-2xl p-4 mb-4 shadow-lg">
                {/* 学生信息 */}
                <View className="bg-primary/10 rounded-xl p-3 mb-3">
                  <View className="flex flex-row items-center mb-1">
                    <View className="i-mdi-account text-xl text-primary mr-2" />
                    <Text className="text-base font-bold text-foreground">{activity.profiles?.name || '未知学生'}</Text>
                  </View>
                  <View className="flex flex-row items-center">
                    <View className="i-mdi-card-account-details text-lg text-primary mr-2" />
                    <Text className="text-sm text-muted-foreground">
                      学号：{activity.profiles?.student_id || '未知'}
                    </Text>
                  </View>
                </View>

                {/* 活动信息 */}
                <Text className="text-lg font-bold text-foreground mb-2">{activity.activity_name}</Text>
                <View className="mb-2">
                  <Text className="text-sm text-muted-foreground">级别：{getLevelText(activity.activity_level)}</Text>
                </View>
                <View className="mb-2">
                  <Text className="text-sm text-muted-foreground">学期：{activity.semester}</Text>
                </View>

                {/* 分数编辑 */}
                <View className="mb-3">
                  {editingId === activity.id ? (
                    <View className="flex flex-row items-center gap-2">
                      <Text className="text-sm text-muted-foreground">得分：</Text>
                      <View style={{overflow: 'hidden'}} className="flex-1">
                        <Input
                          type="digit"
                          className="bg-input text-foreground px-3 py-2 rounded border border-border"
                          value={editScore}
                          onInput={(e) => setEditScore(e.detail.value)}
                        />
                      </View>
                      <Button
                        className="bg-primary text-primary-foreground px-4 py-2 rounded break-keep text-sm"
                        size="mini"
                        onClick={() => handleSaveScore(activity.id)}>
                        保存
                      </Button>
                      <Button
                        className="bg-muted text-foreground px-4 py-2 rounded break-keep text-sm"
                        size="mini"
                        onClick={() => setEditingId(null)}>
                        取消
                      </Button>
                    </View>
                  ) : (
                    <View className="flex flex-row items-center justify-between">
                      <Text className="text-sm text-muted-foreground">自评分数：{activity.score.toFixed(2)}分</Text>
                      <Button
                        className="bg-secondary text-secondary-foreground px-4 py-2 rounded break-keep text-sm"
                        size="mini"
                        onClick={() => handleEditScore(activity.id, activity.score)}>
                        修改分数
                      </Button>
                    </View>
                  )}
                </View>

                {/* 证明照片 */}
                {activity.proof_images && activity.proof_images.length > 0 && (
                  <View className="mb-3">
                    <Text className="text-sm font-medium text-foreground mb-2">证明照片：</Text>
                    <View className="grid grid-cols-3 gap-2">
                      {activity.proof_images.map((url, index) => (
                        <Image key={index} src={url} mode="aspectFill" className="w-full h-24 rounded" />
                      ))}
                    </View>
                  </View>
                )}

                {/* 审核按钮 */}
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
                    onClick={() => handleReview(activity.id, 'approved', activity.score)}>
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
