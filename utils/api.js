const { request, uploadFile } = require('./request')

const wxLogin = (code, nickname, avatarUrl) => request({
  url: '/api/v1/auth/wx-login',
  method: 'POST',
  data: {
    code,
    nickname,
    avatarUrl
  },
  auth: false
})

const logout = () => request({
  url: '/api/v1/auth/logout',
  method: 'POST'
})

const getCurrentUser = () => request({ url: '/api/v1/users/me' })

const getUserStats = () => request({ url: '/api/v1/users/me/stats' })

const updateProfile = (payload) => request({
  url: '/api/v1/users/me',
  method: 'PUT',
  data: payload
})

const getTags = () => request({ url: '/api/v1/tags' })

const getPosts = (keyword, page = 1, size = 10) => request({
  url: '/api/v1/posts',
  data: { keyword, page, size }
})

const getPostDetail = (id) => request({ url: `/api/v1/posts/${id}` })

const getMyPosts = (keyword, page = 1, size = 10, status) => {
  const data = { keyword, page, size }
  if (typeof status !== 'undefined') {
    data.status = status
  }
  return request({
    url: '/api/v1/posts/myPosts',
    data
  })
}

const getMyPostDetail = (id) => request({
  url: '/api/v1/posts/getMyPostDetail',
  data: { id }
})

const updateMyPost = (id, payload) => request({
  url: `/api/v1/posts/${id}`,
  method: 'PUT',
  data: payload
})

const deleteMyPost = (id) => request({
  url: `/api/v1/posts/${id}`,
  method: 'DELETE'
})

const createPost = (payload) => request({
  url: '/api/v1/posts',
  method: 'POST',
  data: payload
})

const likePost = (id) => request({ url: `/api/v1/posts/${id}/likes`, method: 'POST' })

const unlikePost = (id) => request({ url: `/api/v1/posts/${id}/likes`, method: 'DELETE' })

const sharePost = (id) => request({ url: `/api/v1/posts/${id}/shares`, method: 'POST' })

const getComments = (postId) => request({ url: `/api/v1/posts/${postId}/comments` })

const createComment = (postId, payload) => request({
  url: `/api/v1/posts/${postId}/comments`,
  method: 'POST',
  data: payload
})

const likeComment = (id) => request({ url: `/api/v1/comments/${id}/likes`, method: 'POST' })

const unlikeComment = (id) => request({ url: `/api/v1/comments/${id}/likes`, method: 'DELETE' })

const uploadEvidence = (filePath) => uploadFile(filePath)

module.exports = {
  wxLogin,
  logout,
  getCurrentUser,
  getUserStats,
  updateProfile,
  getTags,
  getPosts,
  getPostDetail,
  getMyPosts,
  getMyPostDetail,
  updateMyPost,
  deleteMyPost,
  createPost,
  likePost,
  unlikePost,
  sharePost,
  getComments,
  createComment,
  likeComment,
  unlikeComment,
  uploadEvidence
}
