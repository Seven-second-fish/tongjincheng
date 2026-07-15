const { request, setSession } = require('../../utils/api');

Page({
  data: {
    loading: false,
    error: '',
    showDev: true,
  },

  async loginWithCode(code) {
    this.setData({ loading: true, error: '' });
    try {
      const data = await request({
        url: '/api/auth/wechat',
        method: 'POST',
        data: { code },
        auth: false,
      });
      setSession(data.token, data.user);
      wx.showToast({ title: '登录成功', icon: 'success' });
      setTimeout(() => {
        wx.switchTab({ url: '/pages/index/index' });
      }, 400);
    } catch (e) {
      this.setData({
        error:
          (e && e.message) ||
          '登录失败。未配置 WECHAT_APPID 时请点「模拟登录」。',
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  onWechatLogin() {
    if (this.data.loading) return;
    wx.login({
      success: (res) => {
        if (!res.code) {
          this.setData({ error: 'wx.login 未返回 code' });
          return;
        }
        this.loginWithCode(res.code);
      },
      fail: () => {
        this.setData({ error: 'wx.login 失败，请用「模拟登录」' });
      },
    });
  },

  onDevLogin() {
    const openid = `mp_${Date.now().toString(36)}`;
    this.loginWithCode(`dev:${openid}`);
  },
});
