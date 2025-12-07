import {ScrollView, Text, View} from '@tarojs/components'
import Taro, {useDidShow} from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import {useCallback, useState} from 'react'
import {getFiveEducationDetails} from '@/db/api'

const FiveEducation: React.FC = () => {
  const {user} = useAuth({guard: true})
  const [details, setDetails] = useState<{
    moral: {selfScore: number; finalScore: number; status: string}
    intellectual: {selfScore: number; finalScore: number; status: string}
    physical: {selfScore: number; finalScore: number; status: string}
    aesthetic: {selfScore: number; finalScore: number; status: string}
    labor: {selfScore: number; finalScore: number; status: string}
    totalScore: number
  } | null>(null)
  const [loading, setLoading] = useState(true)

  const loadData = useCallback(async () => {
    if (!user) return

    try {
      setLoading(true)
      const data = await getFiveEducationDetails(user.id)
      setDetails(data)
    } catch (error) {
      console.error('加载数据失败:', error)
      Taro.showToast({
        title: '加载数据失败',
        icon: 'none',
        duration: 2000
      })
    } finally {
      setLoading(false)
    }
  }, [user])

  useDidShow(() => {
    loadData()
  })

  const navigateToModule = (path: string) => {
    Taro.navigateTo({url: path})
  }

  if (loading) {
    return (
      <View className="flex items-center justify-center min-h-screen bg-background">
        <Text className="text-muted-foreground">加载中...</Text>
      </View>
    )
  }

  return (
    <View style={{background: 'linear-gradient(to bottom, #e8f5e9, #f1f8e9)', minHeight: '100vh'}}>
      <ScrollView scrollY className="box-border" style={{background: 'transparent', height: '100vh'}}>
        <View className="p-4">
          {/* 五育评价总览 */}
          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <Text className="text-xl font-bold text-foreground mb-4">五育评价</Text>
            <View className="bg-primary/10 rounded-xl p-4 mb-4">
              <Text className="text-center text-3xl font-bold text-primary mb-1">
                {details?.totalScore.toFixed(2) || '0.00'}
              </Text>
              <Text className="text-center text-sm text-muted-foreground">五育总分（满分100分）</Text>
            </View>
            <View className="grid grid-cols-2 gap-3">
              <View className="bg-muted rounded-lg p-3">
                <Text className="text-xs text-muted-foreground mb-1">德育</Text>
                <Text className="text-lg font-bold text-foreground">
                  {details?.moral.finalScore.toFixed(2) || '0.00'}
                </Text>
                <Text className="text-xs text-muted-foreground">满分10分</Text>
              </View>
              <View className="bg-muted rounded-lg p-3">
                <Text className="text-xs text-muted-foreground mb-1">智育</Text>
                <Text className="text-lg font-bold text-foreground">
                  {details?.intellectual.finalScore.toFixed(2) || '0.00'}
                </Text>
                <Text className="text-xs text-muted-foreground">满分70分</Text>
              </View>
              <View className="bg-muted rounded-lg p-3">
                <Text className="text-xs text-muted-foreground mb-1">体育</Text>
                <Text className="text-lg font-bold text-foreground">
                  {details?.physical.finalScore.toFixed(2) || '0.00'}
                </Text>
                <Text className="text-xs text-muted-foreground">满分10分</Text>
              </View>
              <View className="bg-muted rounded-lg p-3">
                <Text className="text-xs text-muted-foreground mb-1">美育</Text>
                <Text className="text-lg font-bold text-foreground">
                  {details?.aesthetic.finalScore.toFixed(2) || '0.00'}
                </Text>
                <Text className="text-xs text-muted-foreground">满分5分</Text>
              </View>
              <View className="bg-muted rounded-lg p-3">
                <Text className="text-xs text-muted-foreground mb-1">劳育</Text>
                <Text className="text-lg font-bold text-foreground">
                  {details?.labor.finalScore.toFixed(2) || '0.00'}
                </Text>
                <Text className="text-xs text-muted-foreground">满分5分</Text>
              </View>
            </View>

            {/* 说明文字 */}
            <View className="mt-4 bg-primary/5 rounded-lg p-3">
              <Text className="text-xs text-muted-foreground text-center">
                综测总分 = 德育（10分）+ 操行（10分）+ 智育（70分）+ 体育（10分）
              </Text>
            </View>
          </View>

          {/* 功能入口 */}
          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <Text className="text-lg font-bold text-foreground mb-4">评价入口</Text>
            <View className="space-y-3">
              {/* 德育评分 */}
              <View
                className="bg-green-50 rounded-xl p-4 flex flex-row items-center justify-between"
                onClick={() => navigateToModule('/pages/five-education/moral/index')}>
                <View className="flex flex-row items-center">
                  <View className="i-mdi-heart text-3xl text-green-600 mr-3" />
                  <View>
                    <Text className="text-base font-medium text-foreground">德育评分</Text>
                    <Text className="text-xs text-muted-foreground">
                      自评 + 互评平均分 · 自评分数 {details?.moral.selfScore.toFixed(2) || '0.00'}
                    </Text>
                  </View>
                </View>
                <View className="i-mdi-chevron-right text-2xl text-muted-foreground" />
              </View>

              {/* 智育评分 */}
              <View
                className="bg-blue-50 rounded-xl p-4 flex flex-row items-center justify-between"
                onClick={() => navigateToModule('/pages/five-education/intellectual/index')}>
                <View className="flex flex-row items-center">
                  <View className="i-mdi-school text-3xl text-blue-600 mr-3" />
                  <View>
                    <Text className="text-base font-medium text-foreground">智育评分</Text>
                    <Text className="text-xs text-muted-foreground">
                      课程成绩加权平均 · {details?.intellectual.status || '待评价'}
                    </Text>
                  </View>
                </View>
                <View className="i-mdi-chevron-right text-2xl text-muted-foreground" />
              </View>

              {/* 体育评分 */}
              <View
                className="bg-orange-50 rounded-xl p-4 flex flex-row items-center justify-between"
                onClick={() => navigateToModule('/pages/five-education/physical/index')}>
                <View className="flex flex-row items-center">
                  <View className="i-mdi-run text-3xl text-orange-600 mr-3" />
                  <View>
                    <Text className="text-base font-medium text-foreground">体育评分</Text>
                    <Text className="text-xs text-muted-foreground">
                      体育课成绩或体测成绩 · {details?.physical.status || '待评价'}
                    </Text>
                  </View>
                </View>
                <View className="i-mdi-chevron-right text-2xl text-muted-foreground" />
              </View>

              {/* 美育评分 */}
              <View
                className="bg-pink-50 rounded-xl p-4 flex flex-row items-center justify-between"
                onClick={() => navigateToModule('/pages/five-education/aesthetic/index')}>
                <View className="flex flex-row items-center">
                  <View className="i-mdi-palette text-3xl text-pink-600 mr-3" />
                  <View>
                    <Text className="text-base font-medium text-foreground">美育评分</Text>
                    <Text className="text-xs text-muted-foreground">{details?.aesthetic.status || '功能开发中'}</Text>
                  </View>
                </View>
                <View className="i-mdi-chevron-right text-2xl text-muted-foreground" />
              </View>

              {/* 劳育评分 */}
              <View
                className="bg-yellow-50 rounded-xl p-4 flex flex-row items-center justify-between"
                onClick={() => navigateToModule('/pages/five-education/labor/index')}>
                <View className="flex flex-row items-center">
                  <View className="i-mdi-hammer-wrench text-3xl text-yellow-600 mr-3" />
                  <View>
                    <Text className="text-base font-medium text-foreground">劳育评分</Text>
                    <Text className="text-xs text-muted-foreground">
                      劳动教育实践活动 · 自评学时 {details?.labor.selfScore.toFixed(2) || '0.00'}
                    </Text>
                  </View>
                </View>
                <View className="i-mdi-chevron-right text-2xl text-muted-foreground" />
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

export default FiveEducation
