export interface ApiResponse<T> {
  code: number | string;
  message: string;
  data: T | null;
}

/** 跨对话 / 复盘 / 回复共用的关系情境（前端 Storage，随请求带到 API） */
export interface CaseSituation {
  stage?: string | null;
  goal?: string | null;
  notes?: string | null;
}

export type ReplyStyle = 'firm' | 'grace' | 'cool';

export interface ReviewContextPayload {
  summary: string;
  issues: string[];
  partnerSignals: string;
  suggestions: string[];
}

export interface ChatStructured {
  conclusion: string;
  reasoning: string;
  nextAction: string;
  followUps: string[];
}

export interface ChatRequest {
  sessionId?: string | null;
  message: string;
  situation?: CaseSituation | null;
}

export interface ChatResponse {
  sessionId: string;
  reply: string;
  role: 'assistant';
  structured: ChatStructured;
}

export interface ReviewAnalysis {
  summary: string;
  issues: string[];
  partnerSignals: string;
  selfIssues: string;
  suggestions: string[];
}

export interface ReviewResponse {
  transcript: string;
  analysis: ReviewAnalysis;
}

export interface ReplyItem {
  text: string;
  rationale: string;
}

export interface ReplyRequest {
  partnerMessage: string;
  myContext?: string | null;
  sessionId?: string | null;
  situation?: CaseSituation | null;
  reviewContext?: ReviewContextPayload | null;
  style?: ReplyStyle | null;
}

export interface ReplyResponse {
  replies: ReplyItem[];
}

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  displayName?: string | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface MeResponse {
  user: AuthUser;
}

export interface WechatLoginRequest {
  code: string;
}
