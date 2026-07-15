const TOKEN_KEY = 'tj_token';
const USER_KEY = 'tj_user';

function getApiBase() {
  const app = getApp();
  return (app && app.globalData && app.globalData.apiBase) || 'http://127.0.0.1:3001';
}

function getToken() {
  return wx.getStorageSync(TOKEN_KEY) || '';
}

function setSession(token, user) {
  wx.setStorageSync(TOKEN_KEY, token);
  wx.setStorageSync(USER_KEY, user || null);
}

function clearSession() {
  wx.removeStorageSync(TOKEN_KEY);
  wx.removeStorageSync(USER_KEY);
}

function getUser() {
  return wx.getStorageSync(USER_KEY) || null;
}

function requireLogin() {
  // 与服务端 AUTH_REQUIRED 对齐；关闭时不跳登录
  const app = getApp();
  if (app?.globalData && app.globalData.authRequired === false) {
    return true;
  }
  if (!getToken()) {
    wx.navigateTo({ url: '/pages/login/login' });
    return false;
  }
  return true;
}

function request({ url, method = 'GET', data, auth = true }) {
  const header = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getToken();
    if (token) header.Authorization = `Bearer ${token}`;
  }
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${getApiBase()}${url}`,
      method,
      data,
      header,
      success(res) {
        const body = res.data || {};
        if (res.statusCode === 401) {
          clearSession();
          reject(new Error(body.message || '请先登录'));
          return;
        }
        if (res.statusCode >= 400 || body.code !== 0) {
          reject(new Error(body.message || '请求失败'));
          return;
        }
        resolve(body.data);
      },
      fail(err) {
        reject(new Error(err.errMsg || '网络错误'));
      },
    });
  });
}

function uploadReview(filePath, situation) {
  const token = getToken();
  const formData = {};
  if (situation) {
    formData.situation = JSON.stringify(situation);
  }
  return new Promise((resolve, reject) => {
    wx.uploadFile({
      url: `${getApiBase()}/api/review`,
      filePath,
      name: 'image',
      formData,
      header: token ? { Authorization: `Bearer ${token}` } : {},
      success(res) {
        let body = {};
        try {
          body = JSON.parse(res.data);
        } catch (e) {
          reject(new Error('解析响应失败'));
          return;
        }
        if (res.statusCode === 401) {
          clearSession();
          reject(new Error(body.message || '请先登录'));
          return;
        }
        if (res.statusCode >= 400 || body.code !== 0) {
          reject(new Error(body.message || '上传失败'));
          return;
        }
        resolve(body.data);
      },
      fail(err) {
        reject(new Error(err.errMsg || '上传失败'));
      },
    });
  });
}

module.exports = {
  getApiBase,
  getToken,
  setSession,
  clearSession,
  getUser,
  requireLogin,
  request,
  uploadReview,
};
