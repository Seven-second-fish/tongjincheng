const { requireLogin, uploadReview } = require('../../utils/api');
const { toSituationPayload, setLastReview } = require('../../utils/situation');

Page({
  data: {
    filePath: '',
    preview: '',
    loading: false,
    error: '',
    result: null,
  },

  onShow() {
    requireLogin();
  },

  onChoose() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      success: (res) => {
        const file = res.tempFiles[0];
        if (file.size > 5 * 1024 * 1024) {
          this.setData({ error: '图片不能超过 5MB' });
          return;
        }
        this.setData({
          filePath: file.tempFilePath,
          preview: file.tempFilePath,
          result: null,
          error: '',
        });
      },
    });
  },

  async onSubmit() {
    if (!this.data.filePath || this.data.loading) return;
    if (!requireLogin()) return;
    this.setData({ loading: true, error: '' });
    try {
      const data = await uploadReview(this.data.filePath, toSituationPayload());
      setLastReview(data.transcript, data.analysis);
      this.setData({ result: data });
    } catch (e) {
      this.setData({ error: e.message || '复盘失败' });
    } finally {
      this.setData({ loading: false });
    }
  },

  goReply() {
    const result = this.data.result;
    if (!result) return;
    setLastReview(result.transcript, result.analysis, (result.transcript || '').slice(0, 500));
    wx.switchTab({ url: '/pages/reply/reply' });
  },
});
