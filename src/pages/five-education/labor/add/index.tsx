import {Button, Image, Picker, ScrollView, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import {useState} from 'react'
import {createLaborActivity, getCurrentUser} from '@/db/api'
import {chooseAndUploadImages} from '@/utils/upload'

// 活动类别和类型配置
const ACTIVITY_CONFIG = {
  日常生活劳动实践: [
    {name: '宿舍卫生劳动', score: 3},
    {name: '主题生活实践', score: 1.5},
    {name: '长青杯等竞赛文化类', score: 0.2},
    {name: '校园美化劳动实践', score: 0.2}
  ],
  生产劳动实践: [
    {name: '职业生涯规划类', score: 0.5},
    {name: '创新创业类', score: 0.2}
  ],
  公益服务劳动实践: [
    {name: '校园公益劳动', score: 0.5},
    {name: '屏幕护眼实践活动', score: 0.2},
    {name: '志愿服务', score: 0.2},
    {name: '传统节日劳动实践', score: 0.2}
  ]
}

const AddLaborActivity: React.FC = () => {
  const {user} = useAuth({guard: true})
  const [categoryIndex, setCategoryIndex] = useState(0)
  const [typeIndex, setTypeIndex] = useState(0)
  const [proofImages, setProofImages] = useState<string[]>([])

  const categories = Object.keys(ACTIVITY_CONFIG)
  const currentCategory = categories[categoryIndex]
  const currentTypes = ACTIVITY_CONFIG[currentCategory]

  const handleImageUpload = async () => {
    try {
      const urls = await chooseAndUploadImages(9 - proofImages.length, {scope: 'five_education'})
      setProofImages([...proofImages, ...urls])
      Taro.showToast({title: '上传成功', icon: 'success'})
    } catch (error) {
      console.error('上传失败:', error)
      Taro.showToast({title: '上传失败', icon: 'none'})
    }
  }

  const handleRemoveImage = (index: number) => {
    setProofImages(proofImages.filter((_, i) => i !== index))
  }

  const handleSubmit = async () => {
    if (proofImages.length === 0) {
      Taro.showToast({title: '请上传证明图片', icon: 'none'})
      return
    }

    try {
      const userProfile = await getCurrentUser()
      if (!userProfile) {
        Taro.showToast({title: '获取用户信息失败', icon: 'none'})
        return
      }

      const selectedType = currentTypes[typeIndex]
      await createLaborActivity({
        user_id: userProfile.id,
        category: currentCategory,
        activity_name: selectedType.name,
        activity_type: selectedType.name,
        proof_images: proofImages,
        score: selectedType.score
      })

      Taro.showToast({title: '提交成功', icon: 'success'})
      setTimeout(() => {
        Taro.navigateBack()
      }, 1500)
    } catch (error) {
      console.error('提交失败:', error)
      Taro.showToast({title: '提交失败', icon: 'none'})
    }
  }

  return (
    <View style={{background: 'linear-gradient(to bottom, #e8f5e9, #f1f8e9)', minHeight: '100vh'}}>
      <ScrollView scrollY className="box-border" style={{background: 'transparent', height: '100vh'}}>
        <View className="p-4">
          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <Text className="text-xl font-bold text-foreground mb-4">添加劳动教育活动</Text>

            {/* 活动类别选择 */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-foreground mb-2">活动类别</Text>
              <Picker
                mode="selector"
                range={categories}
                value={categoryIndex}
                onChange={(e) => {
                  setCategoryIndex(Number(e.detail.value))
                  setTypeIndex(0)
                }}>
                <View className="bg-input px-3 py-2 rounded border border-border">
                  <Text className="text-foreground">{currentCategory}</Text>
                </View>
              </Picker>
            </View>

            {/* 活动类型选择 */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-foreground mb-2">活动类型</Text>
              <Picker
                mode="selector"
                range={currentTypes.map((t) => t.name)}
                value={typeIndex}
                onChange={(e) => setTypeIndex(Number(e.detail.value))}>
                <View className="bg-input px-3 py-2 rounded border border-border">
                  <Text className="text-foreground">{currentTypes[typeIndex].name}</Text>
                </View>
              </Picker>
            </View>

            {/* 自评分数显示 */}
            <View className="mb-4 bg-blue-50 rounded-lg p-3">
              <View className="flex flex-row items-center justify-between">
                <Text className="text-sm text-blue-600 font-medium">自评学时</Text>
                <Text className="text-lg font-bold text-blue-600">{currentTypes[typeIndex].score} 学时</Text>
              </View>
            </View>

            {/* 证明图片上传 */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-foreground mb-2">证明图片（必填）</Text>
              <View className="flex flex-row flex-wrap gap-2">
                {proofImages.map((url, index) => (
                  <View key={index} className="relative w-20 h-20">
                    <Image src={url} mode="aspectFill" className="w-full h-full rounded" />
                    <View
                      className="absolute top-0 right-0 bg-destructive rounded-full w-5 h-5 flex items-center justify-center"
                      onClick={() => handleRemoveImage(index)}>
                      <Text className="text-white text-xs">×</Text>
                    </View>
                  </View>
                ))}
                {proofImages.length < 9 && (
                  <View
                    className="w-20 h-20 border-2 border-dashed border-border rounded flex items-center justify-center"
                    onClick={handleImageUpload}>
                    <Text className="text-muted-foreground text-2xl">+</Text>
                  </View>
                )}
              </View>
              <Text className="text-xs text-muted-foreground mt-1">最多上传9张图片</Text>
            </View>

            {/* 提交按钮 */}
            <Button
              className="w-full bg-primary text-primary-foreground py-3 rounded break-keep text-base"
              size="default"
              onClick={handleSubmit}>
              提交
            </Button>
          </View>

          {/* 说明 */}
          <View className="bg-yellow-50 rounded-lg p-4 mb-4">
            <Text className="text-sm text-yellow-800">
              💡 提示：请根据实际参与的劳动教育活动选择类别和类型，并上传相关证明图片。提交后将进入审核流程。
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

export default AddLaborActivity
