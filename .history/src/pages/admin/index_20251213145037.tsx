import {ScrollView, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import NavigationBar from '@/components/NavigationBar'

const Admin: React.FC = () => {
  useAuth({guard: true})

  const navigateTo = (url: string) => {
    Taro.navigateTo({url})
  }

  return (
    <View style={{background: 'linear-gradient(to bottom, #e8f5e9, #f1f8e9)', minHeight: '100vh'}}>
      <NavigationBar title="管理中心" />
      <ScrollView scrollY className="box-border" style={{background: 'transparent', height: 'calc(100vh - 48px)'}}>
        <View className="p-4">
          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <Text className="text-xl font-bold text-foreground mb-4">管理中心</Text>
            <View className="space-y-3">
              <View
                className="bg-primary/10 rounded-xl p-4 flex flex-row items-center justify-between"
                onClick={() => navigateTo('/pages/admin/awards/index')}>
                <View className="flex flex-row items-center">
                  <View className="i-mdi-trophy text-3xl text-primary mr-3" />
                  <Text className="text-base font-medium text-foreground">奖项名录管理</Text>
                </View>
                <View className="i-mdi-chevron-right text-2xl text-muted-foreground" />
              </View>

              <View
                className="bg-primary/10 rounded-xl p-4 flex flex-row items-center justify-between"
                onClick={() => navigateTo('/pages/admin/review/index')}>
                <View className="flex flex-row items-center">
                  <View className="i-mdi-check-circle text-3xl text-primary mr-3" />
                  <Text className="text-base font-medium text-foreground">荣誉获奖审核</Text>
                </View>
                <View className="i-mdi-chevron-right text-2xl text-muted-foreground" />
              </View>

              <View
                className="bg-primary/10 rounded-xl p-4 flex flex-row items-center justify-between"
                onClick={() => navigateTo('/pages/admin/students/index')}>
                <View className="flex flex-row items-center">
                  <View className="i-mdi-account-group text-3xl text-primary mr-3" />
                  <Text className="text-base font-medium text-foreground">学生管理</Text>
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

export default Admin
