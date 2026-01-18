const api = require('../../utils/api')
const { formatRelativeTime } = require('../../utils/util')

const LABEL_TYPES = ['danger', 'warning', 'neutral']

Page({
  data: {
    detail: {
      company: '',
      location: '',
      time: '',
      tag: '',
      author: '',
      authorAvatar: '',
      anonymous: false,
      title: '',
      content: '',
      labels: [],
      evidenceList: []
    },
    comments: [],
    commentCount: 0,
    replyToCommentId: null,
    postId: null,
    liked: false,
    likeCount: 0,
    hideCommentBar: false
  },
  noop() {},
  handleBack() {
    wx.navigateBack({ delta: 1 })
  },
  onLoad(options) {
    const postId = options.id
    if (postId) {
      this.setData({ postId })
      const isMyPost = options.source === 'my'
      const status = options.status || ''
      const hideCommentBar = isMyPost && (status === 'pending' || status === 'rejected')
      this.setData({ hideCommentBar })
      this.loadDetail(postId, isMyPost)
      this.loadComments(postId)
    }
  },
  loadDetail(postId, isMyPost) {
    const fetchDetail = isMyPost ? api.getMyPostDetail : api.getPostDetail
    fetchDetail(postId).then((detail) => {
      const labels = (detail.tags || []).map((name, index) => ({
        id: index + 1,
        name,
        type: LABEL_TYPES[index % LABEL_TYPES.length]
      }))
      const evidenceList = this.buildEvidenceList(detail.evidenceUrls || [])
      const isAnonymous = detail.anonymous === 1 || detail.anonymous === true
      const nextLiked = typeof detail.liked === 'boolean' ? detail.liked : this.data.liked
      const nextLikeCount = typeof detail.likeCount === 'number' ? detail.likeCount : this.data.likeCount
      const approvedAt = detail.approvedAt || detail.approved_time || detail.approvedTime
      const timeSource = approvedAt || detail.createdAt || detail.createTime
      this.setData({
        detail: {
          company: detail.companyName || detail.company,
          location: '',
          time: formatRelativeTime(timeSource),
          tag: detail.companyName || detail.company,
          author: isAnonymous ? '匿名用户' : detail.authorName,
          authorAvatar: isAnonymous ? '' : (detail.authorAvatar || ''),
          anonymous: isAnonymous,
          title: detail.title,
          content: detail.content,
          labels,
          evidenceList
        },
        liked: nextLiked,
        likeCount: nextLikeCount,
        commentCount: detail.commentCount || 0
      })
    }).catch(() => {})
  },
  buildEvidenceList(urls) {
    const placeholders = ['evidence-item--doc', 'evidence-item--phone']
    return urls.map((url, index) => ({
      url,
      className: placeholders[index % placeholders.length]
    }))
  },
  loadComments(postId) {
    api.getComments(postId).then((comments) => {
      const items = (comments || []).map(item => ({
        id: item.id,
        name: item.authorName || '匿名用户',
        avatar: item.authorAvatar || '',
        time: formatRelativeTime(item.createdAt),
        content: item.content,
        likes: item.likeCount,
        reply: ''
      }))
      this.setData({ comments: items, commentCount: items.length })
    }).catch(() => {})
  },
  handleReply(e) {
    const { id } = e.currentTarget.dataset
    this.setData({ replyToCommentId: id })
  },
  handleLikeComment(e) {
    const { id } = e.currentTarget.dataset
    if (!id) {
      return
    }
    api.likeComment(id).then(() => {
      this.loadComments(this.data.postId)
    }).catch(() => {})
  },
  handleLikePost() {
    const { postId, liked } = this.data
    if (!postId) {
      return
    }
    const action = liked ? api.unlikePost : api.likePost
    action(postId).then(() => {
      const nextLiked = !liked
      const delta = nextLiked ? 1 : -1
      this.setData({ liked: nextLiked, likeCount: this.data.likeCount + delta })
      this.loadDetail(postId)
    }).catch(() => {})
  },
  handlePreviewEvidence(e) {
    const { index } = e.currentTarget.dataset
    const urls = (this.data.detail.evidenceList || [])
      .map(item => item.url)
      .filter(url => !!url)
    if (!urls.length) {
      return
    }
    const currentIndex = typeof index === 'number' ? index : 0
    wx.previewImage({
      urls,
      current: urls[currentIndex] || urls[0]
    })
  },
  onShareAppMessage() {
    const { postId } = this.data
    return {
      title: "津企避雷",
      path: `/pages/detail/detail?id=${postId}`,
      imageUrl: "/pages/assets/logo.png",
      success: () => {
        if (!postId) {
          return
        }
        api.sharePost(postId).then(() => {
          this.loadDetail(postId)
        }).catch(() => {})
      }
    }
  },
  onShareTimeline() {
    const { postId } = this.data
    return {
      title: "津企避雷",
      query: `id=${postId}`,
      imageUrl: "/pages/assets/logo.png",
      success: () => {
        if (!postId) {
          return
        }
        api.sharePost(postId).then(() => {
          this.loadDetail(postId)
        }).catch(() => {})
      }
    }
  }
})
