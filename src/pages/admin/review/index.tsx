import {Button, Image, ScrollView, Text, View} from '@tarojs/components'
import Taro, {useDidShow} from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import {useCallback, useState} from 'react'
import {getCurrentUser, getPendingHonorAwards, updateHonorAward} from '@/db/api'
import type {HonorAward} from '@/db/types'

const ReviewPage: React.FC = () => {
  const {user} = useAuth({guard: true})
  const [awards, setAwards] = useState<HonorAward[]>([])

  const loadData = useCallback(async () => {
    try {
      const data = await getPendingHonorAwards()
      setAwards(data)
    } catch (error) {
      console.error('加载数据失败:', error)
    }
  }, [])

  useDidShow(() => {
    loadData()
  })

  const handleReview = async (awardId: string, status: 'approved' | 'rejected') => {
    try {
      const profile = await getCurrentUser()
      if (!profile) return

      await updateHonorAward(awardId, {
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

  return (
    <View style={{background: 'linear-gradient(to bottom, #e8f5e9, #f1f8e9)', minHeight: '100vh'}}>
      <ScrollView scrollY className="box-border" style={{background: 'transparent', height: '100vh'}}>
        <View className="p-4">
          {awards.length === 0 ? (
            <View className="bg-card rounded-2xl p-8 text-center">
              <Text className="text-muted-foreground">暂无待审核项目</Text>
            </View>
          ) : (
            awards.map((award) => (
              <View key={award.id} className="bg-card rounded-2xl p-4 mb-4 shadow">
                <Text className="text-lg font-bold text-foreground mb-2">{award.award_name}</Text>
                <View className="mb-2">
                  <Text className="text-sm text-muted-foreground">类别：{getCategoryText(award.award_category)}</Text>
                </View>
                <View className="mb-2">
                  <Text className="text-sm text-muted-foreground">级别：{getLevelText(award.award_level)}</Text>
                </View>
                <View className="mb-3">
                  <Text className="text-sm text-muted-foreground">得分：{award.score.toFixed(2)}分</Text>
                </View>
                {award.certificate_images && award.certificate_images.length > 0 && (
                  <View className="grid grid-cols-3 gap-2 mb-3">
                    {award.certificate_images.map((url, index) => (
                      <Image key={index} src={url} mode="aspectFill" className="w-full h-24 rounded" />
                    ))}
                  </View>
                )}
                <View className="flex flex-row gap-3">
                  <Button
                    className="flex-1 bg-destructive text-destructive-foreground py-3 rounded break-keep text-base"
                    size="default"
                    onClick={() => handleReview(award.id, 'rejected')}>
                    拒绝
                  </Button>
                  <Button
                    className="flex-1 bg-primary text-primary-foreground py-3 rounded break-keep text-base"
                    size="default"
                    onClick={() => handleReview(award.id, 'approved')}>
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

export default ReviewPage
