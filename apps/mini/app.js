App({
  globalData: {
    apiBase: 'http://127.0.0.1:3001',
    // 与根目录 .env 的 AUTH_REQUIRED 一致；调试关闭登录
    authRequired: false,
  },
  onLaunch() {
    // 可在此覆盖：wx.setStorageSync('API_BASE', 'https://your-api.example.com')
    const custom = wx.getStorageSync('API_BASE');
    if (custom) {
      this.globalData.apiBase = custom;
    }
  },
});
