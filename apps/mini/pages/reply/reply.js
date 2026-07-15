const { request, requireLogin } = require('../../utils/api');
const { getCase, toSituationPayload, toReviewContext } = require('../../utils/situation');

const STYLES = [
  { id: 'firm', label: '硬气', hint: '边界清晰' },
  { id: 'grace', label: '给台阶', hint: '留面子' },
  { id: 'cool', label: '冷处理', hint: '短抽离' },
];

Page({
  data: {
    partnerMessage: '',
    myContext: '',
    replies: [],
    loading: false,
    error: '',
    style: 'firm',
    styles: STYLES,
    fromReview: false,
    reviewSummary: '',
  },

  onShow() {
    if (!requireLogin()) return;
    const c = getCase();
    if (c.lastReview) {
      const a = c.lastReview.analysis;
      this.setData({
        fromReview: true,
        reviewSummary: a.summary,
        partnerMessage:
          this.data.partnerMessage ||
          c.lastReview.partnerMessageHint ||
          (c.lastReview.transcript || '').slice(0, 500),
        myContext:
          this.data.myContext ||
          [
            c.stage && `阶段：${c.stage}`,
            c.goal && `目标：${c.goal}`,
            `复盘：${a.summary}`,
            a.suggestions && a.suggestions.length ? `建议：${a.suggestions.join('；')}` : '',
          ]
            .filter(Boolean)
            .join('\n'),
      });
    }
  },

  onPartner(e) {
    this.setData({ partnerMessage: e.detail.value });
  },

  onContext(e) {
    this.setData({ myContext: e.detail.value });
  },

  onStyle(e) {
    this.setData({ style: e.currentTarget.dataset.id });
  },

  async onSubmit() {
    const partnerMessage = (this.data.partnerMessage || '').trim();
    if (!partnerMessage || this.data.loading) return;
    if (!requireLogin()) return;

    this.setData({ loading: true, error: '', replies: [] });
    try {
      const data = await request({
        url: '/api/reply',
        method: 'POST',
        data: {
          partnerMessage,
          myContext: this.data.myContext || null,
          situation: toSituationPayload(),
          reviewContext: toReviewContext(),
          style: this.data.style,
        },
      });
      this.setData({ replies: data.replies || [] });
    } catch (e) {
      this.setData({ error: e.message || '生成失败' });
    } finally {
      this.setData({ loading: false });
    }
  },

  onCopy(e) {
    const text = e.currentTarget.dataset.text || '';
    wx.setClipboardData({ data: text });
  },
});
