const STORAGE_KEY = 'tj_case';

const EMPTY = {
  stage: '',
  goal: '',
  notes: '',
  lastReview: null,
};

function load() {
  try {
    const raw = wx.getStorageSync(STORAGE_KEY);
    if (!raw) return { ...EMPTY };
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return { ...EMPTY, ...parsed };
  } catch (e) {
    return { ...EMPTY };
  }
}

function save(state) {
  wx.setStorageSync(STORAGE_KEY, state);
}

function getCase() {
  return load();
}

function setField(key, value) {
  const next = { ...load(), [key]: value };
  save(next);
  return next;
}

function clear() {
  wx.removeStorageSync(STORAGE_KEY);
  return { ...EMPTY };
}

function setLastReview(transcript, analysis, partnerMessageHint) {
  const next = {
    ...load(),
    lastReview: {
      transcript,
      analysis,
      partnerMessageHint: partnerMessageHint || (transcript || '').slice(0, 500),
    },
  };
  save(next);
  return next;
}

function toSituationPayload(state) {
  const s = state || load();
  const stage = (s.stage || '').trim();
  const goal = (s.goal || '').trim();
  const notes = (s.notes || '').trim();
  if (!stage && !goal && !notes) return null;
  return { stage: stage || null, goal: goal || null, notes: notes || null };
}

function toReviewContext(state) {
  const s = state || load();
  const a = s.lastReview && s.lastReview.analysis;
  if (!a) return null;
  return {
    summary: a.summary,
    issues: a.issues || [],
    partnerSignals: a.partnerSignals || '',
    suggestions: a.suggestions || [],
  };
}

module.exports = {
  getCase,
  setField,
  clear,
  setLastReview,
  toSituationPayload,
  toReviewContext,
  STAGES: ['暧昧', '热恋', '冷战', '分手边缘', '同事/朋友', '其他'],
};
