import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {
  SHOP_ITEMS_SEED,
  DAILY_TASKS_POOL,
  FIRST_DAY_TASK,
  FORBIDDEN_NICKNAME_WORDS,
  AVATAR_PRESETS
} from './constants.js';

const DATA_DIR = path.resolve('c:/Users/王明政/Desktop/校園減碳集點/data');
const DB_FILE = path.join(DATA_DIR, 'campus-carbon.db.json');

let writeChain = Promise.resolve();

export function taipeiDayKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Taipei',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(date);
  const pick = (t) => parts.find((p) => p.type === t).value;
  return `${pick('year')}-${pick('month')}-${pick('day')}`;
}

export function normalizeNkustAccount(rawInput) {
  const trimmed = String(rawInput || '').trim().toUpperCase();
  if (!trimmed) return null;
  let studentId = trimmed;
  if (trimmed.includes('@')) {
    const [local, domain, ...rest] = trimmed.split('@');
    if (rest.length > 0 || domain !== 'NKUST.EDU.TW') return null;
    studentId = local;
  }
  if (!/^[A-Z0-9]{5,15}$/.test(studentId)) return null;
  return {
    studentId,
    email: `${studentId.toLowerCase()}@nkust.edu.tw`
  };
}

export function validateNickname(raw) {
  const nickname = String(raw || '').trim();
  if (nickname.length < 2 || nickname.length > 16) {
    return { ok: false, error: '暱稱長度需介於 2 至 16 個字元之間。' };
  }
  if (!/^[\u4e00-\u9fff\u3400-\u4dbfA-Za-z0-9 _-]+$/.test(nickname)) {
    return { ok: false, error: '暱稱不可包含特殊符號。' };
  }
  const lower = nickname.toLowerCase();
  for (const bad of FORBIDDEN_NICKNAME_WORDS) {
    if (lower.includes(bad.toLowerCase())) {
      return { ok: false, error: '暱稱包含不雅或受限制的字詞，請更換其他暱稱。' };
    }
  }
  return { ok: true, nickname };
}

export function hashSecret(secret, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(String(secret), salt, 64).toString('hex');
  return { salt, hash };
}

export function verifySecret(secret, salt, expectedHash) {
  const { hash } = hashSecret(secret, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function sha256Hex(input) {
  return crypto.createHash('sha256').update(input || '').digest('hex');
}

function createSeedDatabase() {
  return {
    version: 2,
    users: [],
    sessions: [],
    resetCodes: [],
    actions: [],
    dailyTaskClaims: {},
    firstDayAiAsked: {},
    plateSessions: [],
    friendships: [],
    communityPosts: [],
    communityComments: [],
    shopItems: SHOP_ITEMS_SEED,
    shopOrders: [],
    books: [],
    aiMessages: [],
    supportTickets: [],
    antiCheatLogs: []
  };
}

async function ensureDbFile() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DB_FILE);
  } catch {
    const seed = createSeedDatabase();
    await fs.writeFile(DB_FILE, JSON.stringify(seed, null, 2), 'utf8');
  }
}

export async function readDb() {
  await ensureDbFile();
  const raw = await fs.readFile(DB_FILE, 'utf8');
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed.plateSessions)) parsed.plateSessions = [];
  if (!Array.isArray(parsed.resetCodes)) parsed.resetCodes = [];
  return parsed;
}

export async function updateDb(mutator) {
  const run = async () => {
    const db = await readDb();
    const result = await mutator(db);
    const tmp = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(db, null, 2), 'utf8');
    await fs.rename(tmp, DB_FILE);
    return result;
  };
  const next = writeChain.then(run, run);
  writeChain = next.catch(() => {});
  return next;
}

export function getUserPetInfo(user) {
  const exp = Number(user.petExp || 0);
  const stages = [
    { level: 1, minExp: 0, nameZh: '淨零種子', nameEn: 'Zero-Carbon Seed', icon: 'seed' },
    { level: 2, minExp: 80, nameZh: '校園嫩芽', nameEn: 'Campus Sprout', icon: 'sprout' },
    { level: 3, minExp: 200, nameZh: '翠綠樹苗', nameEn: 'Emerald Sapling', icon: 'sapling' },
    { level: 4, minExp: 450, nameZh: '繁茂大樹', nameEn: 'Lush Tree', icon: 'tree' },
    { level: 5, minExp: 800, nameZh: '高科永續神樹', nameEn: 'NKUST Guardian Tree', icon: 'guardian' }
  ];
  let current = stages[0];
  let nextStage = stages[1];
  for (let i = 0; i < stages.length; i++) {
    if (exp >= stages[i].minExp) {
      current = stages[i];
      nextStage = stages[i + 1] || null;
    }
  }
  return {
    petName: user.petName || current.nameZh,
    exp,
    level: current.level,
    stageZh: current.nameZh,
    stageEn: current.nameEn,
    icon: current.icon,
    nextExp: nextStage ? nextStage.minExp : current.minExp,
    progressPct: nextStage
      ? Math.min(100, Math.round(((exp - current.minExp) / (nextStage.minExp - current.minExp)) * 100))
      : 100
  };
}

export function pickDailyTasksForUser(user, db, day = taipeiDayKey()) {
  const claimsKey = `${user.id}:${day}`;
  const claimedIds = new Set(db.dailyTaskClaims[claimsKey] || []);
  const isFirstDay = user.firstLoginDay === day;

  if (isFirstDay) {
    return [{
      ...FIRST_DAY_TASK,
      claimed: claimedIds.has(FIRST_DAY_TASK.id)
    }];
  }

  const seedStr = `${user.id}:${day}`;
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  const picked = DAILY_TASKS_POOL[hash % DAILY_TASKS_POOL.length];
  return [{
    ...picked,
    claimed: claimedIds.has(picked.id)
  }];
}

export function sanitizeUser(user) {
  const validAvatar = AVATAR_PRESETS.some((a) => a.id === user.avatar) ? user.avatar : 'otter';
  return {
    id: user.id,
    studentId: user.studentId,
    email: user.email,
    nickname: user.nickname,
    avatar: validAvatar,
    department: user.department || '',
    campus: user.campus || '',
    points: Number(user.points || 0),
    totalCarbon: Math.round(Number(user.totalCarbon || 0) * 100) / 100,
    firstLoginDay: user.firstLoginDay,
    pet: getUserPetInfo(user),
    createdAt: user.createdAt
  };
}
