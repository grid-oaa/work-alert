const api = require('../../utils/api')

Page({
  data: {
    anonymous: false,
    tags: [],
    selectedTagIds: [],
    companyName: '',
    title: '',
    content: '',
    evidenceList: [],
    uploading: false
  },
  onLoad() {
    this.loadTags()
  },
  handleBack() {
    wx.navigateBack({ delta: 1 })
  },
  handleAnonymousChange(e) {
    this.setData({ anonymous: e.detail.value })
  },
  handleCompanyInput(e) {
    const value = e.detail.value || ''
    this.setData({ companyName: value.slice(0, 20) })
  },
  handleTitleInput(e) {
    const value = e.detail.value || ''
    this.setData({ title: value.slice(0, 20) })
  },
  handleContentInput(e) {
    const value = e.detail.value || ''
    this.setData({ content: value.slice(0, 500) })
  },
  loadTags() {
    api.getTags().then((tags) => {
      const mapped = (tags || []).map(item => ({
        id: item.id,
        name: item.name,
        active: false
      }))
      this.setData({ tags: mapped })
    }).catch(() => {})
  },
  handleTagTap(e) {
    const { id } = e.currentTarget.dataset
    const selectedCount = this.data.tags.filter(tag => tag.active).length
    const tags = this.data.tags.map(tag => {
      if (tag.id === Number(id)) {
        const nextActive = !tag.active
        if (nextActive && selectedCount >= 5) {
          wx.showToast({ title: '最多选择5个标签', icon: 'none' })
          return tag
        }
        return { ...tag, active: nextActive }
      }
      return tag
    })
    const selectedTagIds = tags.filter(tag => tag.active).map(tag => tag.id)
    this.setData({ tags, selectedTagIds })
  },
  handleAddEvidence() {
    if (this.data.uploading) {
      return
    }
    if (this.data.evidenceList.length >= 5) {
      wx.showToast({ title: '最多上传5张', icon: 'none' })
      return
    }
    wx.chooseImage({
      count: 5 - this.data.evidenceList.length,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.uploadEvidenceFiles(res.tempFilePaths || [])
      }
    })
  },
  uploadEvidenceFiles(paths) {
    if (!paths.length) {
      return
    }
    this.setData({ uploading: true })
    // 批量上传证据图片，返回 evidenceId 与 url
    const tasks = paths.map(path => api.uploadEvidence(path))
    Promise.all(tasks).then((list) => {
      const evidenceList = this.data.evidenceList.concat(list)
      this.setData({ evidenceList })
    }).finally(() => {
      this.setData({ uploading: false })
    })
  },
  handleRemoveEvidence(e) {
    const { id } = e.currentTarget.dataset
    const evidenceList = this.data.evidenceList.filter(item => item.evidenceId !== id)
    this.setData({ evidenceList })
  },
  handleSubmit() {
    const { companyName, title, content, anonymous, selectedTagIds, evidenceList } = this.data
    if (!companyName || !title || !content) {
      wx.showToast({ title: '请完整填写信息', icon: 'none' })
      return
    }
    const evidenceIds = evidenceList.map(item => item.evidenceId)
    api.createPost({
      companyName,
      title,
      content,
      tagIds: selectedTagIds,
      evidenceIds,
      anonymous
    }).then(() => {
      wx.showToast({ title: '发布成功', icon: 'success' })
      wx.reLaunch({ url: '/pages/index/index' })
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
