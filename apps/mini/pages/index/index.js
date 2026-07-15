const { getUser, clearSession, requireLogin } = require('../../utils/api');

Page({
  data: {
    user: null,
  },
  onShow() {
    this.setData({ user: getUser() });
  },
  goLogin() {
    wx.navigateTo({ url: '/pages/login/login' });
  },
  onLogout() {
    clearSession();
    this.setData({ user: null });
    wx.showToast({ title: '已退出', icon: 'none' });
  },
  goChat() {
    if (!requireLogin()) return;
    wx.switchTab({ url: '/pages/chat/chat' });
  },
  goReview() {
    if (!requireLogin()) return;
    wx.switchTab({ url: '/pages/review/review' });
  },
  goReply() {
    if (!requireLogin()) return;
    wx.switchTab({ url: '/pages/reply/reply' });
  },
});
