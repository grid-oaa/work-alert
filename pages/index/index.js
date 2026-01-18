const api = require('../../utils/api')
const { formatRelativeTime } = require('../../utils/util')

Page({
  data: {
    posts: [],
    keyword: '',
    page: 1,
    size: 10,
    loading: false,
    hasMore: true,
    refreshing: false
  },
  handleGoDetail(e) {
    const { id } = e.currentTarget.dataset
    if (!id) {
      return
    }
    wx.navigateTo({ url: `/pages/detail/detail?id=${id}` })
  },
  handleGoPublish() {
    wx.navigateTo({ url: "/pages/publish/publish" })
  },
  handleGoProfile() {
    wx.reLaunch({ url: "/pages/profile/profile" })
  },
  handleKeywordInput(e) {
    this.setData({ keyword: e.detail.value })
  },
  handleSearchConfirm() {
    this.setData({ page: 1, hasMore: true })
    this.loadPosts(true)
  },
  loadPosts(reset = false) {
    const { keyword, page, size, loading } = this.data
    if (loading) {
      return
    }
    this.setData({ loading: true })
    return api.getPosts(keyword, page, size).then((result) => {
      const incoming = (result.items || []).map((item, index) => this.mapPost(item, index))
      const posts = reset ? incoming : this.data.posts.concat(incoming)
      const total = typeof result.total === 'number' ? result.total : posts.length
      const hasMore = posts.length < total
      this.setData({ posts, hasMore })
    }).catch(() => {})
      .finally(() => {
        this.setData({ loading: false })
      })
  },
  handleLoadMore() {
    const { hasMore, loading } = this.data
    if (!hasMore || loading) {
      return
    }
    this.setData({ page: this.data.page + 1 })
    this.loadPosts()
  },
  handleRefresh() {
    if (this.data.refreshing) {
      return
    }
    this.setData({ refreshing: true, page: 1, hasMore: true })
    const task = this.loadPosts(true)
    Promise.resolve(task).finally(() => {
      this.setData({ refreshing: false })
    })
  },
  onPullDownRefresh() {
    this.setData({ page: 1, hasMore: true })
    wx.showNavigationBarLoading()
    const task = this.loadPosts(true)
    Promise.resolve(task).finally(() => {
      wx.stopPullDownRefresh()
      wx.hideNavigationBarLoading()
    })
  },
  mapPost(item, index) {
    const imageSlots = this.buildImageSlots(item)
    return {
      id: item.id,
      tag: item.companyName,
      time: formatRelativeTime(item.createdAt),
      title: item.title,
      desc: item.content,
      images: imageSlots,
      likes: item.likeCount,
      comments: item.commentCount,
      shares: item.shareCount
    }
  },
  buildImageSlots(item) {
    if (!item.evidenceUrls || !item.evidenceUrls.length) {
      return []
    }
    return item.evidenceUrls.slice(0, 2).map((url) => ({ url }))
  },
  onShow() {
    const token = wx.getStorageSync('token')
    if (!token) {
      wx.reLaunch({ url: '/pages/login/login' })
      return
    }
    if (wx.hideHomeButton) {
      wx.hideHomeButton()
    }
    this.setData({ page: 1, hasMore: true })
    this.loadPosts(true)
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
