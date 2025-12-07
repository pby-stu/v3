import {Button, Image, Picker, ScrollView, Text, View} from '@tarojs/components'
import Taro, {useDidShow} from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import {useCallback, useState} from 'react'
import {createSocialWork, deleteSocialWork, getCurrentUser, getSocialWork, updateSocialWork} from '@/db/api'
import type {SocialWork} from '@/db/types'
import {chooseAndUploadImages} from '@/utils/upload'

const SocialWorkPage: React.FC = () => {
  const {user} = useAuth({guard: true})
  const [works, setWorks] = useState<SocialWork[]>([])
  const [showAdd, setShowAdd] = useState(false)
  const [editingWork, setEditingWork] = useState<SocialWork | null>(null)
  const [formData, setFormData] = useState({
    positionName: '',
    positionLevel: '',
    startDate: '',
    endDate: '',
    proofImages: [] as string[]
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

  const handleImageUpload = async () => {
    try {
      const urls = await chooseAndUploadImages(9 - formData.proofImages.length, {scope: 'quality'})
      setFormData({...formData, proofImages: [...formData.proofImages, ...urls]})
    } catch (error) {
      console.error('上传失败:', error)
    }
  }

  const handleRemoveImage = (index: number) => {
    const newImages = formData.proofImages.filter((_, i) => i !== index)
    setFormData({...formData, proofImages: newImages})
  }

  const handleSubmit = async () => {
    if (!formData.startDate || !formData.endDate) {
      Taro.showToast({title: '请选择任职时间', icon: 'none'})
      return
    }

    if (formData.proofImages.length === 0) {
      Taro.showToast({title: '请上传证明图片', icon: 'none'})
      return
    }

    try {
      const profile = await getCurrentUser()
      if (!profile) return

      const selectedPosition = positions[positionIndex]
      const score = selectedPosition.score

      // 如果是编辑模式
      if (editingWork) {
        // 显示确认对话框
        Taro.showModal({
          title: '确认修改',
          content: `职位：${selectedPosition.name}\n重新计算的自评分数：${score}分\n\n修改后将重新进入待审核状态。`,
          success: async (res) => {
            if (res.confirm) {
              await updateSocialWork(editingWork.id, {
                position_name: selectedPosition.name,
                position_level: selectedPosition.name,
                start_date: formData.startDate,
                end_date: formData.endDate,
                score,
                proof_images: formData.proofImages,
                status: 'pending', // 重置为待审核
                reviewed_by: null,
                reviewed_at: null
              })

              Taro.showToast({title: '修改成功，等待审核', icon: 'success', duration: 2000})
              setShowAdd(false)
              setEditingWork(null)
              setFormData({
                positionName: '',
                positionLevel: '',
                startDate: '',
                endDate: '',
                proofImages: []
              })
              setPositionIndex(0)
              loadData()
            }
          }
        })
      } else {
        // 新增模式
        await createSocialWork({
          user_id: profile.id,
          position_name: selectedPosition.name,
          position_level: selectedPosition.name,
          start_date: formData.startDate,
          end_date: formData.endDate,
          score,
          proof_images: formData.proofImages,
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
          endDate: '',
          proofImages: []
        })
        setPositionIndex(0)
        loadData()
      }
    } catch (error) {
      console.error('提交失败:', error)
      Taro.showToast({title: '提交失败', icon: 'none'})
    }
  }

  const handleEdit = (work: SocialWork) => {
    setEditingWork(work)
    setFormData({
      positionName: work.position_name,
      positionLevel: work.position_level,
      startDate: work.start_date,
      endDate: work.end_date,
      proofImages: work.proof_images || []
    })
    // 设置职位索引
    const posIndex = positions.findIndex((p) => p.name === work.position_name)
    setPositionIndex(posIndex >= 0 ? posIndex : 0)
    setShowAdd(true)
  }

  const handleDelete = (work: SocialWork) => {
    Taro.showModal({
      title: '确认删除',
      content: `确定要删除"${work.position_name}"吗？`,
      success: async (res) => {
        if (res.confirm) {
          try {
            await deleteSocialWork(work.id)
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

              {/* 证明图片上传 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-foreground mb-2">证明图片（必填）</Text>
                <View className="flex flex-row flex-wrap gap-2">
                  {formData.proofImages.map((url, index) => (
                    <View key={index} className="relative w-20 h-20">
                      <Image src={url} mode="aspectFill" className="w-full h-full rounded" />
                      <View
                        className="absolute top-0 right-0 bg-destructive rounded-full w-5 h-5 flex items-center justify-center"
                        onClick={() => handleRemoveImage(index)}>
                        <Text className="text-white text-xs">×</Text>
                      </View>
                    </View>
                  ))}
                  {formData.proofImages.length < 9 && (
                    <View
                      className="w-20 h-20 border-2 border-dashed border-border rounded flex items-center justify-center"
                      onClick={handleImageUpload}>
                      <Text className="text-muted-foreground text-2xl">+</Text>
                    </View>
                  )}
                </View>
                <Text className="text-xs text-muted-foreground mt-1">最多上传9张图片</Text>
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
                  onClick={() => {
                    setShowAdd(false)
                    setEditingWork(null)
                    setFormData({
                      positionName: '',
                      positionLevel: '',
                      startDate: '',
                      endDate: '',
                      proofImages: []
                    })
                    setPositionIndex(0)
                  }}>
                  取消
                </Button>
                <Button
                  className="flex-1 bg-primary text-primary-foreground py-3 rounded break-keep text-base"
                  size="default"
                  onClick={handleSubmit}>
                  {editingWork ? '保存修改' : '提交'}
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
              <View key={work.id} className="bg-card rounded-2xl p-4 mb-3 shadow-lg">
                <View className="flex flex-row items-center justify-between mb-3">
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

                {/* 分数展示 */}
                <View className="bg-primary/5 rounded-lg p-3 mb-3">
                  <View className="flex flex-row items-center justify-between mb-2">
                    <Text className="text-sm text-muted-foreground">自评分数</Text>
                    <Text className="text-base font-bold text-blue-600">{work.score.toFixed(2)}分</Text>
                  </View>
                  <View className="flex flex-row items-center justify-between">
                    <Text className="text-sm text-muted-foreground">最终评审分数</Text>
                    {work.status === 'approved' ? (
                      <Text className="text-base font-bold text-primary">{work.score.toFixed(2)}分</Text>
                    ) : work.status === 'rejected' ? (
                      <Text className="text-base font-bold text-destructive">已拒绝</Text>
                    ) : (
                      <Text className="text-base font-bold text-orange-600">待审核</Text>
                    )}
                  </View>
                </View>

                {/* 编辑和删除按钮 */}
                <View className="flex flex-row gap-3">
                  <Button
                    className="flex-1 bg-secondary text-secondary-foreground py-2 rounded break-keep text-sm"
                    size="default"
                    onClick={() => handleEdit(work)}>
                    编辑
                  </Button>
                  <Button
                    className="flex-1 bg-destructive text-destructive-foreground py-2 rounded break-keep text-sm"
                    size="default"
                    onClick={() => handleDelete(work)}>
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

export default SocialWorkPage
