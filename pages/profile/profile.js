const api = require('../../utils/api')

Page({
  data: {
    userInfo: {
      nickname: '津企打工人',
      avatarUrl: ''
    },
    showNicknameEditor: false,
    nicknameDraft: '',
    stats: [
      { id: 1, label: "我的发布", value: 0 },
      { id: 2, label: "我的点赞", value: 0 },
      { id: 3, label: "我的评论", value: 0 }
    ],
    menus: [
      { id: 1, name: "我的发布记录", icon: "article" },
      { id: 2, name: "社区公约", icon: "book-open" },
      { id: 3, name: "隐私政策", icon: "lock-on" },
      { id: 4, name: "意见反馈", icon: "chat-bubble" }
    ]
  },
  handleGoHome() {
    wx.reLaunch({ url: "/pages/index/index" })
  },
  handleGoPublish() {
    wx.navigateTo({ url: "/pages/publish/publish" })
  },
  handleMenuTap(e) {
    const { id } = e.currentTarget.dataset
    if (id === 1) {
      wx.navigateTo({ url: "/pages/my-posts/my-posts" })
      return
    }
  },
  handleLogout() {
    wx.removeStorageSync('token')
    wx.removeStorageSync('userInfo')
    wx.reLaunch({ url: "/pages/login/login" })
  },
  noop() {},
  handleEditNickname() {
    const nickname = this.data.userInfo.nickname || ''
    this.setData({ showNicknameEditor: true, nicknameDraft: nickname })
  },
  closeNicknameEditor() {
    this.setData({ showNicknameEditor: false })
  },
  handleNicknameInput(e) {
    const value = e.detail.value || ''
    this.setData({ nicknameDraft: value.slice(0, 20) })
  },
  handleSaveNickname() {
    const nickname = (this.data.nicknameDraft || '').trim()
    if (!nickname) {
      wx.showToast({ title: '昵称不能为空', icon: 'none' })
      return
    }
    api.updateProfile({ nickname }).then((user) => {
      const nextUserInfo = { ...this.data.userInfo, nickname: user.nickname }
      this.setData({
        userInfo: nextUserInfo,
        showNicknameEditor: false
      })
      wx.setStorageSync('userInfo', nextUserInfo)
      wx.showToast({ title: '修改成功', icon: 'success' })
    }).catch(() => {})
  },
  handleChangeAvatar() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const file = res.tempFiles && res.tempFiles[0]
        const path = res.tempFilePaths && res.tempFilePaths[0]
        if (!file || !path) {
          return
        }
        const maxSize = 2 * 1024 * 1024
        if (file.size && file.size > maxSize) {
          wx.showToast({ title: '头像大小不能超过2MB', icon: 'none' })
          return
        }
        const ext = path.split('.').pop().toLowerCase()
        if (!['jpg', 'jpeg', 'png'].includes(ext)) {
          wx.showToast({ title: '仅支持JPG/PNG格式', icon: 'none' })
          return
        }
        api.uploadEvidence(path).then((result) => {
          return api.updateProfile({ avatarUrl: result.url })
        }).then((user) => {
          const nextUserInfo = { ...this.data.userInfo, avatarUrl: user.avatarUrl }
          this.setData({ userInfo: nextUserInfo })
          wx.setStorageSync('userInfo', nextUserInfo)
          wx.showToast({ title: '头像已更新', icon: 'success' })
        }).catch(() => {})
      }
    })
  },
  onShow() {
    if (wx.hideHomeButton) {
      wx.hideHomeButton()
    }
    this.loadUserInfo()
    this.loadStats()
  },
  loadUserInfo() {
    api.getCurrentUser().then((user) => {
      this.setData({ userInfo: user })
    }).catch(() => {
      const cached = wx.getStorageSync('userInfo')
      if (cached) {
        this.setData({ userInfo: cached })
      }
    })
  },
  loadStats() {
    api.getUserStats().then((stats) => {
      this.setData({
        stats: [
          { id: 1, label: "我的发布", value: stats.postCount || 0 },
          { id: 2, label: "我的点赞", value: stats.likeCount || 0 },
          { id: 3, label: "我的评论", value: stats.commentCount || 0 }
        ]
      })
    }).catch(() => {})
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
