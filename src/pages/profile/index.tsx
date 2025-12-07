import {Button, Picker, ScrollView, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import {useCallback, useEffect, useState} from 'react'
import {getAllClasses, getCurrentUser, updateProfile} from '@/db/api'
import type {Class, Profile, UserRole} from '@/db/types'

const ProfilePage: React.FC = () => {
  const {user, logout} = useAuth({guard: true})
  const [profile, setProfile] = useState<Profile | null>(null)
  const [classes, setClasses] = useState<Class[]>([])
  const [editing, setEditing] = useState(false)
  const [showRoleSwitch, setShowRoleSwitch] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    studentId: '',
    classId: ''
  })

  const loadData = useCallback(async () => {
    if (!user) return

    try {
      const userProfile = await getCurrentUser()
      setProfile(userProfile)

      if (userProfile) {
        setFormData({
          name: userProfile.name || '',
          studentId: userProfile.student_id || '',
          classId: userProfile.class_id || ''
        })
      }

      const allClasses = await getAllClasses()
      setClasses(allClasses)
    } catch (error) {
      console.error('加载数据失败:', error)
    }
  }, [user])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleSave = async () => {
    if (!profile) return

    try {
      await updateProfile(profile.id, {
        name: formData.name,
        student_id: formData.studentId,
        class_id: formData.classId || null
      } as Partial<Profile>)

      Taro.showToast({title: '保存成功', icon: 'success'})
      setEditing(false)
      loadData()
    } catch (error) {
      console.error('保存失败:', error)
      Taro.showToast({title: '保存失败', icon: 'none'})
    }
  }

  const handleRoleSwitch = async (newRole: UserRole) => {
    if (!profile) return

    try {
      await updateProfile(profile.id, {role: newRole} as Partial<Profile>)

      Taro.showToast({title: '身份切换成功', icon: 'success'})
      setShowRoleSwitch(false)
      loadData()

      // 刷新页面
      setTimeout(() => {
        Taro.reLaunch({url: '/pages/home/index'})
      }, 1500)
    } catch (error) {
      console.error('切换身份失败:', error)
      Taro.showToast({title: '切换身份失败', icon: 'none'})
    }
  }

  const handleLogout = () => {
    Taro.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          logout()
        }
      }
    })
  }

  const navigateTo = (url: string) => {
    Taro.navigateTo({url})
  }

  const classIndex = classes.findIndex((c) => c.id === formData.classId)

  const getRoleName = (role: UserRole) => {
    switch (role) {
      case 'counselor':
        return '辅导员'
      case 'monitor':
        return '班长'
      case 'student':
        return '学生'
      default:
        return '未知'
    }
  }

  return (
    <View style={{background: 'linear-gradient(to bottom, #e8f5e9, #f1f8e9)', minHeight: '100vh'}}>
      <ScrollView scrollY className="box-border" style={{background: 'transparent', height: '100vh'}}>
        <View className="p-4">
          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <View className="flex flex-row items-center justify-between mb-4">
              <Text className="text-xl font-bold text-foreground">个人信息</Text>
              {!editing && (
                <Button
                  className="bg-primary text-primary-foreground px-4 py-1 rounded break-keep text-sm"
                  size="mini"
                  onClick={() => setEditing(true)}>
                  编辑
                </Button>
              )}
            </View>

            {editing ? (
              <View>
                <View className="mb-4">
                  <Text className="text-sm font-medium text-foreground mb-2">姓名</Text>
                  <View style={{overflow: 'hidden'}}>
                    <input
                      className="w-full bg-input text-foreground px-3 py-2 rounded border border-border"
                      placeholder="请输入姓名"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                    />
                  </View>
                </View>

                <View className="mb-4">
                  <Text className="text-sm font-medium text-foreground mb-2">学号</Text>
                  <View style={{overflow: 'hidden'}}>
                    <input
                      className="w-full bg-input text-foreground px-3 py-2 rounded border border-border"
                      placeholder="请输入学号"
                      value={formData.studentId}
                      onChange={(e) => setFormData({...formData, studentId: e.target.value})}
                    />
                  </View>
                </View>

                <View className="mb-4">
                  <Text className="text-sm font-medium text-foreground mb-2">班级</Text>
                  <Picker
                    mode="selector"
                    range={classes.map((c) => c.name)}
                    value={classIndex >= 0 ? classIndex : 0}
                    onChange={(e) => {
                      const selectedClass = classes[Number(e.detail.value)]
                      setFormData({...formData, classId: selectedClass.id})
                    }}>
                    <View className="bg-input px-3 py-2 rounded border border-border">
                      <Text className="text-foreground">
                        {classIndex >= 0 ? classes[classIndex].name : '请选择班级'}
                      </Text>
                    </View>
                  </Picker>
                </View>

                <View className="flex flex-row gap-3">
                  <Button
                    className="flex-1 bg-muted text-foreground py-3 rounded break-keep text-base"
                    size="default"
                    onClick={() => setEditing(false)}>
                    取消
                  </Button>
                  <Button
                    className="flex-1 bg-primary text-primary-foreground py-3 rounded break-keep text-base"
                    size="default"
                    onClick={handleSave}>
                    保存
                  </Button>
                </View>
              </View>
            ) : (
              <View>
                <View className="mb-3">
                  <Text className="text-sm text-muted-foreground mb-1">姓名</Text>
                  <Text className="text-base text-foreground">{profile?.name || '未设置'}</Text>
                </View>
                <View className="mb-3">
                  <Text className="text-sm text-muted-foreground mb-1">学号</Text>
                  <Text className="text-base text-foreground">{profile?.student_id || '未设置'}</Text>
                </View>
                <View className="mb-3">
                  <View className="flex flex-row items-center justify-between">
                    <Text className="text-sm text-muted-foreground mb-1">当前身份</Text>
                    <Button
                      className="bg-primary text-primary-foreground px-3 py-1 rounded break-keep text-xs"
                      size="mini"
                      onClick={() => setShowRoleSwitch(true)}>
                      切换身份
                    </Button>
                  </View>
                  <Text className="text-base text-foreground font-bold">{getRoleName(profile?.role || 'student')}</Text>
                </View>
                <View className="mb-3">
                  <Text className="text-sm text-muted-foreground mb-1">班级</Text>
                  <Text className="text-base text-foreground">
                    {classes.find((c) => c.id === profile?.class_id)?.name || '未设置'}
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* 身份切换弹窗 */}
          {showRoleSwitch && (
            <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
              <Text className="text-xl font-bold text-foreground mb-4">选择身份</Text>
              <View className="space-y-3">
                <View
                  className={`rounded-xl p-4 border-2 ${profile?.role === 'student' ? 'border-primary bg-primary/10' : 'border-border bg-muted'}`}
                  onClick={() => handleRoleSwitch('student')}>
                  <View className="flex flex-row items-center justify-between">
                    <View className="flex flex-row items-center">
                      <View className="i-mdi-account text-3xl text-primary mr-3" />
                      <View>
                        <Text className="text-base font-bold text-foreground">学生</Text>
                        <Text className="text-xs text-muted-foreground">查看个人综测成绩</Text>
                      </View>
                    </View>
                    {profile?.role === 'student' && <View className="i-mdi-check-circle text-2xl text-primary" />}
                  </View>
                </View>

                <View
                  className={`rounded-xl p-4 border-2 ${profile?.role === 'monitor' ? 'border-primary bg-primary/10' : 'border-border bg-muted'}`}
                  onClick={() => handleRoleSwitch('monitor')}>
                  <View className="flex flex-row items-center justify-between">
                    <View className="flex flex-row items-center">
                      <View className="i-mdi-account-group text-3xl text-primary mr-3" />
                      <View>
                        <Text className="text-base font-bold text-foreground">班长</Text>
                        <Text className="text-xs text-muted-foreground">管理班级和审核活动</Text>
                      </View>
                    </View>
                    {profile?.role === 'monitor' && <View className="i-mdi-check-circle text-2xl text-primary" />}
                  </View>
                </View>

                <View
                  className={`rounded-xl p-4 border-2 ${profile?.role === 'counselor' ? 'border-primary bg-primary/10' : 'border-border bg-muted'}`}
                  onClick={() => handleRoleSwitch('counselor')}>
                  <View className="flex flex-row items-center justify-between">
                    <View className="flex flex-row items-center">
                      <View className="i-mdi-shield-account text-3xl text-primary mr-3" />
                      <View>
                        <Text className="text-base font-bold text-foreground">辅导员</Text>
                        <Text className="text-xs text-muted-foreground">管理学生和审核奖项</Text>
                      </View>
                    </View>
                    {profile?.role === 'counselor' && <View className="i-mdi-check-circle text-2xl text-primary" />}
                  </View>
                </View>
              </View>

              <Button
                className="w-full bg-muted text-foreground py-3 rounded break-keep text-base mt-4"
                size="default"
                onClick={() => setShowRoleSwitch(false)}>
                取消
              </Button>
            </View>
          )}

          {profile?.role !== 'counselor' && (
            <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
              <Text className="text-lg font-bold text-foreground mb-4">功能入口</Text>
              <View className="space-y-3">
                <View
                  className="bg-primary/10 rounded-xl p-4 flex flex-row items-center justify-between"
                  onClick={() => navigateTo('/pages/grade/index')}>
                  <View className="flex flex-row items-center">
                    <View className="i-mdi-school text-3xl text-primary mr-3" />
                    <Text className="text-base font-medium text-foreground">成绩查询</Text>
                  </View>
                  <View className="i-mdi-chevron-right text-2xl text-muted-foreground" />
                </View>

                <View
                  className="bg-primary/10 rounded-xl p-4 flex flex-row items-center justify-between"
                  onClick={() => navigateTo('/pages/score/index')}>
                  <View className="flex flex-row items-center">
                    <View className="i-mdi-chart-line text-3xl text-primary mr-3" />
                    <Text className="text-base font-medium text-foreground">综测详情</Text>
                  </View>
                  <View className="i-mdi-chevron-right text-2xl text-muted-foreground" />
                </View>
              </View>
            </View>
          )}

          {profile?.role === 'counselor' && (
            <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
              <Text className="text-lg font-bold text-foreground mb-4">管理功能</Text>
              <View className="space-y-3">
                <View
                  className="bg-primary/10 rounded-xl p-4 flex flex-row items-center justify-between"
                  onClick={() => navigateTo('/pages/admin/index')}>
                  <View className="flex flex-row items-center">
                    <View className="i-mdi-cog text-3xl text-primary mr-3" />
                    <Text className="text-base font-medium text-foreground">管理中心</Text>
                  </View>
                  <View className="i-mdi-chevron-right text-2xl text-muted-foreground" />
                </View>
              </View>
            </View>
          )}

          {profile?.role === 'monitor' && (
            <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
              <Text className="text-lg font-bold text-foreground mb-4">班级管理</Text>
              <View className="space-y-3">
                <View
                  className="bg-primary/10 rounded-xl p-4 flex flex-row items-center justify-between"
                  onClick={() => navigateTo('/pages/monitor/index')}>
                  <View className="flex flex-row items-center">
                    <View className="i-mdi-account-group text-3xl text-primary mr-3" />
                    <Text className="text-base font-medium text-foreground">班级管理</Text>
                  </View>
                  <View className="i-mdi-chevron-right text-2xl text-muted-foreground" />
                </View>
              </View>
            </View>
          )}

          <View className="bg-card rounded-2xl p-4 mb-4">
            <Button
              className="w-full bg-destructive text-destructive-foreground py-3 rounded break-keep text-base"
              size="default"
              onClick={handleLogout}>
              退出登录
            </Button>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

export default ProfilePage
