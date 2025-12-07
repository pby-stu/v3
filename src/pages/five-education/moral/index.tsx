import {ScrollView, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'

const MoralEducation: React.FC = () => {
  const {user} = useAuth({guard: true})

  const navigateTo = (path: string) => {
    Taro.navigateTo({url: path})
  }

  return (
    <View style={{background: 'linear-gradient(to bottom, #e8f5e9, #f1f8e9)', minHeight: '100vh'}}>
      <ScrollView scrollY className="box-border" style={{background: 'transparent', height: '100vh'}}>
        <View className="p-4">
          {/* 德育评价总分 */}
          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <Text className="text-xl font-bold text-foreground mb-4">德育评价</Text>
            <View className="bg-green-50 rounded-xl p-4 mb-4">
              <Text className="text-center text-3xl font-bold text-green-600 mb-1">80.00</Text>
              <Text className="text-center text-sm text-muted-foreground">德育平均分（满分100分）</Text>
            </View>
          </View>

          {/* 评价入口 */}
          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <Text className="text-lg font-bold text-foreground mb-4">评价入口</Text>
            <View className="space-y-3">
              {/* 德育自评 */}
              <View
                className="bg-green-50 rounded-xl p-4 flex flex-row items-center justify-between"
                onClick={() => navigateTo('/pages/moral/self-eval/index')}>
                <View className="flex flex-row items-center">
                  <View className="i-mdi-account-edit text-3xl text-green-600 mr-3" />
                  <View>
                    <Text className="text-base font-medium text-foreground">德育自评</Text>
                    <Text className="text-xs text-green-600">已完成</Text>
                  </View>
                </View>
                <View className="i-mdi-chevron-right text-2xl text-muted-foreground" />
              </View>

              {/* 德育互评 */}
              <View
                className="bg-green-50 rounded-xl p-4 flex flex-row items-center justify-between"
                onClick={() => navigateTo('/pages/moral/peer-eval/index')}>
                <View className="flex flex-row items-center">
                  <View className="i-mdi-account-group text-3xl text-green-600 mr-3" />
                  <View>
                    <Text className="text-base font-medium text-foreground">德育互评</Text>
                    <Text className="text-xs text-muted-foreground">为同学评分</Text>
                  </View>
                </View>
                <View className="i-mdi-chevron-right text-2xl text-muted-foreground" />
              </View>
            </View>
          </View>

          {/* 说明 */}
          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <Text className="text-sm text-muted-foreground">
              德育成绩 = 自评分数 + 互评平均分。请认真完成自评和互评，评价结果将影响综测成绩。
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

export default MoralEducation
