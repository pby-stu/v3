import {ScrollView, Text, View} from '@tarojs/components'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'

const AestheticEducation: React.FC = () => {
  const {user} = useAuth({guard: true})

  return (
    <View style={{background: 'linear-gradient(to bottom, #e8f5e9, #f1f8e9)', minHeight: '100vh'}}>
      <ScrollView scrollY className="box-border" style={{background: 'transparent', height: '100vh'}}>
        <View className="p-4">
          {/* 美育成绩总览 */}
          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <Text className="text-xl font-bold text-foreground mb-4">美育评分</Text>
            <View className="bg-pink-50 rounded-xl p-4 mb-4">
              <Text className="text-center text-3xl font-bold text-pink-600 mb-1">0.00</Text>
              <Text className="text-center text-sm text-muted-foreground">美育成绩（满分5分）</Text>
            </View>
          </View>

          {/* 功能开发中 */}
          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <View className="flex flex-col items-center justify-center py-12">
              <View className="i-mdi-palette text-6xl text-pink-600 mb-4" />
              <Text className="text-lg font-medium text-foreground mb-2">功能开发中</Text>
              <Text className="text-sm text-muted-foreground text-center">美育评分功能正在开发中，敬请期待</Text>
            </View>
          </View>

          {/* 说明 */}
          <View className="bg-pink-50 rounded-lg p-4 mb-4">
            <Text className="text-sm text-pink-800">💡 美育评分将包括艺术类课程参与情况和相关获奖记录</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

export default AestheticEducation
