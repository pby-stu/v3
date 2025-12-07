import {Button, Image, Picker, ScrollView, Text, View} from '@tarojs/components'
import Taro, {useDidShow} from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import {useCallback, useState} from 'react'
import {
  createCollectiveActivity,
  deleteCollectiveActivity,
  getCollectiveActivities,
  getCurrentUser,
  updateCollectiveActivity
} from '@/db/api'
import type {CollectiveActivity} from '@/db/types'
import {chooseAndUploadImages} from '@/utils/upload'

const CollectiveActivityPage: React.FC = () => {
  const {user} = useAuth({guard: true})
  const [activities, setActivities] = useState<CollectiveActivity[]>([])
  const [showAdd, setShowAdd] = useState(false)
  const [editingActivity, setEditingActivity] = useState<CollectiveActivity | null>(null)
  const [formData, setFormData] = useState({
    activityName: '',
    activityLevel: 'school',
    activityDate: '',
    semester: '2024-2025-1',
    proofImages: [] as string[]
  })

  const activityLevels = ['校级及以上', '院级', '班级']
  const activityLevelValues = ['national', 'college', 'class']
  const [levelIndex, setLevelIndex] = useState(0)

  const loadData = useCallback(async () => {
    if (!user) return

    try {
      const profile = await getCurrentUser()
      if (profile) {
        const data = await getCollectiveActivities(profile.id)
        setActivities(data)
      }
    } catch (error) {
      console.error('加载数据失败:', error)
    }
  }, [user])

  useDidShow(() => {
    loadData()
  })

  const handleChooseImages = async () => {
    const urls = await chooseAndUploadImages(9, {scope: 'quality'})
    if (urls.length > 0) {
      setFormData({...formData, proofImages: [...formData.proofImages, ...urls]})
    }
  }

  const handleRemoveImage = (index: number) => {
    const newImages = formData.proofImages.filter((_, i) => i !== index)
    setFormData({...formData, proofImages: newImages})
  }

  const handleSubmit = async () => {
    if (!formData.activityName) {
      Taro.showToast({title: '请输入活动名称', icon: 'none'})
      return
    }

    if (formData.proofImages.length === 0) {
      Taro.showToast({title: '请上传证明照片', icon: 'none'})
      return
    }

    try {
      const profile = await getCurrentUser()
      if (!profile) return

      // 计算自评分数
      let score = 0
      const level = activityLevelValues[levelIndex]
      if (level === 'national') score = 0.3
      else if (level === 'college') score = 0.2
      else if (level === 'class') score = 0.1

      // 如果是编辑模式
      if (editingActivity) {
        // 显示确认对话框
        Taro.showModal({
          title: '确认修改',
          content: `活动级别：${activityLevels[levelIndex]}\n重新计算的自评分数：${score}分\n\n修改后将重新进入待审核状态。`,
          success: async (res) => {
            if (res.confirm) {
              await updateCollectiveActivity(editingActivity.id, {
                activity_name: formData.activityName,
                activity_level: level,
                activity_date: formData.activityDate || null,
                semester: formData.semester,
                score,
                proof_images: formData.proofImages,
                status: 'pending', // 重置为待审核
                reviewed_by: null,
                reviewed_at: null
              })

              Taro.showToast({title: '修改成功，等待班长审核', icon: 'success', duration: 2000})
              setShowAdd(false)
              setEditingActivity(null)
              setFormData({
                activityName: '',
                activityLevel: 'school',
                activityDate: '',
                semester: '2024-2025-1',
                proofImages: []
              })
              setLevelIndex(0)
              loadData()
            }
          }
        })
      } else {
        // 新增模式
        // 显示确认对话框，展示自评分数
        Taro.showModal({
          title: '确认提交',
          content: `活动级别：${activityLevels[levelIndex]}\n自评分数：${score}分\n\n提交后将进入待审核状态，班长审核通过后得到最终成绩。`,
          success: async (res) => {
            if (res.confirm) {
              await createCollectiveActivity({
                user_id: profile.id,
                activity_name: formData.activityName,
                activity_level: level,
                activity_date: formData.activityDate || null,
                semester: formData.semester,
                score,
                proof_images: formData.proofImages,
                status: 'pending',
                reviewed_by: null,
                reviewed_at: null
              })

              Taro.showToast({title: '提交成功，等待班长审核', icon: 'success', duration: 2000})
              setShowAdd(false)
              setFormData({
                activityName: '',
                activityLevel: 'school',
                activityDate: '',
                semester: '2024-2025-1',
                proofImages: []
              })
              setLevelIndex(0)
              loadData()
            }
          }
        })
      }
    } catch (error) {
      console.error('提交失败:', error)
      Taro.showToast({title: '提交失败', icon: 'none'})
    }
  }

  const handleEdit = (activity: CollectiveActivity) => {
    setEditingActivity(activity)
    setFormData({
      activityName: activity.activity_name,
      activityLevel: activity.activity_level,
      activityDate: activity.activity_date || '',
      semester: activity.semester,
      proofImages: activity.proof_images || []
    })
    // 设置级别索引
    const index = activityLevelValues.indexOf(activity.activity_level)
    setLevelIndex(index >= 0 ? index : 0)
    setShowAdd(true)
  }

  const handleDelete = (activity: CollectiveActivity) => {
    Taro.showModal({
      title: '确认删除',
      content: `确定要删除"${activity.activity_name}"吗？`,
      success: async (res) => {
        if (res.confirm) {
          try {
            await deleteCollectiveActivity(activity.id)
            Taro.showToast({title: '删除成功', icon: 'success'})
            loadData()
          } catch (error) {
            console.error('删除失败:', error)
            Taro.showToast({title: '删除失败', icon: 'none'})
          }
        }
      }
    })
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

  if (showAdd) {
    return (
      <View style={{background: 'linear-gradient(to bottom, #e8f5e9, #f1f8e9)', minHeight: '100vh'}}>
        <ScrollView scrollY className="box-border" style={{background: 'transparent', height: '100vh'}}>
          <View className="p-4">
            <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
              <Text className="text-xl font-bold text-foreground mb-4">添加集体活动</Text>

              <View className="mb-4">
                <Text className="text-sm font-medium text-foreground mb-2">活动名称</Text>
                <View style={{overflow: 'hidden'}}>
                  <input
                    className="w-full bg-input text-foreground px-3 py-2 rounded border border-border"
                    placeholder="请输入活动名称"
                    value={formData.activityName}
                    onChange={(e) => setFormData({...formData, activityName: e.target.value})}
                  />
                </View>
              </View>

              <View className="mb-4">
                <Text className="text-sm font-medium text-foreground mb-2">活动级别</Text>
                <Picker
                  mode="selector"
                  range={activityLevels}
                  value={levelIndex}
                  onChange={(e) => setLevelIndex(Number(e.detail.value))}>
                  <View className="bg-input px-3 py-2 rounded border border-border">
                    <Text className="text-foreground">{activityLevels[levelIndex]}</Text>
                  </View>
                </Picker>
              </View>

              <View className="mb-4">
                <Text className="text-sm font-medium text-foreground mb-2">活动日期</Text>
                <Picker
                  mode="date"
                  value={formData.activityDate}
                  onChange={(e) => setFormData({...formData, activityDate: e.detail.value})}>
                  <View className="bg-input px-3 py-2 rounded border border-border">
                    <Text className="text-foreground">{formData.activityDate || '请选择日期'}</Text>
                  </View>
                </Picker>
              </View>

              <View className="mb-4">
                <Text className="text-sm font-medium text-foreground mb-2">证明照片</Text>
                <View className="grid grid-cols-3 gap-2">
                  {formData.proofImages.map((url, index) => (
                    <View key={index} className="relative">
                      <Image src={url} mode="aspectFill" className="w-full h-24 rounded" />
                      <View
                        className="absolute top-1 right-1 bg-destructive rounded-full w-6 h-6 flex items-center justify-center"
                        onClick={() => handleRemoveImage(index)}>
                        <View className="i-mdi-close text-white text-sm" />
                      </View>
                    </View>
                  ))}
                  {formData.proofImages.length < 9 && (
                    <View
                      className="w-full h-24 bg-muted rounded flex items-center justify-center"
                      onClick={handleChooseImages}>
                      <View className="i-mdi-plus text-3xl text-muted-foreground" />
                    </View>
                  )}
                </View>
              </View>

              <View className="flex flex-row gap-3">
                <Button
                  className="flex-1 bg-muted text-foreground py-3 rounded break-keep text-base"
                  size="default"
                  onClick={() => {
                    setShowAdd(false)
                    setEditingActivity(null)
                    setFormData({
                      activityName: '',
                      activityLevel: 'school',
                      activityDate: '',
                      semester: '2024-2025-1',
                      proofImages: []
                    })
                    setLevelIndex(0)
                  }}>
                  取消
                </Button>
                <Button
                  className="flex-1 bg-primary text-primary-foreground py-3 rounded break-keep text-base"
                  size="default"
                  onClick={handleSubmit}>
                  {editingActivity ? '保存修改' : '提交'}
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
              添加集体活动
            </Button>
          </View>

          {activities.length === 0 ? (
            <View className="bg-card rounded-2xl p-8 text-center">
              <Text className="text-muted-foreground">暂无记录</Text>
            </View>
          ) : (
            activities.map((activity) => (
              <View key={activity.id} className="bg-card rounded-2xl p-4 mb-3 shadow-lg">
                <View className="flex flex-row items-center justify-between mb-3">
                  <Text className="text-base font-bold text-foreground">{activity.activity_name}</Text>
                  <Text className={`text-sm font-medium ${getStatusColor(activity.status)}`}>
                    {getStatusText(activity.status)}
                  </Text>
                </View>

                <View className="mb-2">
                  <Text className="text-sm text-muted-foreground">级别：{getLevelText(activity.activity_level)}</Text>
                </View>
                <View className="mb-2">
                  <Text className="text-sm text-muted-foreground">学期：{activity.semester}</Text>
                </View>

                {/* 分数展示 */}
                <View className="bg-primary/5 rounded-lg p-3 mb-3">
                  <View className="flex flex-row items-center justify-between mb-2">
                    <Text className="text-sm text-muted-foreground">自评分数</Text>
                    <Text className="text-base font-bold text-blue-600">{activity.score.toFixed(2)}分</Text>
                  </View>
                  <View className="flex flex-row items-center justify-between">
                    <Text className="text-sm text-muted-foreground">最终评审分数</Text>
                    {activity.status === 'approved' ? (
                      <Text className="text-base font-bold text-primary">{activity.score.toFixed(2)}分</Text>
                    ) : activity.status === 'rejected' ? (
                      <Text className="text-base font-bold text-destructive">已拒绝</Text>
                    ) : (
                      <Text className="text-base font-bold text-orange-600">待审核</Text>
                    )}
                  </View>
                </View>

                {/* 证明照片 */}
                {activity.proof_images && activity.proof_images.length > 0 && (
                  <View className="mb-3">
                    <Text className="text-sm font-medium text-foreground mb-2">证明照片：</Text>
                    <View className="grid grid-cols-3 gap-2">
                      {activity.proof_images.map((url, index) => (
                        <Image key={index} src={url} mode="aspectFill" className="w-full h-20 rounded" />
                      ))}
                    </View>
                  </View>
                )}

                {/* 编辑和删除按钮 */}
                <View className="flex flex-row gap-3">
                  <Button
                    className="flex-1 bg-secondary text-secondary-foreground py-2 rounded break-keep text-sm"
                    size="default"
                    onClick={() => handleEdit(activity)}>
                    编辑
                  </Button>
                  <Button
                    className="flex-1 bg-destructive text-destructive-foreground py-2 rounded break-keep text-sm"
                    size="default"
                    onClick={() => handleDelete(activity)}>
                    删除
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

export default CollectiveActivityPage
