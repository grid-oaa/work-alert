const BASE_URL = 'http://10.1.2.211:8080'
const TIMEOUT = 10000

const parseResponse = (data) => {
  if (typeof data === 'string') {
    try {
      return JSON.parse(data)
    } catch (e) {
      return null
    }
  }
  return data
}

const getAuthHeader = () => {
  const token = wx.getStorageSync('token')
  if (!token) {
    return {}
  }
  return { Authorization: `Bearer ${token}` }
}

const handleUnauthorized = () => {
  // 登录失效时清理本地凭证并跳转登录
  wx.removeStorageSync('token')
  wx.showToast({ title: '请先登录', icon: 'none' })
  wx.reLaunch({ url: '/pages/login/login' })
}

const sanitizeData = (payload) => {
  if (!payload || typeof payload !== 'object') {
    return payload
  }
  const next = {}
  Object.keys(payload).forEach((key) => {
    const value = payload[key]
    if (value === null || typeof value === 'undefined') {
      return
    }
    next[key] = value
  })
  return next
}

const request = ({ url, method = 'GET', data, header = {}, auth = true }) => new Promise((resolve, reject) => {
  const headers = { ...header }
  if (auth) {
    Object.assign(headers, getAuthHeader())
  }
  const requestData = sanitizeData(data)
  wx.request({
    url: `${BASE_URL}${url}`,
    method,
    data: requestData,
    header: headers,
    timeout: TIMEOUT,
    success: (res) => {
      const payload = parseResponse(res.data)
      if (!payload) {
        reject(new Error('响应解析失败'))
        return
      }
      const { code, message, data: result } = payload
      if (code === 0) {
        resolve(result)
        return
      }
      if (code === 4010) {
        handleUnauthorized()
        reject(new Error(message || '未登录'))
        return
      }
      wx.showToast({ title: message || '请求失败', icon: 'none' })
      reject(new Error(message || '请求失败'))
    },
    fail: (err) => {
      wx.showToast({ title: '网络错误', icon: 'none' })
      reject(err)
    }
  })
})

const uploadFile = (filePath) => new Promise((resolve, reject) => {
  wx.uploadFile({
    url: `${BASE_URL}/api/v1/files/evidence`,
    filePath,
    name: 'file',
    header: getAuthHeader(),
    success: (res) => {
      const payload = parseResponse(res.data)
      if (payload && payload.code === 0) {
        resolve(payload.data)
        return
      }
      const message = payload ? payload.message : '上传失败'
      wx.showToast({ title: message, icon: 'none' })
      reject(new Error(message))
    },
    fail: (err) => {
      wx.showToast({ title: '上传失败', icon: 'none' })
      reject(err)
    }
  })
})

module.exports = {
  BASE_URL,
  request,
  uploadFile
}
