// logs.js
const util = require('../../utils/util.js')

Page({
  data: {
    logs: []
  },
  onLoad() {
    this.setData({
      logs: (wx.getStorageSync('logs') || []).map(log => {
        return {
          date: util.formatTime(new Date(log)),
          timeStamp: log
        }
      })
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
