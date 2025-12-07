import {Button, Image, Picker, ScrollView, Text, View} from '@tarojs/components'
import Taro, {useDidShow} from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import {useCallback, useState} from 'react'
import {createHonorAward, deleteHonorAward, getCurrentUser, getHonorAwards, updateHonorAward} from '@/db/api'
import type {HonorAward} from '@/db/types'
import {chooseAndUploadImages} from '@/utils/upload'

const HonorAwardPage: React.FC = () => {
  const {user} = useAuth({guard: true})
  const [awards, setAwards] = useState<HonorAward[]>([])
  const [showAdd, setShowAdd] = useState(false)
  const [editingAward, setEditingAward] = useState<HonorAward | null>(null)
  const [formData, setFormData] = useState({
    awardName: '',
    awardCategory: 'academic',
    awardLevel: 'national',
    awardDate: '',
    ranking: '',
    certificateImages: [] as string[]
  })

  const categories = ['学术科研与技能类', '集体获奖类', '先进个人类']
  const categoryValues = ['academic', 'collective', 'individual']
  const [categoryIndex, setCategoryIndex] = useState(0)

  const levels = ['国家级', '省部级', '校级', '院级']
  const levelValues = ['national', 'provincial', 'school', 'college']
  const [levelIndex, setLevelIndex] = useState(0)

  const loadData = useCallback(async () => {
    if (!user) return

    try {
      const profile = await getCurrentUser()
      if (profile) {
        const data = await getHonorAwards(profile.id)
        setAwards(data)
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
      setFormData({
        ...formData,
        certificateImages: [...formData.certificateImages, ...urls]
      })
    }
  }

  const handleRemoveImage = (index: number) => {
    const newImages = formData.certificateImages.filter((_, i) => i !== index)
    setFormData({...formData, certificateImages: newImages})
  }

  const calculateScore = (category: string, level: string): number => {
    if (category === 'academic') {
      if (level === 'national') return 1.0
      if (level === 'provincial') return 0.7
      if (level === 'school') return 0.4
      if (level === 'college') return 0.1
    } else if (category === 'collective') {
      if (level === 'national') return 0.6
      if (level === 'provincial') return 0.4
      if (level === 'school') return 0.2
    } else if (category === 'individual') {
      if (level === 'national') return 1.0
      if (level === 'provincial') return 0.7
      if (level === 'school') return 0.4
      if (level === 'college') return 0.1
    }
    return 0
  }

  const handleSubmit = async () => {
    if (!formData.awardName) {
      Taro.showToast({title: '请输入奖项名称', icon: 'none'})
      return
    }

    if (formData.certificateImages.length === 0) {
      Taro.showToast({title: '请上传证书照片', icon: 'none'})
      return
    }

    try {
      const profile = await getCurrentUser()
      if (!profile) return

      const category = categoryValues[categoryIndex]
      const level = levelValues[levelIndex]
      const score = calculateScore(category, level)

      // 如果是编辑模式
      if (editingAward) {
        // 显示确认对话框
        Taro.showModal({
          title: '确认修改',
          content: `奖项类别：${categories[categoryIndex]}\n奖项级别：${levels[levelIndex]}\n重新计算的自评分数：${score}分\n\n修改后将重新进入待审核状态。`,
          success: async (res) => {
            if (res.confirm) {
              await updateHonorAward(editingAward.id, {
                award_name: formData.awardName,
                award_category: category,
                award_level: level,
                award_date: formData.awardDate || null,
                ranking: formData.ranking || null,
                score,
                certificate_images: formData.certificateImages,
                status: 'pending', // 重置为待审核
                reviewed_by: null,
                reviewed_at: null
              })

              Taro.showToast({title: '修改成功，等待辅导员审核', icon: 'success', duration: 2000})
              setShowAdd(false)
              setEditingAward(null)
              setFormData({
                awardName: '',
                awardCategory: 'academic',
                awardLevel: 'national',
                awardDate: '',
                ranking: '',
                certificateImages: []
              })
              setCategoryIndex(0)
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
          content: `奖项类别：${categories[categoryIndex]}\n奖项级别：${levels[levelIndex]}\n自评分数：${score}分\n\n提交后将进入待审核状态，辅导员审核通过后得到最终成绩。`,
          success: async (res) => {
            if (res.confirm) {
              await createHonorAward({
                user_id: profile.id,
                award_name: formData.awardName,
                award_category: category,
                award_level: level,
                award_date: formData.awardDate || null,
                ranking: formData.ranking || null,
                score,
                certificate_images: formData.certificateImages,
                status: 'pending',
                reviewed_by: null,
                reviewed_at: null
              })

              Taro.showToast({title: '提交成功，等待辅导员审核', icon: 'success', duration: 2000})
              setShowAdd(false)
              setFormData({
                awardName: '',
                awardCategory: 'academic',
                awardLevel: 'national',
                awardDate: '',
                ranking: '',
                certificateImages: []
              })
              setCategoryIndex(0)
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

  const handleEdit = (award: HonorAward) => {
    setEditingAward(award)
    setFormData({
      awardName: award.award_name,
      awardCategory: award.award_category,
      awardLevel: award.award_level,
      awardDate: award.award_date || '',
      ranking: award.ranking || '',
      certificateImages: award.certificate_images || []
    })
    // 设置类别和级别索引
    const catIndex = categoryValues.indexOf(award.award_category)
    const levIndex = levelValues.indexOf(award.award_level)
    setCategoryIndex(catIndex >= 0 ? catIndex : 0)
    setLevelIndex(levIndex >= 0 ? levIndex : 0)
    setShowAdd(true)
  }

  const handleDelete = (award: HonorAward) => {
    Taro.showModal({
      title: '确认删除',
      content: `确定要删除"${award.award_name}"吗？`,
      success: async (res) => {
        if (res.confirm) {
          try {
            await deleteHonorAward(award.id)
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

  const getCategoryText = (category: string) => {
    switch (category) {
      case 'academic':
        return '学术科研与技能类'
      case 'collective':
        return '集体获奖类'
      case 'individual':
        return '先进个人类'
      default:
        return category
    }
  }

  const getLevelText = (level: string) => {
    switch (level) {
      case 'national':
        return '国家级'
      case 'provincial':
        return '省部级'
      case 'school':
        return '校级'
      case 'college':
        return '院级'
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
              <Text className="text-xl font-bold text-foreground mb-4">添加荣誉获奖</Text>

              <View className="mb-4">
                <Text className="text-sm font-medium text-foreground mb-2">奖项名称</Text>
                <View style={{overflow: 'hidden'}}>
                  <input
                    className="w-full bg-input text-foreground px-3 py-2 rounded border border-border"
                    placeholder="请输入奖项名称"
                    value={formData.awardName}
                    onChange={(e) => setFormData({...formData, awardName: e.target.value})}
                  />
                </View>
              </View>

              <View className="mb-4">
                <Text className="text-sm font-medium text-foreground mb-2">奖项类别</Text>
                <Picker
                  mode="selector"
                  range={categories}
                  value={categoryIndex}
                  onChange={(e) => setCategoryIndex(Number(e.detail.value))}>
                  <View className="bg-input px-3 py-2 rounded border border-border">
                    <Text className="text-foreground">{categories[categoryIndex]}</Text>
                  </View>
                </Picker>
              </View>

              <View className="mb-4">
                <Text className="text-sm font-medium text-foreground mb-2">奖项级别</Text>
                <Picker
                  mode="selector"
                  range={levels}
                  value={levelIndex}
                  onChange={(e) => setLevelIndex(Number(e.detail.value))}>
                  <View className="bg-input px-3 py-2 rounded border border-border">
                    <Text className="text-foreground">{levels[levelIndex]}</Text>
                  </View>
                </Picker>
              </View>

              <View className="mb-4">
                <Text className="text-sm font-medium text-foreground mb-2">获奖日期</Text>
                <Picker
                  mode="date"
                  value={formData.awardDate}
                  onChange={(e) => setFormData({...formData, awardDate: e.detail.value})}>
                  <View className="bg-input px-3 py-2 rounded border border-border">
                    <Text className="text-foreground">{formData.awardDate || '请选择日期'}</Text>
                  </View>
                </Picker>
              </View>

              <View className="mb-4">
                <Text className="text-sm font-medium text-foreground mb-2">证书照片</Text>
                <View className="grid grid-cols-3 gap-2">
                  {formData.certificateImages.map((url, index) => (
                    <View key={index} className="relative">
                      <Image src={url} mode="aspectFill" className="w-full h-24 rounded" />
                      <View
                        className="absolute top-1 right-1 bg-destructive rounded-full w-6 h-6 flex items-center justify-center"
                        onClick={() => handleRemoveImage(index)}>
                        <View className="i-mdi-close text-white text-sm" />
                      </View>
                    </View>
                  ))}
                  {formData.certificateImages.length < 9 && (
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
                    setEditingAward(null)
                    setFormData({
                      awardName: '',
                      awardCategory: 'academic',
                      awardLevel: 'national',
                      awardDate: '',
                      ranking: '',
                      certificateImages: []
                    })
                    setCategoryIndex(0)
                    setLevelIndex(0)
                  }}>
                  取消
                </Button>
                <Button
                  className="flex-1 bg-primary text-primary-foreground py-3 rounded break-keep text-base"
                  size="default"
                  onClick={handleSubmit}>
                  {editingAward ? '保存修改' : '提交'}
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
              添加荣誉获奖
            </Button>
          </View>

          {awards.length === 0 ? (
            <View className="bg-card rounded-2xl p-8 text-center">
              <Text className="text-muted-foreground">暂无记录</Text>
            </View>
          ) : (
            awards.map((award) => (
              <View key={award.id} className="bg-card rounded-2xl p-4 mb-3 shadow-lg">
                <View className="flex flex-row items-center justify-between mb-3">
                  <Text className="text-base font-bold text-foreground">{award.award_name}</Text>
                  <Text className={`text-sm font-medium ${getStatusColor(award.status)}`}>
                    {getStatusText(award.status)}
                  </Text>
                </View>

                <View className="mb-2">
                  <Text className="text-sm text-muted-foreground">类别：{getCategoryText(award.award_category)}</Text>
                </View>
                <View className="mb-2">
                  <Text className="text-sm text-muted-foreground">级别：{getLevelText(award.award_level)}</Text>
                </View>
                {award.ranking && (
                  <View className="mb-2">
                    <Text className="text-sm text-muted-foreground">排名：{award.ranking}</Text>
                  </View>
                )}

                {/* 分数展示 */}
                <View className="bg-primary/5 rounded-lg p-3 mb-3">
                  <View className="flex flex-row items-center justify-between mb-2">
                    <Text className="text-sm text-muted-foreground">自评分数</Text>
                    <Text className="text-base font-bold text-blue-600">{award.score.toFixed(2)}分</Text>
                  </View>
                  <View className="flex flex-row items-center justify-between">
                    <Text className="text-sm text-muted-foreground">最终评审分数</Text>
                    {award.status === 'approved' ? (
                      <Text className="text-base font-bold text-primary">{award.score.toFixed(2)}分</Text>
                    ) : award.status === 'rejected' ? (
                      <Text className="text-base font-bold text-destructive">已拒绝</Text>
                    ) : (
                      <Text className="text-base font-bold text-orange-600">待审核</Text>
                    )}
                  </View>
                </View>

                {/* 证书照片 */}
                {award.certificate_images && award.certificate_images.length > 0 && (
                  <View className="mb-3">
                    <Text className="text-sm font-medium text-foreground mb-2">证书照片：</Text>
                    <View className="grid grid-cols-3 gap-2">
                      {award.certificate_images.map((url, index) => (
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
                    onClick={() => handleEdit(award)}>
                    编辑
                  </Button>
                  <Button
                    className="flex-1 bg-destructive text-destructive-foreground py-2 rounded break-keep text-sm"
                    size="default"
                    onClick={() => handleDelete(award)}>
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

export default HonorAwardPage
