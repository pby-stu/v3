import {ScrollView, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import NavigationBar from '@/components/NavigationBar'

const Monitor: React.FC = () => {
  useAuth({guard: true})

  const navigateTo = (url: string) => {
    Taro.navigateTo({url})
  }

  return (
    <View style={{background: 'linear-gradient(to bottom, #e8f5e9, #f1f8e9)', minHeight: '100vh'}}>
      <NavigationBar title="班级管理" />
      <ScrollView scrollY className="box-border" style={{background: 'transparent', height: 'calc(100vh - 48px)'}}>
        <View className="p-4">
          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <Text className="text-xl font-bold text-foreground mb-4">班级管理</Text>
            <View className="space-y-3">
              <View
                className="bg-primary/10 rounded-xl p-4 flex flex-row items-center justify-between"
                onClick={() => navigateTo('/pages/monitor/import/index')}>
                <View className="flex flex-row items-center">
                  <View className="i-mdi-file-import text-3xl text-primary mr-3" />
                  <Text className="text-base font-medium text-foreground">导入学生名单</Text>
                </View>
                <View className="i-mdi-chevron-right text-2xl text-muted-foreground" />
              </View>

              <View
                className="bg-primary/10 rounded-xl p-4 flex flex-row items-center justify-between"
                onClick={() => navigateTo('/pages/monitor/review/index')}>
                <View className="flex flex-row items-center">
                  <View className="i-mdi-check-circle text-3xl text-primary mr-3" />
                  <Text className="text-base font-medium text-foreground">集体活动审核</Text>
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

export default Monitor
