import {Button, Picker, ScrollView, Text, View} from '@tarojs/components'
import Taro, {useDidShow} from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import {useCallback, useState} from 'react'
import {createAwardCatalog, getAwardCatalog, getCurrentUser} from '@/db/api'
import type {AwardCatalog} from '@/db/types'
import axios from 'axios';

const AwardCatalogPage: React.FC = () => {
  const {user} = useAuth({guard: true})
  const [awards, setAwards] = useState<AwardCatalog[]>([])
  const [showAdd, setShowAdd] = useState(false)
  const [formData, setFormData] = useState({
    awardName: '',
    awardCategory: 'academic',
    awardLevel: 'national',
    baseScore: '1.0'
  })

  const categories = ['学术科研与技能类', '集体获奖类', '先进个人类']
  const categoryValues = ['academic', 'collective', 'individual']
  const [categoryIndex, setCategoryIndex] = useState(0)

  const levels = ['国家级', '省部级', '校级', '院级']
  const levelValues = ['national', 'provincial', 'school', 'college']
  const [levelIndex, setLevelIndex] = useState(0)

  const loadData = useCallback(async () => {
    try {
      const data = await getAwardCatalog()
      setAwards(data)
    } catch (error) {
      console.error('加载数据失败:', error)
    }
  }, [])

  useDidShow(() => {
    loadData()
  })

  const handleSubmit = async () => {
    if (!formData.awardName) {
      Taro.showToast({title: '请输入奖项名称', icon: 'none'})
      return
    }

    const score = Number.parseFloat(formData.baseScore)
    if (Number.isNaN(score) || score < 0) {
      Taro.showToast({title: '请输入有效的分值', icon: 'none'})
      return
    }

    try {
      const profile = await getCurrentUser()
      if (!profile) return

      await createAwardCatalog({
        award_name: formData.awardName,
        award_category: categoryValues[categoryIndex],
        award_level: levelValues[levelIndex],
        base_score: score,
        created_by: profile.id
      })

      Taro.showToast({title: '添加成功', icon: 'success'})
      setShowAdd(false)
      setFormData({
        awardName: '',
        awardCategory: 'academic',
        awardLevel: 'national',
        baseScore: '1.0'
      })
      setCategoryIndex(0)
      setLevelIndex(0)
      loadData()
    } catch (error) {
      console.error('添加失败:', error)
      Taro.showToast({title: '添加失败', icon: 'none'})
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
              <Text className="text-xl font-bold text-foreground mb-4">添加奖项</Text>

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
                <Text className="text-sm font-medium text-foreground mb-2">基础分值</Text>
                <View style={{overflow: 'hidden'}}>
                  <input
                    type="number"
                    step="0.1"
                    className="w-full bg-input text-foreground px-3 py-2 rounded border border-border"
                    placeholder="请输入分值（可以是小数）"
                    value={formData.baseScore}
                    onChange={(e) => setFormData({...formData, baseScore: e.target.value})}
                  />
                </View>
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
                  添加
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
              添加奖项
            </Button>
          </View>

          {awards.length === 0 ? (
            <View className="bg-card rounded-2xl p-8 text-center">
              <Text className="text-muted-foreground">暂无奖项</Text>
            </View>
          ) : (
            awards.map((award) => (
              <View key={award.id} className="bg-card rounded-2xl p-4 mb-3 shadow">
                <Text className="text-base font-bold text-foreground mb-2">{award.award_name}</Text>
                <View className="flex flex-row items-center justify-between mb-1">
                  <Text className="text-sm text-muted-foreground">类别：{getCategoryText(award.award_category)}</Text>
                  <Text className="text-sm text-muted-foreground">级别：{getLevelText(award.award_level)}</Text>
                </View>
                <Text className="text-sm text-primary font-medium">基础分值：{award.base_score.toFixed(2)}分</Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  )
}

export default AwardCatalogPage
