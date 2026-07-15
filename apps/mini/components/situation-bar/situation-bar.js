const { getCase, setField, clear, STAGES } = require('../../utils/situation');

Component({
  data: {
    open: true,
    stages: STAGES,
    stage: '',
    goal: '',
    notes: '',
    summary: '未填情境',
    hasReview: false,
  },
  lifetimes: {
    attached() {
      this.refresh();
    },
  },
  pageLifetimes: {
    show() {
      this.refresh();
    },
  },
  methods: {
    refresh() {
      const c = getCase();
      const summary =
        [c.stage, c.goal].filter(Boolean).join(' · ') ||
        (c.lastReview ? '已带入复盘' : '未填情境');
      this.setData({
        stage: c.stage || '',
        goal: c.goal || '',
        notes: c.notes || '',
        summary,
        hasReview: Boolean(c.lastReview),
      });
    },
    toggle() {
      this.setData({ open: !this.data.open });
    },
    onStage(e) {
      const stage = e.currentTarget.dataset.stage;
      const next = stage === this.data.stage ? '' : stage;
      setField('stage', next);
      this.refresh();
    },
    onGoal(e) {
      setField('goal', e.detail.value);
      this.refresh();
    },
    onNotes(e) {
      setField('notes', e.detail.value);
      this.refresh();
    },
    onClear() {
      wx.showModal({
        title: '清空情境？',
        success: (res) => {
          if (res.confirm) {
            clear();
            this.refresh();
          }
        },
      });
    },
  },
});
