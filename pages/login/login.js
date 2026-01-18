const api = require('../../utils/api')

Page({
  data: {
    showProfileModal: false,
    nickname: '',
    avatarUrl: ''
  },
  onLoad() {
    const token = wx.getStorageSync('token')
    if (token) {
      wx.reLaunch({ url: '/pages/index/index' })
    }
  },
  onShow() {
    const token = wx.getStorageSync('token')
    if (token) {
      wx.reLaunch({ url: '/pages/index/index' })
    }
  },
  openProfileModal() {
    this.setData({ showProfileModal: true })
  },
  closeProfileModal() {
    this.setData({ showProfileModal: false })
  },
  noop() {},
  onChooseAvatar(e) {
    const avatarUrl = e.detail && e.detail.avatarUrl ? e.detail.avatarUrl : ''
    this.setData({ avatarUrl })
  },
  onNicknameInput(e) {
    const nickname = e.detail && e.detail.value ? e.detail.value.trim() : ''
    this.setData({ nickname })
  },
  confirmProfile() {
    const { nickname, avatarUrl } = this.data
    if (!nickname || !avatarUrl) {
      wx.showToast({
        title: '请先选择头像并填写昵称',
        icon: 'none'
      })
      return
    }
    this.setData({ showProfileModal: false })
    this.doLogin(nickname, avatarUrl)
  },
  handleLogin() {
    this.openProfileModal()
  },
  doLogin(nickname, avatarUrl) {
    if (!nickname || !avatarUrl) {
      wx.showToast({
        title: '请先授权获取头像和昵称',
        icon: 'none'
      })
      return
    }
    wx.login({
      success: (res) => {
        if (!res.code) {
          wx.showToast({ title: '登录失败', icon: 'none' })
          return
        }
        api.wxLogin(res.code, nickname, avatarUrl).then((data) => {
          wx.setStorageSync('token', data.token)
          wx.setStorageSync('userInfo', data.user)
          const app = getApp()
          app.globalData.userInfo = data.user
          wx.reLaunch({ url: "/pages/index/index" })
        }).catch(() => {})
      },
      fail: () => {
        wx.showToast({ title: '登录失败', icon: 'none' })
      }
    })
  },
  onShareAppMessage() {
    return {
      title: "津企避雷",
      path: "/pages/index/index",
      imageUrl: "/pages/assets/logo.png"
    }
  },
  onShareTimeline() {
    return {
      title: "津企避雷",
      query: "",
      imageUrl: "/pages/assets/logo.png"
    }
  }
})
