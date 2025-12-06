import {ScrollView, Text, View} from '@tarojs/components'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'

const ImportStudents: React.FC = () => {
  useAuth({guard: true})

  return (
    <View style={{background: 'linear-gradient(to bottom, #e8f5e9, #f1f8e9)', minHeight: '100vh'}}>
      <ScrollView scrollY className="box-border" style={{background: 'transparent', height: '100vh'}}>
        <View className="p-4">
          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <Text className="text-xl font-bold text-foreground mb-4">导入学生名单</Text>
            <View className="bg-muted rounded-lg p-4">
              <Text className="text-sm text-muted-foreground leading-relaxed">
                此功能用于批量导入班级学生信息。请准备Excel文件，包含学号、姓名等信息。
              </Text>
            </View>
            <View className="mt-4 bg-primary/10 rounded-lg p-4 text-center">
              <Text className="text-primary font-medium">功能开发中...</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

export default ImportStudents
