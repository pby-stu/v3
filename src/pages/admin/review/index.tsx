import {Button, Image, Input, ScrollView, Text, View} from '@tarojs/components'
import Taro, {useDidShow} from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import {useCallback, useMemo, useState} from 'react'
import NavigationBar from '@/components/NavigationBar'
import {getCurrentUser, getPendingHonorAwards, updateHonorAward} from '@/db/api'
import type {HonorAward} from '@/db/types'

interface AwardWithProfile extends HonorAward {
  profiles?: {
    name: string
    student_id: string
    class_id: string
    classes?: {
      name: string
    }
  }
}

interface GroupedAwards {
  [className: string]: AwardWithProfile[]
}

const ReviewPage: React.FC = () => {
  const {user} = useAuth({guard: true})
  const [awards, setAwards] = useState<AwardWithProfile[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editScore, setEditScore] = useState<string>('')
  const [expandedClasses, setExpandedClasses] = useState<Set<string>>(new Set())

  const loadData = useCallback(async () => {
    try {
      const data = await getPendingHonorAwards()
      setAwards(data as AwardWithProfile[])
    } catch (error) {
      console.error('加载数据失败:', error)
    }
  }, [])

  useDidShow(() => {
    loadData()
  })

  // 按班级分组
  const groupedAwards = useMemo(() => {
    const groups: GroupedAwards = {}
    awards.forEach((award) => {
      const className = award.profiles?.classes?.name || '未知班级'
      if (!groups[className]) {
        groups[className] = []
      }
      groups[className].push(award)
    })
    return groups
  }, [awards])

  const toggleClass = (className: string) => {
    const newExpanded = new Set(expandedClasses)
    if (newExpanded.has(className)) {
      newExpanded.delete(className)
    } else {
      newExpanded.add(className)
    }
    setExpandedClasses(newExpanded)
  }

  const handleEditScore = (awardId: string, currentScore: number) => {
    setEditingId(awardId)
    setEditScore(currentScore.toString())
  }

  const handleSaveScore = async (awardId: string) => {
    const newScore = Number.parseFloat(editScore)
    if (Number.isNaN(newScore) || newScore < 0) {
      Taro.showToast({title: '请输入有效的分数', icon: 'none'})
      return
    }

    try {
      await updateHonorAward(awardId, {score: newScore})
      Taro.showToast({title: '分数已更新', icon: 'success'})
      setEditingId(null)
      loadData()
    } catch (error) {
      console.error('更新分数失败:', error)
      Taro.showToast({title: '更新失败', icon: 'none'})
    }
  }

  const handleReview = async (awardId: string, status: 'approved' | 'rejected', finalScore?: number) => {
    try {
      const profile = await getCurrentUser()
      if (!profile) return

      const updates: Partial<HonorAward> = {
        status,
        reviewed_by: profile.id,
        reviewed_at: new Date().toISOString()
      }

      if (finalScore !== undefined) {
        updates.score = finalScore
      }

      await updateHonorAward(awardId, updates)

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
      <NavigationBar title="荣誉获奖审核" />
      <ScrollView scrollY className="box-border" style={{background: 'transparent', height: 'calc(100vh - 48px)'}}>
        <View className="p-4">
          <View className="bg-card rounded-2xl p-4 mb-4">
            <Text className="text-base text-muted-foreground">
              共 {awards.length} 项待审核，分布在 {Object.keys(groupedAwards).length} 个班级
            </Text>
          </View>

          {awards.length === 0 ? (
            <View className="bg-card rounded-2xl p-8 text-center">
              <Text className="text-muted-foreground">暂无待审核项目</Text>
            </View>
          ) : (
            Object.entries(groupedAwards).map(([className, classAwards]) => (
              <View key={className} className="mb-4">
                {/* 班级标题 */}
                <View
                  className="bg-primary rounded-xl p-4 mb-2 flex flex-row items-center justify-between"
                  onClick={() => toggleClass(className)}>
                  <View className="flex flex-row items-center">
                    <View className="i-mdi-school text-2xl text-primary-foreground mr-2" />
                    <Text className="text-lg font-bold text-primary-foreground">{className}</Text>
                    <Text className="text-sm text-primary-foreground ml-2">({classAwards.length}项)</Text>
                  </View>
                  <View
                    className={`i-mdi-chevron-${expandedClasses.has(className) ? 'up' : 'down'} text-2xl text-primary-foreground`}
                  />
                </View>

                {/* 班级内的待审核项目 */}
                {expandedClasses.has(className) &&
                  classAwards.map((award) => (
                    <View key={award.id} className="bg-card rounded-2xl p-4 mb-3 shadow-lg">
                      {/* 学生信息 */}
                      <View className="bg-primary/10 rounded-xl p-3 mb-3">
                        <View className="flex flex-row items-center mb-1">
                          <View className="i-mdi-account text-xl text-primary mr-2" />
                          <Text className="text-base font-bold text-foreground">
                            {award.profiles?.name || '未知学生'}
                          </Text>
                        </View>
                        <View className="flex flex-row items-center">
                          <View className="i-mdi-card-account-details text-lg text-primary mr-2" />
                          <Text className="text-sm text-muted-foreground">
                            学号：{award.profiles?.student_id || '未知'}
                          </Text>
                        </View>
                      </View>

                      {/* 奖项信息 */}
                      <Text className="text-lg font-bold text-foreground mb-2">{award.award_name}</Text>
                      <View className="mb-2">
                        <Text className="text-sm text-muted-foreground">
                          类别：{getCategoryText(award.award_category)}
                        </Text>
                      </View>
                      <View className="mb-2">
                        <Text className="text-sm text-muted-foreground">级别：{getLevelText(award.award_level)}</Text>
                      </View>
                      {award.ranking && (
                        <View className="mb-2">
                          <Text className="text-sm text-muted-foreground">排名：{award.ranking}</Text>
                        </View>
                      )}

                      {/* 分数编辑 */}
                      <View className="mb-3">
                        {editingId === award.id ? (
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
                              onClick={() => handleSaveScore(award.id)}>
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
                            <Text className="text-sm text-muted-foreground">自评分数：{award.score.toFixed(2)}分</Text>
                            <Button
                              className="bg-secondary text-secondary-foreground px-4 py-2 rounded break-keep text-sm"
                              size="mini"
                              onClick={() => handleEditScore(award.id, award.score)}>
                              修改分数
                            </Button>
                          </View>
                        )}
                      </View>

                      {/* 证书照片 */}
                      {award.certificate_images && award.certificate_images.length > 0 && (
                        <View className="mb-3">
                          <Text className="text-sm font-medium text-foreground mb-2">证书照片：</Text>
                          <View className="grid grid-cols-3 gap-2">
                            {award.certificate_images.map((url, index) => (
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
                          onClick={() => handleReview(award.id, 'rejected')}>
                          拒绝
                        </Button>
                        <Button
                          className="flex-1 bg-primary text-primary-foreground py-3 rounded break-keep text-base"
                          size="default"
                          onClick={() => handleReview(award.id, 'approved', award.score)}>
                          通过
                        </Button>
                      </View>
                    </View>
                  ))}
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  )
}

export default ReviewPage
