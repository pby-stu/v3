// 通用导航栏组件
import {Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import type React from 'react'

interface NavigationBarProps {
  title: string
  showHome?: boolean // 是否显示首页按钮
  showBack?: boolean // 是否显示返回按钮
}

const NavigationBar: React.FC<NavigationBarProps> = ({title, showHome = true, showBack = true}) => {
  const handleBack = () => {
    Taro.navigateBack()
  }

  const handleHome = () => {
    Taro.switchTab({url: '/pages/home/index'})
  }

  return (
    <View className="bg-primary px-4 py-3 flex flex-row items-center justify-between">
      <View className="flex flex-row items-center gap-2">
        {showBack && <View className="i-mdi-arrow-left text-2xl text-primary-foreground" onClick={handleBack} />}
        <Text className="text-lg font-bold text-primary-foreground">{title}</Text>
      </View>
      {showHome && <View className="i-mdi-home text-2xl text-primary-foreground" onClick={handleHome} />}
    </View>
  )
}

export default NavigationBar
