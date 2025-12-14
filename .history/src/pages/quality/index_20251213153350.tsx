import { Button, ScrollView, Text, View } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useAuth } from 'miaoda-auth-taro'
import type React from 'react'
import { useCallback, useState } from 'react'
import { getCollectiveActivities, getCurrentUser, getHonorAwards, getSocialWork } from '@/db/api'
import type { Profile } from '@/db/types'
import type { SortOption } from '@/types/report'
import { collectFullReportData } from '@/utils/reportData'

const Quality: React.FC = () => {
  const { user } = useAuth({ guard: true })
  const [_profile, setProfile] = useState<Profile | null>(null)
  const [stats, setStats] = useState({
    collectiveCount: 0,
    socialCount: 0,
    honorCount: 0,
    collectiveScore: 0,
    socialScore: 0,
    honorScore: 0,
    collectiveSelfScore: 0,
    socialSelfScore: 0,
    honorSelfScore: 0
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

        // 计算自评分数（所有记录的分数总和）
        const collectiveSelfScore = activities.reduce((sum, a) => sum + a.score, 0)
        const socialSelfScore = socialWorks.reduce((sum, s) => sum + s.score, 0)
        const honorSelfScore = honors.reduce((sum, h) => sum + h.score, 0)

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
          ),
          collectiveSelfScore: Math.min(collectiveSelfScore, 5),
          socialSelfScore: Math.min(socialSelfScore, 2),
          honorSelfScore: Math.min(honorSelfScore, 8)
        })
      }
    } catch (error) {
      console.error('加载数据失败:', error)
      Taro.showToast({
        title: '加载数据失败',
        icon: 'none'
      })
    }
  }, [user])

  useDidShow(() => {
    loadData()
  })

  const navigateTo = (url: string) => {
    Taro.navigateTo({ url })
  }

  // 导出报告（已区分小程序 / H5）
  const handleExport = async (sortBy: SortOption) => {
    if (!user) return

    try {
      ;(Taro as any).showLoading?.({ title: '正在生成报告...' })

      // 收集数据
      const reportData = await collectFullReportData(user.id, sortBy)

      // 调用 Edge Function 生成文档
      const supabaseUrl = process.env.TARO_APP_SUPABASE_URL
      const response = await fetch(`${supabaseUrl}/functions/v1/export-quality-labor-report`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(reportData)
      })

      if (!response.ok) {
        throw new Error('生成报告失败')
      }

      // 获取文档数据
      const blob = await response.blob()
      const fileName = `综合测评报告_${reportData.studentName}_${Date.now()}.docx`

      if (process.env.TARO_ENV === 'weapp') {
        // ✅ 小程序环境：使用文件系统 API 保存并打开
        const reader = new FileReader()
        reader.onload = () => {
          const base64 = (reader.result as string).split(',')[1]
          const fs = Taro.getFileSystemManager()
          const filePath = `${Taro.env.USER_DATA_PATH}/${fileName}`

          fs.writeFile({
            filePath,
            data: base64,
            encoding: 'base64',
            success: () => {
              ;(Taro as any).hideLoading?.()
              Taro.showModal({
                title: '报告生成成功',
                content: '是否立即打开查看？',
                success: (res) => {
                  if (res.confirm) {
                    Taro.openDocument({
                      filePath,
                      fileType: 'docx',
                      success: () => {
                        console.log('打开文档成功')
                      },
                      fail: (err) => {
                        console.error('打开文档失败:', err)
                        Taro.showToast({
                          title: '打开文档失败',
                          icon: 'none'
                        })
                      }
                    })
                  }
                }
              })
            },
            fail: (err) => {
              console.error('保存文件失败:', err)
              ;(Taro as any).hideLoading?.()
              Taro.showToast({
                title: '保存文件失败',
                icon: 'none'
              })
            }
          })
        }

        reader.readAsDataURL(blob)
      } else {
        // ✅ H5 等环境：通过浏览器下载
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = fileName
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        window.URL.revokeObjectURL(url)

        ;(Taro as any).hideLoading?.()
        ;(Taro as any).showToast?.({
          title: '报告已下载',
          icon: 'success',
          duration: 1500
        })
      }
    } catch (error) {
      console.error('导出报告失败:', error)
      ;(Taro as any).hideLoading?.()
      Taro.showToast({
        title: '导出报告失败',
        icon: 'none'
      })
    }
  }

  // 显示导出选项（兼容小程序 + H5）
  const showExportOptions = () => {
    const showSheet = (Taro as any).showActionSheet

    // ✅ 小程序等支持 Taro.showActionSheet 的环境
    if (typeof showSheet === 'function') {
      showSheet({
        itemList: ['按时间顺序导出', '按类别顺序导出'],
        success: (res) => {
          const sortBy: SortOption = res.tapIndex === 0 ? 'time' : 'category'
          handleExport(sortBy)
        }
      })
      return
    }

    // ✅ H5：用浏览器 confirm 代替
    const byTime = window.confirm(
      '点击“确定”按时间顺序导出，点击“取消”按类别顺序导出'
    )
    const sortBy: SortOption = byTime ? 'time' : 'category'
    handleExport(sortBy)
  }

  const totalScore = stats.collectiveScore + stats.socialScore + stats.honorScore

  return (
    <View style={{ background: 'linear-gradient(to bottom, #e8f5e9, #f1f8e9)', minHeight: '100vh' }}>
      <ScrollView
        scrollY
        className="box-border"
        style={{ background: 'transparent', height: '100vh' }}
      >
        <View className="p-4">
          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <Text className="text-xl font-bold text-foreground mb-4">素质拓展测评</Text>

            {/* 自评总分 */}
            <View className="bg-blue-50 rounded-xl p-4 mb-3">
              <Text className="text-center text-3xl font-bold text-blue-600 mb-1">
                {(
                  stats.collectiveSelfScore +
                  stats.socialSelfScore +
                  stats.honorSelfScore
                ).toFixed(2)}
              </Text>
              <Text className="text-center text-sm text-muted-foreground">
                素质拓展自评总分（满分15分）
              </Text>
            </View>

            {/* 最终总分 */}
            <View className="bg-green-50 rounded-xl p-4 mb-3">
              <Text className="text-center text-3xl font-bold text-green-600 mb-1">
                {totalScore.toFixed(2)}
              </Text>
              <Text className="text-center text-sm text-muted-foreground">
                素质拓展最终总分（满分15分）
              </Text>
            </View>

            {/* 各项分数 */}
            <View className="grid grid-cols-3 gap-3 mt-2">
              <View className="bg-primary/10 rounded-xl p-2 text-center">
                <Text className="text-sm font-medium text-foreground mb-1">集体活动</Text>
                <Text className="text-lg font-bold text-foreground">
                  {stats.collectiveScore.toFixed(2)}
                </Text>
                <Text className="text-xs text-muted-foreground">满分5分</Text>
              </View>
              <View className="bg-primary/10 rounded-xl p-2 text-center">
                <Text className="text-sm font-medium text-foreground mb-1">社会工作</Text>
                <Text className="text-lg font-bold text-foreground">
                  {stats.socialScore.toFixed(2)}
                </Text>
                <Text className="text-xs text-muted-foreground">满分2分</Text>
              </View>
              <View className="bg-primary/10 rounded-xl p-2 text-center">
                <Text className="text-sm font-medium text-foreground mb-1">荣誉获奖</Text>
                <Text className="text-lg font-bold text-foreground">
                  {stats.honorScore.toFixed(2)}
                </Text>
                <Text className="text-xs text-muted-foreground">满分8分</Text>
              </View>
            </View>

            {/* 说明文字 */}
            <View className="mt-4 bg-primary/5 rounded-lg p-3">
              <Text className="text-xs text-muted-foreground text-center">
                素质拓展测评成绩 = 集体活动分（满分5分）+ 社会工作分（满分2分）+ 荣誉获奖分（满分8分）
              </Text>
            </View>
          </View>

          <View className="bg-card rounded-2xl p-6 mb-4 shadow-lg">
            <Text className="text-lg font-bold text-foreground mb-4">功能入口</Text>
            <View className="space-y-3">
              <View
                className="bg-primary/10 rounded-xl p-4 flex flex-row items-center justify-between"
                onClick={() => navigateTo('/pages/quality/collective/index')}
              >
                <View className="flex flex-row items-center flex-1">
                  <View className="i-mdi-account-group text-3xl text-primary mr-3" />
                  <View className="flex-1">
                    <Text className="text-base font-medium text-foreground mb-1">
                      集体活动
                    </Text>
                    <Text className="text-xs text-muted-foreground">
                      已添加 {stats.collectiveCount} 条记录
                    </Text>
                    <View className="flex flex-row items-center mt-1">
                      <Text className="text-xs text-blue-600">
                        自评：{stats.collectiveSelfScore.toFixed(2)}分
                      </Text>
                      <Text className="text-xs text-muted-foreground mx-1">|</Text>
                      <Text className="text-xs text-primary">
                        最终：{stats.collectiveScore.toFixed(2)}分
                      </Text>
                    </View>
                  </View>
                  <View className="i-mdi-chevron-right text-xl text-muted-foreground" />
                </View>
              </View>

              <View
                className="bg-primary/10 rounded-xl p-4 flex flex-row items-center justify-between"
                onClick={() => navigateTo('/pages/quality/social/index')}
              >
                <View className="flex flex-row items-center flex-1">
                  <View className="i-mdi-briefcase-account text-3xl text-primary mr-3" />
                  <View className="flex-1">
                    <Text className="text-base font-medium text-foreground mb-1">
                      社会工作
                    </Text>
                    <Text className="text-xs text-muted-foreground">
                      已添加 {stats.socialCount} 条记录
                    </Text>
                    <View className="flex flex-row items-center mt-1">
                      <Text className="text-xs text-blue-600">
                        自评：{stats.socialSelfScore.toFixed(2)}分
                      </Text>
                      <Text className="text-xs text-muted-foreground mx-1">|</Text>
                      <Text className="text-xs text-primary">
                        最终：{stats.socialScore.toFixed(2)}分
                      </Text>
                    </View>
                  </View>
                  <View className="i-mdi-chevron-right text-xl text-muted-foreground" />
                </View>
              </View>

              <View
                className="bg-primary/10 rounded-xl p-4 flex flex-row items-center justify-between"
                onClick={() => navigateTo('/pages/quality/honor/index')}
              >
                <View className="flex flex-row items-center flex-1">
                  <View className="i-mdi-trophy-award text-3xl text-primary mr-3" />
                  <View className="flex-1">
                    <Text className="text-base font-medium text-foreground mb-1">
                      荣誉获奖
                    </Text>
                    <Text className="text-xs text-muted-foreground">
                      已添加 {stats.honorCount} 条记录
                    </Text>
                    <View className="flex flex-row items-center mt-1">
                      <Text className="text-xs text-blue-600">
                        自评：{stats.honorSelfScore.toFixed(2)}分
                      </Text>
                      <Text className="text-xs text-muted-foreground mx-1">|</Text>
                      <Text className="text-xs text-primary">
                        最终：{stats.honorScore.toFixed(2)}分
                      </Text>
                    </View>
                  </View>
                  <View className="i-mdi-chevron-right text-xl text-muted-foreground" />
                </View>
              </View>
            </View>
          </View>

          <View className="bg-card rounded-2xl p-4 mb-4">
            <Text className="text-sm text-muted-foreground leading-relaxed">
              素质拓展测评成绩 = 集体活动分（满分5分）+ 社会工作分（满分2分）+ 荣誉获奖分（满分8分）
            </Text>
          </View>

          {/* 导出报告按钮 */}
          <View className="bg-card rounded-2xl p-4 mb-4">
            <Text className="text-lg font-bold text-foreground mb-3">报告导出</Text>
            <Button
              className="w-full bg-primary text-white py-4 rounded break-keep text-base"
              size="default"
              onClick={showExportOptions}
            >
              <View className="flex flex-row items-center justify-center">
                <View className="i-mdi-file-export text-xl mr-2" />
                <Text className="text-white">导出素质拓展+劳育报告</Text>
              </View>
            </Button>
            <Text className="text-xs text-muted-foreground mt-2 text-center">
              支持按时间或类别排序，生成Word文档
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

export default Quality
