import { AppError } from '../errors.js';

export type WechatSession = {
  openid: string;
  sessionKey?: string;
  unionid?: string;
};

/**
 * 开发态：未配置 WECHAT_APPID/SECRET 时，仅接受 `dev:<openid>`。
 * 生产：调用 jscode2session。
 */
export async function codeToOpenid(code: string): Promise<WechatSession> {
  const trimmed = code?.trim();
  if (!trimmed) {
    throw new AppError('VALIDATION_ERROR', 'code 不能为空', 400);
  }

  const appId = process.env.WECHAT_APPID?.trim();
  const secret = process.env.WECHAT_SECRET?.trim();

  if (!appId || !secret) {
    if (!trimmed.startsWith('dev:')) {
      throw new AppError(
        'UNAUTHORIZED',
        '未配置微信 AppID：开发请传 code=dev:<openid>，或配置 WECHAT_APPID/WECHAT_SECRET',
        401,
      );
    }
    const openid = trimmed.slice(4).trim();
    if (!openid || openid.length < 2) {
      throw new AppError('VALIDATION_ERROR', 'dev openid 无效', 400);
    }
    return { openid: `dev_${openid}` };
  }

  const url = new URL('https://api.weixin.qq.com/sns/jscode2session');
  url.searchParams.set('appid', appId);
  url.searchParams.set('secret', secret);
  url.searchParams.set('js_code', trimmed);
  url.searchParams.set('grant_type', 'authorization_code');

  const res = await fetch(url);
  const data = (await res.json()) as {
    openid?: string;
    session_key?: string;
    unionid?: string;
    errcode?: number;
    errmsg?: string;
  };

  if (!data.openid || data.errcode) {
    throw new AppError(
      'UNAUTHORIZED',
      data.errmsg || `微信登录失败(${data.errcode ?? 'unknown'})`,
      401,
    );
  }

  return {
    openid: data.openid,
    sessionKey: data.session_key,
    unionid: data.unionid,
  };
}
