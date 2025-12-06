import {ScrollView, Text, View} from '@tarojs/components'
import Taro, {useDidShow} from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import {useCallback, useState} from 'react'
import {getCollectiveActivities, getCurrentUser, getHonorAwards, getSocialWork} from '@/db/api'
import type {Profile} from '@/db/types'

const Quality: React.FC = () => {
  const {user} = useAuth({guard: true})
  const [_profile, setProfile] = useState<Profile | null>(null)
  const [stats, setStats] = useState({
    collectiveCount: 0,
    socialCount: 0,
    honorCount: 0,
    collectiveScore: 0,
    socialScore: 0,
    honorScore: 0
  })

  const loadData = useCallback(async () => {
    if (!user) return

    try {
      const userProfile = await getCurrentUser()
      setProfile(userProfile)

      if (userProfile) {
        const [activities, socialWorks, honors] = await Promise.all([
          getCollectiveActivities(userProfile.id),
          getSocialWork(userProfile.id),
          getHonorAwards(userProfile.id)
        ])

        const approvedActivities = activities.filter((a) => a.status === 'approved')
        const approvedSocial = socialWorks.filter((s) => s.status === 'approved')
        const approvedHonors = honors.filter((h) => h.status === 'approved')

        setStats({
          collectiveCount: activities.length,
          socialCount: socialWorks.length,
          honorCount: honors.length,
          collectiveScore: Math.min(
            approvedActivities.reduce((sum, a) => sum + a.score, 0),
            5
          ),
          socialScore: Math.min(
            approvedSocial.reduce((sum, s) => sum + s.score, 0),
            2
          ),
          honorScore: Math.min(
            approvedHonors.reduce((sum, h) => sum + h.score, 0),
            8
          )
        })
      }
    } catch (error) {
      console.error('加载数据失败:', error)
    }
  }, [user])

  useDidShow(() => {
    loadData()
  })

  const navigateTo = (url: string) => {
    Taro.navigateTo({url})
  }

  const totalScore = stats.collectiveScore + stats.socialScore + stats.honorScore

  return (
    <View style={{background: 'linear-gradient(to bottom, #e8f5e9, #f1f8e9)', minHeight: '100vh'}}>
      <ScrollView scrollY className="box-border" style={{background: 'transparent', height: '100vh'}}>
        <View className="p-4">
          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <Text className="text-xl font-bold text-foreground mb-4">素质拓展测评</Text>
            <View className="bg-primary/10 rounded-xl p-4 mb-4">
              <Text className="text-center text-3xl font-bold text-primary mb-1">{totalScore.toFixed(2)}</Text>
              <Text className="text-center text-sm text-muted-foreground">素质拓展总分（满分15分）</Text>
            </View>
            <View className="grid grid-cols-3 gap-3">
              <View className="bg-muted rounded-lg p-3">
                <Text className="text-xs text-muted-foreground mb-1">集体活动</Text>
                <Text className="text-lg font-bold text-foreground">{stats.collectiveScore.toFixed(2)}</Text>
                <Text className="text-xs text-muted-foreground">满分5分</Text>
              </View>
              <View className="bg-muted rounded-lg p-3">
                <Text className="text-xs text-muted-foreground mb-1">社会工作</Text>
                <Text className="text-lg font-bold text-foreground">{stats.socialScore.toFixed(2)}</Text>
                <Text className="text-xs text-muted-foreground">满分2分</Text>
              </View>
              <View className="bg-muted rounded-lg p-3">
                <Text className="text-xs text-muted-foreground mb-1">荣誉获奖</Text>
                <Text className="text-lg font-bold text-foreground">{stats.honorScore.toFixed(2)}</Text>
                <Text className="text-xs text-muted-foreground">满分8分</Text>
              </View>
            </View>
          </View>

          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <Text className="text-lg font-bold text-foreground mb-4">功能入口</Text>
            <View className="space-y-3">
              <View
                className="bg-primary/10 rounded-xl p-4 flex flex-row items-center justify-between"
                onClick={() => navigateTo('/pages/quality/collective/index')}>
                <View className="flex flex-row items-center">
                  <View className="i-mdi-account-group text-3xl text-primary mr-3" />
                  <View>
                    <Text className="text-base font-medium text-foreground">集体活动</Text>
                    <Text className="text-xs text-muted-foreground">已添加 {stats.collectiveCount} 条记录</Text>
                  </View>
                </View>
                <View className="i-mdi-chevron-right text-2xl text-muted-foreground" />
              </View>

              <View
                className="bg-primary/10 rounded-xl p-4 flex flex-row items-center justify-between"
                onClick={() => navigateTo('/pages/quality/social/index')}>
                <View className="flex flex-row items-center">
                  <View className="i-mdi-briefcase text-3xl text-primary mr-3" />
                  <View>
                    <Text className="text-base font-medium text-foreground">社会工作</Text>
                    <Text className="text-xs text-muted-foreground">已添加 {stats.socialCount} 条记录</Text>
                  </View>
                </View>
                <View className="i-mdi-chevron-right text-2xl text-muted-foreground" />
              </View>

              <View
                className="bg-primary/10 rounded-xl p-4 flex flex-row items-center justify-between"
                onClick={() => navigateTo('/pages/quality/honor/index')}>
                <View className="flex flex-row items-center">
                  <View className="i-mdi-trophy text-3xl text-primary mr-3" />
                  <View>
                    <Text className="text-base font-medium text-foreground">荣誉获奖</Text>
                    <Text className="text-xs text-muted-foreground">已添加 {stats.honorCount} 条记录</Text>
                  </View>
                </View>
                <View className="i-mdi-chevron-right text-2xl text-muted-foreground" />
              </View>
            </View>
          </View>

          <View className="bg-card rounded-2xl p-4 mb-4">
            <Text className="text-sm text-muted-foreground leading-relaxed">
              素质拓展测评成绩 = 集体活动分（满分5分）+ 社会工作分（满分2分）+ 荣誉获奖分（满分8分）
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

export default Quality
