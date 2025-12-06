import {Button, Picker, ScrollView, Text, View} from '@tarojs/components'
import Taro, {useDidShow} from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import {useCallback, useState} from 'react'
import {getAllProfiles, updateProfile} from '@/db/api'
import type {Profile, UserRole} from '@/db/types'

const StudentsPage: React.FC = () => {
  const {user} = useAuth({guard: true})
  const [students, setStudents] = useState<Profile[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [selectedRole, setSelectedRole] = useState<UserRole>('student')

  const roles = ['学生', '班长', '辅导员']
  const roleValues: UserRole[] = ['student', 'monitor', 'counselor']

  const loadData = useCallback(async () => {
    try {
      const data = await getAllProfiles()
      setStudents(data)
    } catch (error) {
      console.error('加载数据失败:', error)
    }
  }, [])

  useDidShow(() => {
    loadData()
  })

  const handleEditRole = (student: Profile) => {
    setEditingId(student.id)
    setSelectedRole(student.role)
  }

  const handleSaveRole = async (studentId: string) => {
    try {
      await updateProfile(studentId, {role: selectedRole} as Partial<Profile>)
      Taro.showToast({title: '保存成功', icon: 'success'})
      setEditingId(null)
      loadData()
    } catch (error) {
      console.error('保存失败:', error)
      Taro.showToast({title: '保存失败', icon: 'none'})
    }
  }

  const getRoleText = (role: UserRole) => {
    switch (role) {
      case 'student':
        return '学生'
      case 'monitor':
        return '班长'
      case 'counselor':
        return '辅导员'
      default:
        return role
    }
  }

  return (
    <View style={{background: 'linear-gradient(to bottom, #e8f5e9, #f1f8e9)', minHeight: '100vh'}}>
      <ScrollView scrollY className="box-border" style={{background: 'transparent', height: '100vh'}}>
        <View className="p-4">
          {students.length === 0 ? (
            <View className="bg-card rounded-2xl p-8 text-center">
              <Text className="text-muted-foreground">暂无学生</Text>
            </View>
          ) : (
            students.map((student) => (
              <View key={student.id} className="bg-card rounded-2xl p-4 mb-3 shadow">
                <View className="flex flex-row items-center justify-between mb-2">
                  <Text className="text-base font-bold text-foreground">{student.name || '未设置姓名'}</Text>
                  {editingId !== student.id && (
                    <Button
                      className="bg-primary text-primary-foreground px-3 py-1 rounded break-keep text-xs"
                      size="mini"
                      onClick={() => handleEditRole(student)}>
                      修改角色
                    </Button>
                  )}
                </View>
                <View className="mb-1">
                  <Text className="text-sm text-muted-foreground">学号：{student.student_id || '未设置'}</Text>
                </View>
                {editingId === student.id ? (
                  <View className="mt-3">
                    <Picker
                      mode="selector"
                      range={roles}
                      value={roleValues.indexOf(selectedRole)}
                      onChange={(e) => setSelectedRole(roleValues[Number(e.detail.value)])}>
                      <View className="bg-input px-3 py-2 rounded border border-border mb-3">
                        <Text className="text-foreground">{getRoleText(selectedRole)}</Text>
                      </View>
                    </Picker>
                    <View className="flex flex-row gap-3">
                      <Button
                        className="flex-1 bg-muted text-foreground py-2 rounded break-keep text-sm"
                        size="default"
                        onClick={() => setEditingId(null)}>
                        取消
                      </Button>
                      <Button
                        className="flex-1 bg-primary text-primary-foreground py-2 rounded break-keep text-sm"
                        size="default"
                        onClick={() => handleSaveRole(student.id)}>
                        保存
                      </Button>
                    </View>
                  </View>
                ) : (
                  <View>
                    <Text className="text-sm text-muted-foreground">角色：{getRoleText(student.role)}</Text>
                  </View>
                )}
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  )
}

export default StudentsPage
