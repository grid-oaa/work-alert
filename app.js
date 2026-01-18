// app.js
App({
  onLaunch() {
    // 展示本地存储能力
    const logs = wx.getStorageSync('logs') || []
    logs.unshift(Date.now())
    wx.setStorageSync('logs', logs)

    // 登录
    wx.login({
      success: res => {
        // 发送 res.code 到后台换取 openId, sessionKey, unionId
      }
    })
  },
  onShow() {
    // 未登录时强制跳转登录页
    const token = wx.getStorageSync('token')
    const pages = wx.getCurrentPages()
    const current = pages.length ? pages[pages.length - 1].route : ''
    const whitelist = ['pages/login/login']
    if (!token && current && !whitelist.includes(current)) {
      wx.reLaunch({ url: '/pages/login/login' })
    }
    // 已登录时禁止停留在登录页
    if (token && current === 'pages/login/login') {
      wx.reLaunch({ url: '/pages/index/index' })
    }
  },
  globalData: {
    userInfo: null
  }
})
