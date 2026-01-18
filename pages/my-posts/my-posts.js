const api = require('../../utils/api')

Page({
  data: {
    tabs: [
      { key: 'all', label: '全部' },
      { key: 'pending', label: '待审核' },
      { key: 'rejected', label: '已驳回' },
      { key: 'approved', label: '已通过' }
    ],
    activeTab: 'all',
    posts: [],
    visiblePosts: [],
    keyword: '',
    page: 1,
    size: 10,
    loading: false,
    hasMore: true,
    refreshing: false,
    showEditModal: false,
    editLoading: false,
    editingId: null,
    editForm: {
      companyName: '',
      title: '',
      content: '',
      anonymous: false
    },
    editEvidenceList: [],
    editTags: [],
    editSelectedTagIds: []
  },

  onShow() {
    this.setData({ page: 1, hasMore: true })
    this.loadMyPosts(true)
  },

  onLoad(options) {
    if (options && options.editId) {
      this.openEditById(options.editId)
    }
  },

  loadMyPosts(reset = false) {
    if (this.data.loading) {
      return
    }
    this.setData({ loading: true })
    const { keyword, page, size, activeTab } = this.data
    const status = this.mapStatusToParam(activeTab)
    const nextPage = reset ? 1 : page
    return api.getMyPosts(keyword, nextPage, size, status).then((result) => {
      const list = (result && (result.items || result.list)) || []
      const mapped = list.map((item, index) => this.mapPost(item, index))
      const normalizedPosts = this.normalizePosts(mapped, activeTab)
      const total = typeof result.total === 'number' ? result.total : normalizedPosts.length
      const combinedPosts = reset ? normalizedPosts : this.data.posts.concat(normalizedPosts)
      const hasMore = combinedPosts.length < total
      this.setData({
        posts: combinedPosts,
        page: nextPage,
        hasMore
      })
      this.applyFilter(activeTab, combinedPosts)
      this.updateTabCounts(activeTab, total)
    }).catch(() => {})
      .finally(() => {
        this.setData({ loading: false })
      })
  },

  normalizePosts(list, activeTab) {
    return list.map((item, index) => {
      const company =
        item.company ||
        item.companyName ||
        item.enterpriseName ||
        item.enterprise ||
        item.company_name ||
        '未填写公司'
      const statusValue = item.status ?? item.auditStatus
      const hasStatus = statusValue !== undefined && statusValue !== null
      const statusKey = hasStatus
        ? this.normalizeStatus(statusValue)
        : (activeTab && activeTab !== 'all' ? activeTab : 'pending')
      return {
        ...item,
        id: item.id || item.postId || index + 1,
        company,
        statusKey
      }
    })
  },

  normalizeStatus(value) {
    const text = String(value || '').toLowerCase()
    if (value === 1 || text.includes('通过') || text === 'approved') {
      return 'approved'
    }
    if (value === 2 || text.includes('驳回') || text.includes('退回') || text === 'rejected') {
      return 'rejected'
    }
    return 'pending'
  },

  updateTabCounts() {},

  applyFilter(key, list) {
    const source = list || this.data.posts || []
    const visiblePosts = key === 'all'
      ? source
      : source.filter((item) => item.statusKey === key)
    this.setData({ visiblePosts })
  },

  mapStatusToParam(key) {
    if (key === 'all') {
      return undefined
    }
    if (key === 'approved') {
      return 1
    }
    if (key === 'rejected') {
      return 2
    }
    return 0
  },

  mapPost(item, index) {
    const evidenceUrls = item.evidenceUrls || item.evidenceList || []
    const image = evidenceUrls.length ? evidenceUrls[0] : (item.coverUrl || '')
    const statusValue = item.status ?? item.auditStatus
    return {
      id: item.id || item.postId || index + 1,
      company: item.companyName || item.company || item.enterpriseName || '',
      date: this.formatDate(item.createdAt || item.createTime || item.created_at),
      title: item.title || '',
      content: item.content || item.summary || '',
      likes: item.likeCount || item.likes || 0,
      comments: item.commentCount || item.comments || 0,
      image,
      status: statusValue
    }
  },

  formatDate(value) {
    if (!value) {
      return ''
    }
    const date = typeof value === 'string' ? new Date(value) : value
    if (Number.isNaN(date.getTime())) {
      return ''
    }
    const year = date.getFullYear()
    const month = `${date.getMonth() + 1}`.padStart(2, '0')
    const day = `${date.getDate()}`.padStart(2, '0')
    return `${year}.${month}.${day}`
  },

  handleTabTap(e) {
    const key = e.currentTarget.dataset.key
    this.setData({ activeTab: key, page: 1, hasMore: true })
    this.loadMyPosts(true)
  },

  handleKeywordInput(e) {
    this.setData({ keyword: e.detail.value || '' })
  },

  handleSearchConfirm() {
    this.setData({ page: 1, hasMore: true })
    this.loadMyPosts(true)
  },

  handleRefresh() {
    if (this.data.refreshing) {
      return
    }
    this.setData({ refreshing: true, page: 1, hasMore: true })
    const task = this.loadMyPosts(true)
    Promise.resolve(task).finally(() => {
      this.setData({ refreshing: false })
    })
  },

  handleLoadMore() {
    const { hasMore, loading } = this.data
    if (!hasMore || loading) {
      return
    }
    this.setData({ page: this.data.page + 1 })
    this.loadMyPosts()
  },

  handleBack() {
    wx.navigateBack();
  },

  handleGoDetail(e) {
    const { id, status } = e.currentTarget.dataset
    if (!id) {
      return
    }
    const statusParam = status ? `&status=${status}` : ''
    wx.navigateTo({ url: `/pages/detail/detail?id=${id}&source=my${statusParam}` })
  },

  openEditById(id) {
    if (!id || this.data.editLoading) {
      return
    }
    this.setData({ editLoading: true })
    Promise.all([api.getMyPostDetail(id), api.getTags()]).then((result) => {
      const detail = result && result[0] ? result[0] : {}
      const tags = result && result[1] ? result[1] : []
      const activeNames = Array.isArray(detail.tags) ? detail.tags : []
      const evidenceUrls = Array.isArray(detail.evidenceUrls) ? detail.evidenceUrls : []
      const anonymousValue = detail.anonymous
      const isAnonymous = anonymousValue === 1
        || anonymousValue === true
        || anonymousValue === '1'
        || anonymousValue === 'true'
      const editTags = this.buildEditTags(tags, activeNames)
      const editSelectedTagIds = editTags.filter(tag => tag.active).map(tag => tag.id)
      this.setData({
        showEditModal: true,
        editingId: id,
        editForm: {
          companyName: detail.companyName || '',
          title: detail.title || '',
          content: detail.content || '',
          anonymous: isAnonymous
        },
        editTags,
        editSelectedTagIds,
        editEvidenceList: this.buildEditEvidenceList(evidenceUrls)
      })
    }).catch(() => {})
      .finally(() => {
        this.setData({ editLoading: false })
      })
  },

  handleEdit(e) {
    const id = e.currentTarget.dataset.id
    if (!id) {
      return
    }
    wx.navigateTo({ url: `/pages/my-posts/my-posts?editId=${id}` })
  },

  buildEditEvidenceList(urls) {
    return (urls || []).map((url, index) => ({
      url,
      evidenceId: null,
      localId: `${Date.now()}-${index}`
    }))
  },

  buildEditTags(tags, activeNames) {
    const names = new Set(activeNames || [])
    return (tags || []).map(item => ({
      id: item.id,
      name: item.name,
      active: names.has(item.name)
    }))
  },

  closeEditModal() {
    this.setData({ showEditModal: false })
  },

  handleEditCompanyInput(e) {
    this.setData({ 'editForm.companyName': e.detail.value || '' })
  },

  handleEditTitleInput(e) {
    this.setData({ 'editForm.title': e.detail.value || '' })
  },

  handleEditContentInput(e) {
    this.setData({ 'editForm.content': e.detail.value || '' })
  },

  handleEditTagTap(e) {
    const id = e.currentTarget.dataset.id
    const selectedCount = this.data.editTags.filter(tag => tag.active).length
    const nextTags = (this.data.editTags || []).map((tag) => {
      if (tag.id !== Number(id)) {
        return tag
      }
      const nextActive = !tag.active
      if (nextActive && selectedCount >= 5) {
        wx.showToast({ title: '最多选择5个标签', icon: 'none' })
        return tag
      }
      return { ...tag, active: nextActive }
    })
    const editSelectedTagIds = nextTags.filter(tag => tag.active).map(tag => tag.id)
    this.setData({ editTags: nextTags, editSelectedTagIds })
  },

  handleEditAnonymousChange(e) {
    this.setData({ 'editForm.anonymous': !!e.detail.value })
  },

  handleAddEditEvidence() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const path = res.tempFilePaths && res.tempFilePaths[0]
        if (!path) {
          return
        }
        api.uploadEvidence(path).then((result) => {
          const nextList = this.data.editEvidenceList.concat({
            url: result.url,
            evidenceId: result.evidenceId,
            localId: `${Date.now()}`
          })
          this.setData({ editEvidenceList: nextList })
        }).catch(() => {})
      }
    })
  },

  handleRemoveEditEvidence(e) {
    const id = e.currentTarget.dataset.id
    const nextList = (this.data.editEvidenceList || []).filter(item => item.localId !== id)
    this.setData({ editEvidenceList: nextList })
  },

  handleSaveEdit() {
    wx.showToast({ title: '保存功能待接入', icon: 'none' })
  },

  handleSubmitEdit() {
    const { editingId, editForm, editSelectedTagIds, editEvidenceList } = this.data
    if (!editingId) {
      return
    }
    if (!editForm.companyName || !editForm.title || !editForm.content) {
      wx.showToast({ title: '请完整填写信息', icon: 'none' })
      return
    }
    const evidenceIds = (editEvidenceList || [])
      .map(item => item.evidenceId)
      .filter(id => typeof id === 'number')
    api.updateMyPost(editingId, {
      companyName: editForm.companyName,
      title: editForm.title,
      content: editForm.content,
      tagIds: editSelectedTagIds,
      evidenceIds,
      anonymous: editForm.anonymous
    }).then(() => {
      wx.showToast({ title: '修改成功', icon: 'success' })
      this.setData({ showEditModal: false })
      this.loadMyPosts(true)
    }).catch(() => {})
  },

  noop() {},

  handleDelete(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '提示',
      content: '确定要删除这条发布吗？',
      success: (res) => {
        if (res.confirm) {
          api.deleteMyPost(id).then(() => {
            wx.showToast({ title: '已删除', icon: 'success' })
            this.loadMyPosts(true)
          }).catch(() => {})
        }
      }
    });
  }
})
