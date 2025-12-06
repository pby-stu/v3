const pages = [
  'pages/login/index',
  'pages/home/index',
  'pages/quality/index',
  'pages/moral/index',
  'pages/profile/index',
  'pages/quality/collective/index',
  'pages/quality/social/index',
  'pages/quality/honor/index',
  'pages/moral/self-eval/index',
  'pages/moral/peer-eval/index',
  'pages/grade/index',
  'pages/score/index',
  'pages/admin/index',
  'pages/admin/awards/index',
  'pages/admin/review/index',
  'pages/admin/students/index',
  'pages/monitor/index',
  'pages/monitor/review/index',
  'pages/monitor/import/index'
]

export default defineAppConfig({
  pages,
  tabBar: {
    color: '#666666',
    selectedColor: '#2d8659',
    backgroundColor: '#ffffff',
    borderStyle: 'white',
    list: [
      {
        pagePath: 'pages/home/index',
        text: '首页',
        iconPath: './assets/images/unselected/home.png',
        selectedIconPath: './assets/images/selected/home.png'
      },
      {
        pagePath: 'pages/quality/index',
        text: '素质拓展',
        iconPath: './assets/images/unselected/quality.png',
        selectedIconPath: './assets/images/selected/quality.png'
      },
      {
        pagePath: 'pages/moral/index',
        text: '德育评价',
        iconPath: './assets/images/unselected/moral.png',
        selectedIconPath: './assets/images/selected/moral.png'
      },
      {
        pagePath: 'pages/profile/index',
        text: '我的',
        iconPath: './assets/images/unselected/profile.png',
        selectedIconPath: './assets/images/selected/profile.png'
      }
    ]
  },
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#2d8659',
    navigationBarTitleText: '综合测评助手',
    navigationBarTextStyle: 'white'
  }
})
