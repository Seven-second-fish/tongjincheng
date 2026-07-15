const { request, requireLogin } = require('../../utils/api');
const { toSituationPayload } = require('../../utils/situation');

const EXAMPLES = [
  '她对我忽冷忽热，喜不喜欢我？',
  '我想测试他会不会主动找我，该不该故意冷他？',
  '事业刚起步，对方说我太忙，怎么平衡？',
];

Page({
  data: {
    examples: EXAMPLES,
    messages: [],
    input: '',
    loading: false,
    error: '',
    sessionId: '',
    scrollInto: '',
  },

  onShow() {
    if (!requireLogin()) return;
    const sessionId = wx.getStorageSync('chatSessionId') || '';
    this.setData({ sessionId });
  },

  onInput(e) {
    this.setData({ input: e.detail.value });
  },

  onExample(e) {
    const text = e.currentTarget.dataset.text;
    if (text) this.sendText(text);
  },

  async onSend() {
    await this.sendText(this.data.input);
  },

  async sendText(raw) {
    const text = (raw || '').trim();
    if (!text || this.data.loading) return;
    if (!requireLogin()) return;

    const messages = this.data.messages.concat([{ role: 'user', content: text }]);
    this.setData({
      messages,
      input: '',
      loading: true,
      error: '',
      scrollInto: `m${messages.length - 1}`,
    });

    try {
      const data = await request({
        url: '/api/chat',
        method: 'POST',
        data: {
          sessionId: this.data.sessionId || null,
          message: text,
          situation: toSituationPayload(),
        },
      });
      wx.setStorageSync('chatSessionId', data.sessionId);
      const structured = data.structured || {
        conclusion: data.reply,
        reasoning: '',
        nextAction: '',
        followUps: [],
      };
      const next = messages.concat([
        { role: 'assistant', content: data.reply, structured },
      ]);
      this.setData({
        sessionId: data.sessionId,
        messages: next,
        scrollInto: `m${next.length - 1}`,
      });
    } catch (e) {
      this.setData({ error: e.message || '发送失败' });
    } finally {
      this.setData({ loading: false });
    }
  },
});
