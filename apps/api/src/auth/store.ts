import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { v4 as uuidv4 } from 'uuid';
import type { AuthUser } from '@tongjincheng/shared';
import { hashPassword, verifyPassword } from './password.js';

export type StoredUser = AuthUser & {
  passwordHash: string;
  createdAt: string;
  openid?: string | null;
};

type DbShape = { users: StoredUser[] };

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_PATH = resolve(__dirname, '../../data/users.json');

let cache: DbShape | null = null;

function load(): DbShape {
  if (cache) return cache;
  if (!existsSync(DATA_PATH)) {
    cache = { users: [] };
    return cache;
  }
  const raw = readFileSync(DATA_PATH, 'utf-8');
  cache = JSON.parse(raw) as DbShape;
  if (!Array.isArray(cache.users)) cache.users = [];
  return cache;
}

function save(db: DbShape) {
  mkdirSync(dirname(DATA_PATH), { recursive: true });
  writeFileSync(DATA_PATH, JSON.stringify(db, null, 2), 'utf-8');
  cache = db;
}

export function clearUsersForTest() {
  cache = { users: [] };
  save(cache);
}

export function findByEmail(email: string): StoredUser | undefined {
  const normalized = email.trim().toLowerCase();
  return load().users.find((u) => u.email === normalized);
}

export function findById(id: string): StoredUser | undefined {
  return load().users.find((u) => u.id === id);
}

export function toPublic(user: StoredUser): AuthUser {
  return { id: user.id, email: user.email, displayName: user.displayName };
}

export function createUser(input: {
  email: string;
  password: string;
  displayName?: string | null;
}): AuthUser {
  const email = input.email.trim().toLowerCase();
  const db = load();
  if (db.users.some((u) => u.email === email)) {
    throw new Error('CONFLICT');
  }
  const displayName =
    input.displayName?.trim() || email.split('@')[0] || '用户';
  const user: StoredUser = {
    id: uuidv4(),
    email,
    displayName,
    passwordHash: hashPassword(input.password),
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  save(db);
  return toPublic(user);
}

export function authenticate(email: string, password: string): AuthUser | null {
  const user = findByEmail(email);
  if (!user) return null;
  if (!verifyPassword(password, user.passwordHash)) return null;
  return toPublic(user);
}

export function findByOpenid(openid: string): StoredUser | undefined {
  return load().users.find((u) => u.openid === openid);
}

export function findOrCreateByOpenid(openid: string, displayName?: string): AuthUser {
  const existing = findByOpenid(openid);
  if (existing) return toPublic(existing);

  const short = openid.replace(/[^a-zA-Z0-9]/g, '').slice(-12) || 'user';
  const email = `wx_${short}@wechat.local`;
  const db = load();
  // 极端碰撞时追加后缀
  let finalEmail = email;
  let n = 0;
  while (db.users.some((u) => u.email === finalEmail)) {
    n += 1;
    finalEmail = `wx_${short}_${n}@wechat.local`;
  }

  const user: StoredUser = {
    id: uuidv4(),
    email: finalEmail,
    displayName: displayName?.trim() || `微信用户${short.slice(-4)}`,
    passwordHash: hashPassword(uuidv4()), // 不可用邮箱密码登录的随机哈希
    openid,
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  save(db);
  return toPublic(user);
}
