import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {
  NKUST_CAMPUSES,
  NKUST_DEPARTMENTS,
  EMISSION_FACTORS,
  BUS_STATIONS,
  BUS_DESTINATIONS,
  PLATE_MACHINES,
  ROUTE_DISTANCES_KM,
  AVATAR_PRESETS,
  CONVENIENCE_STORES,
  NEWS_ITEMS,
  FIRST_DAY_TASK
} from './server/constants.js';
import {
  readDb,
  updateDb,
  taipeiDayKey,
  normalizeNkustAccount,
  validateNickname,
  hashSecret,
  verifySecret,
  sha256Hex,
  pickDailyTasksForUser,
  sanitizeUser,
  getUserPetInfo
} from './server/db.js';
import {
  generateAiAssistantReply,
  verifyPowerVideoWithAi,
  verifyDailyTaskWithAi
} from './server/ai.js';
import { sendVerificationEmail } from './server/mailer.js';

const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || '127.0.0.1';
const ROOT_DIR = path.resolve('c:/Users/王明政/Desktop/校園減碳集點');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const IMAGES_DIR = path.join(DIST_DIR, 'images');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp'
};

async function syncGeneratedImagesIfAvailable() {
  const brainDir = 'C:/Users/王明政/.gemini/antigravity/brain/f6154901-3d9e-4def-8d65-d6ed7550a59b';
  try {
    await fs.mkdir(IMAGES_DIR, { recursive: true });
    const entries = await fs.readdir(brainDir).catch(() => []);
    const prefixes = [
      ['hero_campus_', 'hero-campus.jpg'],
      ['beach_cleanup_', 'beach-cleanup.jpg'],
      ['about_campus_', 'about-campus.jpg'],
      ['scene_bus_', 'scene-bus.jpg'],
      ['scene_power_', 'scene-power.jpg'],
      ['scene_plate_', 'scene-plate.jpg'],
      ['tile_shop_', 'tile-shop.jpg'],
      ['tile_books_', 'tile-books.jpg']
    ];
    for (const [prefix, targetName] of prefixes) {
      const targetPath = path.join(IMAGES_DIR, targetName);
      const exists = await fs.access(targetPath).then(() => true).catch(() => false);
      if (exists) continue;
      const match = entries.find((f) => f.startsWith(prefix) && /\.(jpg|jpeg|png)$/i.test(f));
      if (match) {
        await fs.copyFile(path.join(brainDir, match), targetPath);
      }
    }
  } catch {}
}

function json(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req, maxBytes = 6 * 1024 * 1024) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) {
      const err = new Error('上傳資料過大，請縮小後再試。');
      err.status = 413;
      throw err;
    }
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    const err = new Error('JSON 格式錯誤');
    err.status = 400;
    throw err;
  }
}

function getBearerToken(req) {
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ')) return auth.slice(7).trim();
  return '';
}

async function requireAuth(req, db) {
  const token = getBearerToken(req);
  if (!token) return null;
  const now = Date.now();
  const sess = db.sessions.find((s) => s.token === token && s.expiresAt > now);
  if (!sess) return null;
  return db.users.find((u) => u.id === sess.userId) || null;
}

function calcBusDistance(originCampus, destinationName) {
  const direct = ROUTE_DISTANCES_KM[`${originCampus}->${destinationName}`];
  if (direct) return direct;
  const reverse = ROUTE_DISTANCES_KM[`${destinationName}->${originCampus}`];
  if (reverse) return reverse;
  return 8;
}

function resolvePlateMachine(rawInput) {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) return null;
  let code = trimmed.toUpperCase();
  const prefixMatch = /^NKUST-PLATE:(PLATE-M0[1-5])$/.exec(code);
  if (prefixMatch) code = prefixMatch[1];
  try {
    const u = new URL(trimmed);
    const param = (u.searchParams.get('machine') || '').toUpperCase();
    if (PLATE_MACHINES[param]) code = param;
  } catch {}
  return PLATE_MACHINES[code] || null;
}

async function handleApi(req, res, url) {
  const pathname = url.pathname;
  const method = req.method || 'GET';

  if (pathname === '/api/bootstrap' && method === 'GET') {
    const db = await readDb();
    const user = await requireAuth(req, db);
    return json(res, 200, {
      appNameZh: 'AI 校園個人碳排放',
      appNameEn: 'AI Campus Personal Carbon',
      campuses: NKUST_CAMPUSES,
      departments: NKUST_DEPARTMENTS,
      emissionFactors: EMISSION_FACTORS,
      busStations: BUS_STATIONS,
      busDestinations: BUS_DESTINATIONS,
      plateMachines: PLATE_MACHINES,
      avatars: AVATAR_PRESETS,
      stores: CONVENIENCE_STORES,
      news: NEWS_ITEMS,
      shopItems: db.shopItems,
      user: user ? sanitizeUser(user) : null
    });
  }

  // ---- AUTH ----
  if (pathname === '/api/auth/register' && method === 'POST') {
    const body = await readJsonBody(req);
    const acct = normalizeNkustAccount(body.account);
    if (!acct) {
      return json(res, 400, { error: '請輸入有效的高科大學號。' });
    }
    const password = String(body.password || '');
    if (password.length < 6 || password.length > 64) {
      return json(res, 400, { error: '密碼長度需為 6 至 64 個字元。' });
    }
    const nickCheck = validateNickname(body.nickname);
    if (!nickCheck.ok) {
      return json(res, 400, { error: nickCheck.error });
    }
    const securityQuestion = String(body.securityQuestion || '您最常前往的高科大校區是？').trim();
    const securityAnswer = String(body.securityAnswer || '').trim();
    if (securityAnswer.length < 1) {
      return json(res, 400, { error: '請設定忘記密碼安全問題的答案。' });
    }
    const avatar = AVATAR_PRESETS.some((a) => a.id === body.avatar) ? body.avatar : 'otter';
    const department = String(body.department || '').trim().slice(0, 40);
    const campus = String(body.campus || '').trim().slice(0, 20);

    const result = await updateDb((db) => {
      if (db.users.some((u) => u.studentId === acct.studentId)) {
        return { error: '此高科大學號已經註冊過，請直接登入或使用忘記密碼。', status: 409 };
      }
      const pw = hashSecret(password);
      const sq = hashSecret(securityAnswer.toLowerCase());
      const today = taipeiDayKey();
      const newUser = {
        id: `usr_${acct.studentId.toLowerCase()}_${crypto.randomBytes(3).toString('hex')}`,
        studentId: acct.studentId,
        email: acct.email,
        passwordSalt: pw.salt,
        passwordHash: pw.hash,
        securityQuestion,
        securityAnswerSalt: sq.salt,
        securityAnswerHash: sq.hash,
        nickname: nickCheck.nickname,
        avatar,
        department,
        campus,
        points: 0,
        totalCarbon: 0,
        firstLoginDay: today,
        petName: '小綠芽',
        petExp: 0,
        createdAt: new Date().toISOString()
      };
      db.users.push(newUser);
      const token = crypto.randomBytes(24).toString('hex');
      db.sessions.push({
        token,
        userId: newUser.id,
        createdAt: Date.now(),
        expiresAt: Date.now() + 7 * 86400 * 1000
      });
      return { token, user: sanitizeUser(newUser), status: 201 };
    });
    if (result.error) return json(res, result.status, { error: result.error });
    return json(res, 201, { token: result.token, user: result.user });
  }

  if (pathname === '/api/auth/login' && method === 'POST') {
    const body = await readJsonBody(req);
    const acct = normalizeNkustAccount(body.account);
    if (!acct) {
      return json(res, 400, { error: '請輸入高科大學號或 @nkust.edu.tw 信箱。' });
    }
    const password = String(body.password || '');
    if (!password) return json(res, 400, { error: '請輸入密碼。' });

    const result = await updateDb((db) => {
      const found = db.users.find((u) => u.studentId === acct.studentId);
      if (!found || !verifySecret(password, found.passwordSalt, found.passwordHash)) {
        return { error: '學號或密碼錯誤。', status: 401 };
      }
      const token = crypto.randomBytes(24).toString('hex');
      db.sessions = db.sessions.filter((s) => s.expiresAt > Date.now());
      db.sessions.push({
        token,
        userId: found.id,
        createdAt: Date.now(),
        expiresAt: Date.now() + 7 * 86400 * 1000
      });
      return { token, user: sanitizeUser(found), status: 200 };
    });
    if (result.error) return json(res, result.status, { error: result.error });
    return json(res, 200, { token: result.token, user: result.user });
  }

  if (pathname === '/api/auth/logout' && method === 'POST') {
    const token = getBearerToken(req);
    if (token) {
      await updateDb((db) => {
        db.sessions = db.sessions.filter((s) => s.token !== token);
      });
    }
    return json(res, 200, { ok: true });
  }

  if (pathname === '/api/auth/forgot/request' && method === 'POST') {
    const body = await readJsonBody(req);
    const acct = normalizeNkustAccount(body.account);
    if (!acct) return json(res, 400, { error: '請輸入有效的高科大學號。' });

    const prep = await updateDb((db) => {
      const user = db.users.find((u) => u.studentId === acct.studentId);
      if (!user) return { error: '查無此高科大學號帳號，請先註冊。', status: 404 };
      const existing = db.resetCodes.find((r) => r.studentId === acct.studentId);
      if (existing && existing.lastSentAt && Date.now() - existing.lastSentAt < 60 * 1000) {
        const waitSec = Math.ceil((60 * 1000 - (Date.now() - existing.lastSentAt)) / 1000);
        return { error: `請於 ${waitSec} 秒後再重新取得驗證碼。`, status: 429 };
      }
      const code = String(crypto.randomInt(100000, 999999));
      db.resetCodes = db.resetCodes.filter((r) => r.studentId !== acct.studentId);
      db.resetCodes.push({
        studentId: acct.studentId,
        code,
        attempts: 0,
        lastSentAt: Date.now(),
        expiresAt: Date.now() + 10 * 60 * 1000
      });
      return {
        status: 200,
        email: user.email,
        studentId: user.studentId,
        securityQuestion: user.securityQuestion,
        code
      };
    });
    if (prep.error) return json(res, prep.status, { error: prep.error });

    let mailResult = { sent: false, channel: 'unconfigured' };
    try {
      mailResult = await sendVerificationEmail({
        to: prep.email,
        studentId: prep.studentId,
        code: prep.code
      });
    } catch {
      mailResult = { sent: false, channel: 'error' };
    }

    return json(res, 200, {
      ok: true,
      email: prep.email,
      securityQuestion: prep.securityQuestion,
      mailSent: mailResult.sent,
      mailChannel: mailResult.channel,
      verificationCode: mailResult.sent ? undefined : prep.code,
      expiresInSeconds: 600
    });
  }

  if (pathname === '/api/auth/forgot/verify' && method === 'POST') {
    const body = await readJsonBody(req);
    const acct = normalizeNkustAccount(body.account);
    if (!acct) return json(res, 400, { error: '請輸入有效的高科大學號。' });
    const code = String(body.resetCode || '').trim();
    const answer = String(body.securityAnswer || '').trim().toLowerCase();

    const resData = await updateDb((db) => {
      const user = db.users.find((u) => u.studentId === acct.studentId);
      if (!user) return { error: '查無此帳號。', status: 404 };
      const codeEntry = db.resetCodes.find((r) => r.studentId === acct.studentId);
      if (code && codeEntry) {
        if (codeEntry.expiresAt <= Date.now()) {
          return { error: '驗證碼已過期，請重新取得。', status: 400 };
        }
        if ((codeEntry.attempts || 0) >= 5) {
          return { error: '驗證錯誤次數過多，請重新取得驗證碼。', status: 429 };
        }
        if (codeEntry.code === code) {
          codeEntry.verified = true;
          return { status: 200, ok: true };
        }
        codeEntry.attempts = (codeEntry.attempts || 0) + 1;
        return { error: '驗證碼不正確。', status: 400 };
      }
      if (answer && verifySecret(answer, user.securityAnswerSalt, user.securityAnswerHash)) {
        return { status: 200, ok: true };
      }
      return { error: '驗證碼或安全問題答案不正確。', status: 400 };
    });
    if (resData.error) return json(res, resData.status, { error: resData.error });
    return json(res, 200, { ok: true });
  }

  if (pathname === '/api/auth/forgot/reset' && method === 'POST') {
    const body = await readJsonBody(req);
    const acct = normalizeNkustAccount(body.account);
    if (!acct) return json(res, 400, { error: '請輸入有效的高科大學號。' });
    const newPassword = String(body.newPassword || '');
    if (newPassword.length < 6 || newPassword.length > 64) {
      return json(res, 400, { error: '新密碼長度需為 6 至 64 個字元。' });
    }
    const answer = String(body.securityAnswer || '').trim().toLowerCase();
    const code = String(body.resetCode || '').trim();

    const resData = await updateDb((db) => {
      const user = db.users.find((u) => u.studentId === acct.studentId);
      if (!user) return { error: '查無此帳號。', status: 404 };
      const answerOk = answer && verifySecret(answer, user.securityAnswerSalt, user.securityAnswerHash);
      const codeEntry = db.resetCodes.find((r) => r.studentId === acct.studentId);
      let codeOk = false;
      if (codeEntry && codeEntry.expiresAt > Date.now() && (codeEntry.attempts || 0) < 5) {
        if (codeEntry.code === code) {
          codeOk = true;
        } else if (code) {
          codeEntry.attempts = (codeEntry.attempts || 0) + 1;
        }
      }
      if (!answerOk && !codeOk) {
        return { error: '驗證碼或安全問題答案錯誤或已過期。', status: 400 };
      }
      const pw = hashSecret(newPassword);
      user.passwordSalt = pw.salt;
      user.passwordHash = pw.hash;
      db.resetCodes = db.resetCodes.filter((r) => r.studentId !== acct.studentId);
      return { status: 200, ok: true };
    });
    if (resData.error) return json(res, resData.status, { error: resData.error });
    return json(res, 200, { ok: true });
  }

  // ---- REAL-WORLD PHYSICAL PLATE MACHINE AI WEBHOOK ----
  if (pathname === '/api/machine/plate/verdict' && method === 'POST') {
    const body = await readJsonBody(req);
    const requiredKey = process.env.PLATE_MACHINE_KEY || '';
    if (requiredKey && body.machineKey !== requiredKey) {
      return json(res, 403, { error: 'Invalid machine key' });
    }
    const machineId = String(body.machineId || '').trim().toUpperCase();
    const sessionId = String(body.sessionId || '').trim();
    const success = Boolean(body.success);
    const message = String(body.message || (success ? '實體機台 AI 辨識成功：確認投入可重複使用環保餐盤。' : '實體機台 AI 辨識未通過：未偵測到合格環保餐盤。')).trim();

    const resData = await updateDb((db) => {
      let sess = null;
      if (sessionId) {
        sess = db.plateSessions.find((s) => s.id === sessionId);
      } else if (machineId) {
        const waiting = db.plateSessions
          .filter((s) => s.machineId === machineId && s.status === 'waiting' && s.expiresAt > Date.now())
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        sess = waiting[0] || null;
      }
      if (!sess) return { error: '找不到對應的待辨識投遞連線，請先掃描機器 QR Code。', status: 404 };
      if (sess.status !== 'waiting') {
        return { error: '此筆投遞已完成判定。', status: 409 };
      }

      if (!success) {
        sess.status = 'failed';
        sess.message = message;
        sess.resolvedAt = new Date().toISOString();
        return { status: 200, session: sess };
      }

      const today = taipeiDayKey();
      const myPlates = db.actions.filter(
        (a) => a.userId === sess.userId && a.type === 'plate' && a.day === today
      );
      if (myPlates.length >= 2) {
        sess.status = 'failed';
        sess.message = '今日餐盤使用已達 2 次上限，未再發放點數。';
        sess.resolvedAt = new Date().toISOString();
        return { status: 200, session: sess };
      }

      const carbonSaved = EMISSION_FACTORS.paperBentoBox;
      const pointsEarned = 25;
      const user = db.users.find((u) => u.id === sess.userId);
      if (!user) return { error: '使用者不存在', status: 404 };

      const act = {
        id: `act_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
        userId: user.id,
        type: 'plate',
        stationOrRoute: sess.machineName,
        destination: sess.campus,
        distanceKm: 0,
        day: today,
        carbonSaved,
        pointsEarned,
        metadata: { machineId: sess.machineId, sessionId: sess.id, aiMessage: message },
        createdAt: new Date().toISOString()
      };
      db.actions.push(act);
      user.points += pointsEarned;
      user.totalCarbon = Math.round((user.totalCarbon + carbonSaved) * 100) / 100;
      user.petExp = (user.petExp || 0) + pointsEarned;

      sess.status = 'success';
      sess.message = message;
      sess.pointsEarned = pointsEarned;
      sess.carbonSaved = carbonSaved;
      sess.resolvedAt = new Date().toISOString();
      return { status: 200, session: sess, action: act };
    });
    if (resData.error) return json(res, resData.status, { error: resData.error });
    return json(res, 200, resData);
  }

  // ---- SUPPORT FORM (Public) ----
  if (pathname === '/api/support' && method === 'POST') {
    const body = await readJsonBody(req);
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const category = String(body.category || '一般諮詢').trim();
    const message = String(body.message || '').trim();
    if (!name || !email || !message) {
      return json(res, 400, { error: '請完整填寫姓名、聯絡信箱與問題說明。' });
    }
    const ticket = await updateDb((db) => {
      const item = {
        id: `tkt_${Date.now()}`,
        name: name.slice(0, 40),
        email: email.slice(0, 80),
        category: category.slice(0, 30),
        message: message.slice(0, 1000),
        createdAt: new Date().toISOString()
      };
      db.supportTickets.push(item);
      return item;
    });
    return json(res, 201, { ok: true, ticketId: ticket.id });
  }

  // ---- PROTECTED ROUTES ----
  const dbSnapshot = await readDb();
  const currentUser = await requireAuth(req, dbSnapshot);
  if (!currentUser) {
    return json(res, 401, { error: '請先登入高科大學號帳號後再使用此功能。' });
  }

  // Profile
  if (pathname === '/api/profile' && method === 'GET') {
    return json(res, 200, { user: sanitizeUser(currentUser) });
  }

  if (pathname === '/api/profile' && method === 'PATCH') {
    const body = await readJsonBody(req);
    const resData = await updateDb((db) => {
      const u = db.users.find((x) => x.id === currentUser.id);
      if (!u) return { error: '帳號不存在', status: 404 };
      if (body.nickname !== undefined) {
        const check = validateNickname(body.nickname);
        if (!check.ok) return { error: check.error, status: 400 };
        u.nickname = check.nickname;
      }
      if (body.avatar !== undefined) {
        if (!AVATAR_PRESETS.some((a) => a.id === body.avatar)) {
          return { error: '無效的頭像選項', status: 400 };
        }
        u.avatar = body.avatar;
      }
      if (body.department !== undefined) u.department = String(body.department).trim().slice(0, 40);
      if (body.campus !== undefined) u.campus = String(body.campus).trim().slice(0, 20);
      if (body.petName !== undefined) {
        const pn = String(body.petName).trim();
        if (pn.length >= 1 && pn.length <= 12) u.petName = pn;
      }
      return { status: 200, user: sanitizeUser(u) };
    });
    if (resData.error) return json(res, resData.status, { error: resData.error });
    return json(res, 200, { user: resData.user });
  }

  if (pathname === '/api/profile/password' && method === 'POST') {
    const body = await readJsonBody(req);
    const oldPassword = String(body.oldPassword || '');
    const newPassword = String(body.newPassword || '');
    if (newPassword.length < 6 || newPassword.length > 64) {
      return json(res, 400, { error: '新密碼長度需為 6 至 64 個字元。' });
    }
    const resData = await updateDb((db) => {
      const u = db.users.find((x) => x.id === currentUser.id);
      if (!u || !verifySecret(oldPassword, u.passwordSalt, u.passwordHash)) {
        return { error: '目前密碼不正確。', status: 400 };
      }
      const pw = hashSecret(newPassword);
      u.passwordSalt = pw.salt;
      u.passwordHash = pw.hash;
      return { status: 200, ok: true };
    });
    if (resData.error) return json(res, resData.status, { error: resData.error });
    return json(res, 200, { ok: true });
  }

  if (pathname === '/api/profile' && method === 'DELETE') {
    const body = await readJsonBody(req);
    const confirm = String(body.confirmText || '').trim().toUpperCase();
    if (confirm !== 'DELETE' && confirm !== currentUser.studentId) {
      return json(res, 400, { error: `請輸入 DELETE 或您的學號 ${currentUser.studentId} 以確認刪除帳號。` });
    }
    await updateDb((db) => {
      db.users = db.users.filter((u) => u.id !== currentUser.id);
      db.sessions = db.sessions.filter((s) => s.userId !== currentUser.id);
      db.actions = db.actions.filter((a) => a.userId !== currentUser.id);
      db.friendships = db.friendships.filter(
        (f) => f.userId !== currentUser.id && f.friendUserId !== currentUser.id
      );
      db.communityPosts = db.communityPosts.filter((p) => p.userId !== currentUser.id);
      db.communityComments = db.communityComments.filter((c) => c.userId !== currentUser.id);
      db.books = db.books.filter((b) => b.userId !== currentUser.id);
      db.aiMessages = db.aiMessages.filter((m) => m.userId !== currentUser.id);
      db.shopOrders = db.shopOrders.filter((o) => o.userId !== currentUser.id);
      db.plateSessions = db.plateSessions.filter((s) => s.userId !== currentUser.id);
    });
    return json(res, 200, { ok: true });
  }

  // ---- ENERGY STATUS & ACTIONS ----
  if (pathname === '/api/energy/status' && method === 'GET') {
    const today = taipeiDayKey();
    const myToday = dbSnapshot.actions.filter((a) => a.userId === currentUser.id && a.day === today);
    const busCount = myToday.filter((a) => a.type === 'bus').length;
    const powerCount = myToday.filter((a) => a.type === 'power').length;
    const plateActions = myToday.filter((a) => a.type === 'plate');

    return json(res, 200, {
      day: today,
      limits: {
        bus: { used: busCount, max: 2 },
        power: { used: powerCount, max: 1 },
        plate: { used: plateActions.length, max: 2 }
      },
      recentEnergyActions: dbSnapshot.actions
        .filter((a) => a.userId === currentUser.id && ['bus', 'power', 'plate'].includes(a.type))
        .slice(-10)
        .reverse()
    });
  }

  if (pathname === '/api/energy/bus' && method === 'POST') {
    const body = await readJsonBody(req);
    const rawCode = String(body.stationCode || '').trim().toUpperCase();
    const matchedEntry = Object.entries(BUS_STATIONS).find(
      ([k, v]) => k === rawCode || v.code === rawCode
    );
    if (!matchedEntry) {
      return json(res, 400, { error: '無效的校車 QR Code 或據點代碼。' });
    }
    const station = matchedEntry[1];
    const destObj = BUS_DESTINATIONS.find((d) => d.id === body.destinationId || d.nameZh === body.destinationId);
    if (!destObj) {
      return json(res, 400, { error: '請選擇下車目的地。' });
    }
    const customKm = Number(body.customKm);
    const distanceKm = Number.isFinite(customKm) && customKm >= 1 && customKm <= 60
      ? Math.round(customKm * 10) / 10
      : calcBusDistance(station.originCampus, destObj.nameZh);
    const carbonSaved = Math.max(0.15, Math.round(distanceKm * (EMISSION_FACTORS.carPerPkm - EMISSION_FACTORS.busPerPkm) * 100) / 100);
    const pointsEarned = Math.min(45, Math.max(15, Math.round(distanceKm * 2)));

    const result = await updateDb((db) => {
      const today = taipeiDayKey();
      const todayBus = db.actions.filter(
        (a) => a.userId === currentUser.id && a.type === 'bus' && a.day === today
      );
      if (todayBus.length >= 2) {
        return { error: '校車搭乘每日上限為 2 次，今天已達上限。', status: 400 };
      }
      const user = db.users.find((u) => u.id === currentUser.id);
      const act = {
        id: `act_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
        userId: currentUser.id,
        type: 'bus',
        stationOrRoute: `${station.originCampus} → ${destObj.nameZh}`,
        destination: destObj.nameZh,
        distanceKm,
        day: today,
        carbonSaved,
        pointsEarned,
        metadata: { stationCode: station.code },
        createdAt: new Date().toISOString()
      };
      db.actions.push(act);
      user.points += pointsEarned;
      user.totalCarbon = Math.round((user.totalCarbon + carbonSaved) * 100) / 100;
      user.petExp = (user.petExp || 0) + pointsEarned;
      return { status: 201, action: act, user: sanitizeUser(user) };
    });
    if (result.error) return json(res, result.status, { error: result.error });
    return json(res, 201, result);
  }

  if (pathname === '/api/energy/power' && method === 'POST') {
    const body = await readJsonBody(req);
    const campus = String(body.campus || '').trim();
    const roomCode = String(body.roomCode || '').trim().toUpperCase();
    const verificationCode = String(body.verificationCode || '').trim().toUpperCase();
    const durationSec = Number(body.durationSec || 0);
    const videoBase64 = String(body.videoBase64 || '');
    const snapshotBase64 = String(body.snapshotBase64 || '');
    const isSimulatedEnv = Boolean(body.simulatedNoCamera);

    if (!campus || !/^[A-Z0-9-]{2,12}$/.test(roomCode)) {
      return json(res, 400, { error: '請選擇校區並輸入有效的教室編號。' });
    }
    if (!verificationCode) {
      return json(res, 400, { error: '缺少動態驗證碼，請重新產生。' });
    }
    if (!isSimulatedEnv && (!videoBase64 || durationSec < 2 || durationSec > 10)) {
      return json(res, 400, { error: '請透過即時相機錄製約 3 秒影片。' });
    }

    const mediaHash = sha256Hex(isSimulatedEnv ? `SIM:${currentUser.id}:${taipeiDayKey()}:${roomCode}` : videoBase64);

    const todayPre = taipeiDayKey();
    const preUserToday = dbSnapshot.actions.filter(
      (a) => a.userId === currentUser.id && a.type === 'power' && a.day === todayPre
    );
    if (preUserToday.length >= 1) {
      return json(res, 400, { error: '室內省電每日限領取 1 次，您今天已經完成認證。' });
    }
    if (!isSimulatedEnv && dbSnapshot.antiCheatLogs.some((l) => l.mediaHash === mediaHash)) {
      return json(res, 400, { error: '偵測到此影片曾被上傳使用，請重新即時拍攝。' });
    }
    const thirtyMinAgo = Date.now() - 30 * 60 * 1000;
    const roomLocked = dbSnapshot.antiCheatLogs.find(
      (l) =>
        l.type === 'power' &&
        l.day === todayPre &&
        l.campus === campus &&
        l.roomCode === roomCode &&
        new Date(l.createdAt).getTime() > thirtyMinAgo
    );
    if (roomLocked) {
      return json(res, 409, {
        error: `${campus} ${roomCode} 教室在 30 分鐘內已有同學完成省電認證，請勿重複拍攝同一教室。`
      });
    }

    const aiCheck = await verifyPowerVideoWithAi({ roomCode, campus, verificationCode, snapshotBase64 });
    if (!aiCheck.approved) {
      return json(res, 400, { error: `AI 判斷未通過：${aiCheck.reason}` });
    }

    const kwhSaved = 2.5;
    const carbonSaved = Math.round(kwhSaved * EMISSION_FACTORS.electricityPerKwh * 100) / 100;
    const pointsEarned = 35;

    const result = await updateDb((db) => {
      const today = taipeiDayKey();
      const user = db.users.find((u) => u.id === currentUser.id);
      const act = {
        id: `act_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
        userId: currentUser.id,
        type: 'power',
        stationOrRoute: `${campus} ${roomCode} 教室`,
        destination: campus,
        distanceKm: 0,
        day: today,
        carbonSaved,
        pointsEarned,
        metadata: {
          roomCode,
          kwhSaved,
          verificationCode,
          aiReason: aiCheck.reason,
          acTip: aiCheck.acTip,
          provider: aiCheck.provider
        },
        createdAt: new Date().toISOString()
      };
      db.actions.push(act);
      db.antiCheatLogs.push({
        id: `ac_${Date.now()}`,
        type: 'power',
        campus,
        roomCode,
        mediaHash,
        userId: currentUser.id,
        day: today,
        createdAt: new Date().toISOString()
      });
      user.points += pointsEarned;
      user.totalCarbon = Math.round((user.totalCarbon + carbonSaved) * 100) / 100;
      user.petExp = (user.petExp || 0) + pointsEarned;
      return { status: 201, action: act, ai: aiCheck, user: sanitizeUser(user) };
    });
    return json(res, 201, result);
  }

  // ---- PLATE MACHINE QR SESSION ----
  if (pathname === '/api/energy/plate/session' && method === 'POST') {
    const body = await readJsonBody(req);
    const machine = resolvePlateMachine(body.qrPayload);
    if (!machine) {
      return json(res, 400, { error: '無效的餐盤機專屬 QR Code，請掃描實體機器上的 QR Code（如 PLATE-M01）。' });
    }

    const resData = await updateDb((db) => {
      const today = taipeiDayKey();
      const myPlates = db.actions.filter(
        (a) => a.userId === currentUser.id && a.type === 'plate' && a.day === today
      );
      if (myPlates.length >= 2) {
        return { error: '餐盤使用每日上限為 2 次，您今天已領滿。', status: 400 };
      }

      // Cancel old waiting sessions for this user
      db.plateSessions.forEach((s) => {
        if (s.userId === currentUser.id && s.status === 'waiting') {
          s.status = 'cancelled';
        }
      });

      const session = {
        id: `PS-${crypto.randomInt(100000, 999999)}`,
        userId: currentUser.id,
        machineId: machine.code,
        machineName: machine.nameZh,
        campus: machine.campus,
        status: 'waiting',
        message: '已連線至實體餐盤辨識機，請將餐盤投入感應區等待 AI 判斷。',
        pointsEarned: 0,
        carbonSaved: 0,
        createdAt: new Date().toISOString(),
        expiresAt: Date.now() + 5 * 60 * 1000
      };
      db.plateSessions.push(session);
      return { status: 201, session };
    });
    if (resData.error) return json(res, resData.status, { error: resData.error });
    return json(res, 201, resData);
  }

  if (pathname.startsWith('/api/energy/plate/session/') && method === 'GET') {
    const sessionId = decodeURIComponent(pathname.split('/').pop() || '');
    const sess = dbSnapshot.plateSessions.find(
      (s) => s.id === sessionId && s.userId === currentUser.id
    );
    if (!sess) return json(res, 404, { error: '找不到餐盤投遞連線。' });
    if (sess.status === 'waiting' && sess.expiresAt <= Date.now()) {
      await updateDb((db) => {
        const target = db.plateSessions.find((s) => s.id === sessionId);
        if (target && target.status === 'waiting') {
          target.status = 'failed';
          target.message = '實體機台等待逾時，請重新掃描 QR Code 並投入餐盤。';
        }
      });
      return json(res, 200, {
        session: { ...sess, status: 'failed', message: '實體機台等待逾時，請重新掃描 QR Code 並投入餐盤。' },
        user: sanitizeUser(currentUser)
      });
    }
    return json(res, 200, { session: sess, user: sanitizeUser(currentUser) });
  }

  // ---- DAILY TASKS (1 task/day verified by AI) & RECORDS & PET ----
  if (pathname === '/api/tasks' && method === 'GET') {
    const today = taipeiDayKey();
    const tasks = pickDailyTasksForUser(currentUser, dbSnapshot, today);
    return json(res, 200, { day: today, tasks });
  }

  if (pathname === '/api/tasks/verify' && method === 'POST') {
    const body = await readJsonBody(req);
    const taskId = String(body.taskId || '').trim();
    const proofText = String(body.proofText || '').trim();
    const imageBase64 = String(body.imageBase64 || '');
    const imageMime = imageBase64.startsWith('data:')
      ? imageBase64.slice(5, imageBase64.indexOf(';'))
      : 'image/jpeg';

    const today = taipeiDayKey();
    const tasksPre = pickDailyTasksForUser(currentUser, dbSnapshot, today);
    const task = tasksPre.find((t) => t.id === taskId);
    if (!task) return json(res, 404, { error: '找不到今日任務。' });
    if (task.claimed) return json(res, 400, { error: '今日任務已完成。' });

    const aiVerdict = await verifyDailyTaskWithAi({ task, proofText, imageBase64, imageMime });
    if (!aiVerdict.completed) {
      return json(res, 400, { error: aiVerdict.reason, ai: aiVerdict });
    }

    const resData = await updateDb((db) => {
      const user = db.users.find((u) => u.id === currentUser.id);
      const key = `${user.id}:${today}`;
      if (!db.dailyTaskClaims[key]) db.dailyTaskClaims[key] = [];
      if (db.dailyTaskClaims[key].includes(task.id)) {
        return { error: '今日任務已完成。', status: 400 };
      }
      db.dailyTaskClaims[key].push(task.id);
      if (task.id === FIRST_DAY_TASK.id) {
        db.firstDayAiAsked[user.id] = true;
      }
      const act = {
        id: `act_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
        userId: user.id,
        type: 'task',
        stationOrRoute: task.titleZh,
        destination: '每日任務',
        distanceKm: 0,
        day: today,
        carbonSaved: task.carbon,
        pointsEarned: task.points,
        metadata: { taskId: task.id, aiReason: aiVerdict.reason },
        createdAt: new Date().toISOString()
      };
      db.actions.push(act);
      user.points += task.points;
      user.totalCarbon = Math.round((user.totalCarbon + task.carbon) * 100) / 100;
      user.petExp = (user.petExp || 0) + task.points;
      return { status: 201, task, action: act, ai: aiVerdict, user: sanitizeUser(user) };
    });
    if (resData.error) return json(res, resData.status, { error: resData.error });
    return json(res, 201, resData);
  }

  if (pathname === '/api/records' && method === 'GET') {
    const range = url.searchParams.get('range') || '7d';
    const typeFilter = url.searchParams.get('type') || 'all';
    const daysCount = range === '90d' ? 90 : range === '30d' ? 30 : 7;
    const today = taipeiDayKey();
    const cutoffDate = new Date(Date.now() - (daysCount - 1) * 86400 * 1000);
    const cutoffDay = taipeiDayKey(cutoffDate);

    const allUserActions = dbSnapshot.actions.filter((a) => a.userId === currentUser.id);
    const todayActions = allUserActions.filter((a) => a.day === today);
    const rangeActions = allUserActions
      .filter((a) => a.day >= cutoffDay && (typeFilter === 'all' || a.type === typeFilter))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const recent7Days = Array.from({ length: 7 }, (_, i) => {
      const d = taipeiDayKey(new Date(Date.now() - (6 - i) * 86400 * 1000));
      const dayItems = allUserActions.filter((a) => a.day === d);
      return {
        day: d,
        carbon: Math.round(dayItems.reduce((s, x) => s + x.carbonSaved, 0) * 100) / 100,
        points: dayItems.reduce((s, x) => s + x.pointsEarned, 0)
      };
    });

    const breakdown = { bus: 0, power: 0, plate: 0, task: 0 };
    for (const a of rangeActions) {
      if (breakdown[a.type] !== undefined) breakdown[a.type]++;
    }

    return json(res, 200, {
      today,
      todaySummary: {
        count: todayActions.length,
        points: todayActions.reduce((s, x) => s + x.pointsEarned, 0),
        carbon: Math.round(todayActions.reduce((s, x) => s + x.carbonSaved, 0) * 100) / 100,
        actions: todayActions
      },
      rangeSummary: {
        count: rangeActions.length,
        points: rangeActions.reduce((s, x) => s + x.pointsEarned, 0),
        carbon: Math.round(rangeActions.reduce((s, x) => s + x.carbonSaved, 0) * 100) / 100
      },
      recent7Days,
      breakdown,
      records: rangeActions,
      pet: getUserPetInfo(currentUser)
    });
  }

  if (pathname === '/api/pet/interact' && method === 'POST') {
    const resData = await updateDb((db) => {
      const u = db.users.find((x) => x.id === currentUser.id);
      const today = taipeiDayKey();
      if (u.lastPetWaterDay === today) {
        return { error: '今天已經幫小樹苗灌溉過能量，明天再來。', status: 400 };
      }
      u.lastPetWaterDay = today;
      u.petExp = (u.petExp || 0) + 10;
      return { status: 200, pet: getUserPetInfo(u), user: sanitizeUser(u) };
    });
    if (resData.error) return json(res, resData.status, { error: resData.error });
    return json(res, 200, resData);
  }

  // ---- COMMUNITY ----
  if (pathname === '/api/community' && method === 'GET') {
    const userMap = new Map(dbSnapshot.users.map((u) => [u.id, u]));
    const friendIds = new Set(
      dbSnapshot.friendships.filter((f) => f.userId === currentUser.id).map((f) => f.friendUserId)
    );
    const friends = Array.from(friendIds)
      .map((fid) => userMap.get(fid))
      .filter(Boolean)
      .map((u) => ({
        id: u.id,
        studentId: u.studentId,
        nickname: u.nickname,
        avatar: u.avatar,
        department: u.department,
        campus: u.campus,
        totalCarbon: u.totalCarbon,
        points: u.points
      }));

    const posts = dbSnapshot.communityPosts
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((p) => {
        const author = userMap.get(p.userId);
        const comments = dbSnapshot.communityComments
          .filter((c) => c.postId === p.id)
          .map((c) => {
            const ca = userMap.get(c.userId);
            return {
              id: c.id,
              userId: c.userId,
              isMine: c.userId === currentUser.id,
              authorNickname: ca ? ca.nickname : '高科同學',
              authorAvatar: ca ? ca.avatar : 'otter',
              content: c.content,
              createdAt: c.createdAt
            };
          });
        return {
          id: p.id,
          userId: p.userId,
          isMine: p.userId === currentUser.id,
          authorNickname: author ? author.nickname : '高科同學',
          authorAvatar: author ? author.avatar : 'otter',
          authorCampus: author ? author.campus : '',
          tag: p.tag,
          content: p.content,
          imageDataUrl: p.imageDataUrl || '',
          likesCount: (p.likes || []).length,
          likedByMe: (p.likes || []).includes(currentUser.id),
          comments,
          createdAt: p.createdAt
        };
      });

    const deptMap = new Map();
    const campusMap = new Map();
    for (const u of dbSnapshot.users) {
      const dept = u.department || '未填寫系所';
      const camp = u.campus || '未填寫校區';
      deptMap.set(dept, Math.round(((deptMap.get(dept) || 0) + u.totalCarbon) * 100) / 100);
      campusMap.set(camp, Math.round(((campusMap.get(camp) || 0) + u.totalCarbon) * 100) / 100);
    }
    const departmentBoard = Array.from(deptMap.entries())
      .map(([name, carbon]) => ({ name, carbon }))
      .sort((a, b) => b.carbon - a.carbon);
    const campusBoard = Array.from(campusMap.entries())
      .map(([name, carbon]) => ({ name, carbon }))
      .sort((a, b) => b.carbon - a.carbon);
    const friendBoard = [currentUser, ...friends.map((f) => userMap.get(f.id)).filter(Boolean)]
      .map((u) => ({
        id: u.id,
        nickname: u.nickname,
        avatar: u.avatar,
        isMe: u.id === currentUser.id,
        carbon: u.totalCarbon
      }))
      .sort((a, b) => b.carbon - a.carbon);

    return json(res, 200, {
      friends,
      posts,
      leaderboards: {
        departments: departmentBoard,
        campuses: campusBoard,
        friends: friendBoard
      }
    });
  }

  if (pathname === '/api/community/friends' && method === 'POST') {
    const body = await readJsonBody(req);
    const acct = normalizeNkustAccount(body.studentId);
    if (!acct) return json(res, 400, { error: '請輸入有效的高科大學號。' });
    const resData = await updateDb((db) => {
      const target = db.users.find((u) => u.studentId === acct.studentId);
      if (!target) return { error: '找不到此學號的註冊同學。', status: 404 };
      if (target.id === currentUser.id) return { error: '不能將自己加為好友。', status: 400 };
      const exists = db.friendships.some(
        (f) => f.userId === currentUser.id && f.friendUserId === target.id
      );
      if (exists) return { error: `${target.nickname} 已經在您的好友名單中。`, status: 409 };
      const now = new Date().toISOString();
      db.friendships.push({
        id: `fr_${Date.now()}_a`,
        userId: currentUser.id,
        friendUserId: target.id,
        createdAt: now
      });
      db.friendships.push({
        id: `fr_${Date.now()}_b`,
        userId: target.id,
        friendUserId: currentUser.id,
        createdAt: now
      });
      return { status: 201, nickname: target.nickname };
    });
    if (resData.error) return json(res, resData.status, { error: resData.error });
    return json(res, 201, resData);
  }

  if (pathname.startsWith('/api/community/friends/') && method === 'DELETE') {
    const friendId = decodeURIComponent(pathname.split('/').pop() || '');
    await updateDb((db) => {
      db.friendships = db.friendships.filter(
        (f) =>
          !(f.userId === currentUser.id && f.friendUserId === friendId) &&
          !(f.userId === friendId && f.friendUserId === currentUser.id)
      );
    });
    return json(res, 200, { ok: true });
  }

  if (pathname === '/api/community/posts' && method === 'POST') {
    const body = await readJsonBody(req);
    const content = String(body.content || '').trim();
    const tag = String(body.tag || '日常減碳').trim().slice(0, 20);
    const imageDataUrl = String(body.imageDataUrl || '');
    if (!content) return json(res, 400, { error: '請輸入動態內容。' });
    if (imageDataUrl && !imageDataUrl.startsWith('data:image/')) {
      return json(res, 400, { error: '圖片格式不正確。' });
    }
    const post = await updateDb((db) => {
      const p = {
        id: `post_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
        userId: currentUser.id,
        tag,
        content: content.slice(0, 600),
        imageDataUrl: imageDataUrl.slice(0, 2 * 1024 * 1024),
        likes: [],
        createdAt: new Date().toISOString()
      };
      db.communityPosts.push(p);
      return p;
    });
    return json(res, 201, { post });
  }

  if (pathname.match(/^\/api\/community\/posts\/[^/]+$/) && method === 'DELETE') {
    const postId = decodeURIComponent(pathname.split('/').pop() || '');
    const resData = await updateDb((db) => {
      const post = db.communityPosts.find((p) => p.id === postId);
      if (!post) return { error: '找不到此貼文', status: 404 };
      if (post.userId !== currentUser.id) return { error: '僅能刪除自己發布的動態', status: 403 };
      db.communityPosts = db.communityPosts.filter((p) => p.id !== postId);
      db.communityComments = db.communityComments.filter((c) => c.postId !== postId);
      return { status: 200, ok: true };
    });
    if (resData.error) return json(res, resData.status, { error: resData.error });
    return json(res, 200, { ok: true });
  }

  if (pathname.match(/^\/api\/community\/posts\/[^/]+\/like$/) && method === 'POST') {
    const postId = decodeURIComponent(pathname.split('/')[4] || '');
    const resData = await updateDb((db) => {
      const post = db.communityPosts.find((p) => p.id === postId);
      if (!post) return { error: '找不到貼文', status: 404 };
      post.likes = post.likes || [];
      if (post.likes.includes(currentUser.id)) {
        post.likes = post.likes.filter((id) => id !== currentUser.id);
      } else {
        post.likes.push(currentUser.id);
      }
      return { status: 200, likesCount: post.likes.length };
    });
    if (resData.error) return json(res, resData.status, { error: resData.error });
    return json(res, 200, resData);
  }

  if (pathname.match(/^\/api\/community\/posts\/[^/]+\/comments$/) && method === 'POST') {
    const postId = decodeURIComponent(pathname.split('/')[4] || '');
    const body = await readJsonBody(req);
    const content = String(body.content || '').trim();
    if (!content) return json(res, 400, { error: '請輸入留言內容。' });
    const resData = await updateDb((db) => {
      const post = db.communityPosts.find((p) => p.id === postId);
      if (!post) return { error: '找不到貼文', status: 404 };
      const c = {
        id: `cmt_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
        postId,
        userId: currentUser.id,
        content: content.slice(0, 300),
        createdAt: new Date().toISOString()
      };
      db.communityComments.push(c);
      return { status: 201, comment: c };
    });
    if (resData.error) return json(res, resData.status, { error: resData.error });
    return json(res, 201, resData);
  }

  if (pathname.match(/^\/api\/community\/comments\/[^/]+$/) && method === 'DELETE') {
    const commentId = decodeURIComponent(pathname.split('/').pop() || '');
    const resData = await updateDb((db) => {
      const c = db.communityComments.find((x) => x.id === commentId);
      if (!c) return { error: '找不到此留言', status: 404 };
      if (c.userId !== currentUser.id) return { error: '僅能刪除自己的留言', status: 403 };
      db.communityComments = db.communityComments.filter((x) => x.id !== commentId);
      return { status: 200, ok: true };
    });
    if (resData.error) return json(res, resData.status, { error: resData.error });
    return json(res, 200, { ok: true });
  }

  // ---- SHOP ----
  if (pathname === '/api/shop' && method === 'GET') {
    return json(res, 200, {
      points: currentUser.points,
      items: dbSnapshot.shopItems,
      stores: CONVENIENCE_STORES,
      orders: dbSnapshot.shopOrders
        .filter((o) => o.userId === currentUser.id)
        .slice()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    });
  }

  if (pathname === '/api/shop/checkout' && method === 'POST') {
    const body = await readJsonBody(req);
    const items = Array.isArray(body.items) ? body.items : [];
    const storeBranch = String(body.storeBranch || '').trim();
    if (!items.length) return json(res, 400, { error: '購物車目前是空的。' });
    if (!storeBranch) return json(res, 400, { error: '請選擇取貨超商門市。' });

    const resData = await updateDb((db) => {
      const user = db.users.find((u) => u.id === currentUser.id);
      let totalPoints = 0;
      const orderLines = [];

      for (const reqItem of items) {
        const qty = Number(reqItem.qty || 0);
        if (!Number.isInteger(qty) || qty < 1 || qty > 20) {
          return { error: '商品數量不正確。', status: 400 };
        }
        const catalogItem = db.shopItems.find((i) => i.id === reqItem.itemId);
        if (!catalogItem) return { error: '購物車內含不存在的商品。', status: 404 };
        if (catalogItem.stock < qty) {
          return { error: `「${catalogItem.nameZh}」庫存不足（剩餘 ${catalogItem.stock}）。`, status: 400 };
        }
        totalPoints += catalogItem.pointsCost * qty;
        orderLines.push({
          itemId: catalogItem.id,
          nameZh: catalogItem.nameZh,
          nameEn: catalogItem.nameEn,
          qty,
          pointsEach: catalogItem.pointsCost
        });
      }

      if (user.points < totalPoints) {
        return { error: `點數不足（需要 ${totalPoints} 點，目前 ${user.points} 點）。`, status: 400 };
      }

      for (const line of orderLines) {
        const catalogItem = db.shopItems.find((i) => i.id === line.itemId);
        catalogItem.stock -= line.qty;
      }
      user.points -= totalPoints;

      const order = {
        id: `ORD-${Date.now().toString().slice(-6)}-${crypto.randomInt(100, 999)}`,
        userId: user.id,
        items: orderLines,
        totalPoints,
        storeBranch,
        pickupCode: `NK-${crypto.randomInt(100000, 999999)}`,
        status: '待超商取貨',
        createdAt: new Date().toISOString()
      };
      db.shopOrders.push(order);
      return { status: 201, order, user: sanitizeUser(user), shopItems: db.shopItems };
    });
    if (resData.error) return json(res, resData.status, { error: resData.error });
    return json(res, 201, resData);
  }

  // ---- SECONDHAND BOOKS ----
  if (pathname === '/api/books' && method === 'GET') {
    const userMap = new Map(dbSnapshot.users.map((u) => [u.id, u]));
    const books = dbSnapshot.books
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((b) => {
        const seller = userMap.get(b.userId);
        return {
          ...b,
          isMine: b.userId === currentUser.id,
          sellerNickname: seller ? seller.nickname : '高科同學',
          sellerAvatar: seller ? seller.avatar : 'otter'
        };
      });
    return json(res, 200, { books });
  }

  if (pathname === '/api/books' && method === 'POST') {
    const body = await readJsonBody(req);
    const title = String(body.title || '').trim();
    const department = String(body.department || '').trim();
    const course = String(body.course || '').trim();
    const condition = String(body.condition || '良好').trim();
    const priceNtd = Number(body.priceNtd);
    const campus = String(body.campus || '').trim();
    const contactMethod = String(body.contactMethod || 'LINE').trim();
    const contactValue = String(body.contactValue || '').trim();
    const description = String(body.description || '').trim();
    const imageDataUrl = String(body.imageDataUrl || '');

    if (!title || !department || !campus || !contactValue || !Number.isFinite(priceNtd) || priceNtd < 0) {
      return json(res, 400, { error: '請完整填寫書名、科系、價格、校區與聯絡方式。' });
    }
    const book = await updateDb((db) => {
      const b = {
        id: `book_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
        userId: currentUser.id,
        title: title.slice(0, 80),
        department: department.slice(0, 40),
        course: course.slice(0, 50),
        condition: condition.slice(0, 30),
        priceNtd: Math.round(priceNtd),
        campus: campus.slice(0, 20),
        contactMethod: contactMethod.slice(0, 20),
        contactValue: contactValue.slice(0, 80),
        description: description.slice(0, 400),
        imageDataUrl: imageDataUrl.startsWith('data:image/') ? imageDataUrl.slice(0, 2 * 1024 * 1024) : '',
        status: 'available',
        createdAt: new Date().toISOString()
      };
      db.books.push(b);
      return b;
    });
    return json(res, 201, { book });
  }

  if (pathname.match(/^\/api\/books\/[^/]+$/) && method === 'PATCH') {
    const bookId = decodeURIComponent(pathname.split('/').pop() || '');
    const body = await readJsonBody(req);
    const resData = await updateDb((db) => {
      const book = db.books.find((b) => b.id === bookId);
      if (!book) return { error: '找不到書籍', status: 404 };
      if (book.userId !== currentUser.id) return { error: '僅刊登者可修改狀態', status: 403 };
      book.status = body.status === 'sold' ? 'sold' : 'available';
      return { status: 200, book };
    });
    if (resData.error) return json(res, resData.status, { error: resData.error });
    return json(res, 200, resData);
  }

  if (pathname.match(/^\/api\/books\/[^/]+$/) && method === 'DELETE') {
    const bookId = decodeURIComponent(pathname.split('/').pop() || '');
    const resData = await updateDb((db) => {
      const book = db.books.find((b) => b.id === bookId);
      if (!book) return { error: '找不到書籍', status: 404 };
      if (book.userId !== currentUser.id) return { error: '僅刊登者可刪除書籍', status: 403 };
      db.books = db.books.filter((b) => b.id !== bookId);
      return { status: 200, ok: true };
    });
    if (resData.error) return json(res, resData.status, { error: resData.error });
    return json(res, 200, { ok: true });
  }

  // ---- AI ASSISTANT ----
  if (pathname === '/api/ai/history' && method === 'GET') {
    const history = dbSnapshot.aiMessages
      .filter((m) => m.userId === currentUser.id)
      .slice(-60);
    return json(res, 200, { messages: history });
  }

  if (pathname === '/api/ai/history' && method === 'DELETE') {
    await updateDb((db) => {
      db.aiMessages = db.aiMessages.filter((m) => m.userId !== currentUser.id);
    });
    return json(res, 200, { ok: true });
  }

  if (pathname === '/api/ai/chat' && method === 'POST') {
    const body = await readJsonBody(req);
    const message = String(body.message || '').trim();
    const imageBase64 = String(body.imageBase64 || '');
    const imageName = String(body.imageName || '');
    const lang = body.lang === 'en' ? 'en' : 'zh';
    if (!message && !imageBase64) {
      return json(res, 400, { error: '請輸入問題或上傳照片。' });
    }
    const imageMime = imageBase64.startsWith('data:')
      ? imageBase64.slice(5, imageBase64.indexOf(';'))
      : 'image/jpeg';

    const aiResult = await generateAiAssistantReply({
      message,
      imageBase64,
      imageMime,
      imageName,
      lang
    });

    const saved = await updateDb((db) => {
      const now = new Date().toISOString();
      const today = taipeiDayKey();
      const userMsg = {
        id: `ai_u_${Date.now()}`,
        userId: currentUser.id,
        role: 'user',
        content: message || '已上傳圖片',
        imageName: imageName.slice(0, 60),
        imagePreview: imageBase64.startsWith('data:image/') ? imageBase64.slice(0, 600 * 1024) : '',
        analysisSteps: [],
        createdAt: now
      };
      const botMsg = {
        id: `ai_a_${Date.now() + 1}`,
        userId: currentUser.id,
        role: 'assistant',
        content: aiResult.reply,
        provider: aiResult.provider,
        analysisSteps: aiResult.analysisSteps || [],
        createdAt: new Date(Date.now() + 1).toISOString()
      };
      db.aiMessages.push(userMsg, botMsg);

      // Silently evaluate & complete new user's first-day AI daily task without reminders/labels
      const u = db.users.find((x) => x.id === currentUser.id);
      if (u && u.firstLoginDay === today && !db.firstDayAiAsked[u.id] && aiResult.isWasteQuery) {
        db.firstDayAiAsked[u.id] = true;
        const claimsKey = `${u.id}:${today}`;
        if (!db.dailyTaskClaims[claimsKey]) db.dailyTaskClaims[claimsKey] = [];
        if (!db.dailyTaskClaims[claimsKey].includes(FIRST_DAY_TASK.id)) {
          db.dailyTaskClaims[claimsKey].push(FIRST_DAY_TASK.id);
          db.actions.push({
            id: `act_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
            userId: u.id,
            type: 'task',
            stationOrRoute: FIRST_DAY_TASK.titleZh,
            destination: '每日任務',
            distanceKm: 0,
            day: today,
            carbonSaved: FIRST_DAY_TASK.carbon,
            pointsEarned: FIRST_DAY_TASK.points,
            metadata: { taskId: FIRST_DAY_TASK.id },
            createdAt: now
          });
          u.points += FIRST_DAY_TASK.points;
          u.totalCarbon = Math.round((u.totalCarbon + FIRST_DAY_TASK.carbon) * 100) / 100;
          u.petExp = (u.petExp || 0) + FIRST_DAY_TASK.points;
        }
      }

      return { userMsg, botMsg, user: u ? sanitizeUser(u) : null };
    });
    return json(res, 200, saved);
  }

  return json(res, 404, { error: 'API endpoint not found' });
}

await syncGeneratedImagesIfAvailable();

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    if (url.pathname.startsWith('/api/')) {
      return await handleApi(req, res, url);
    }

    const reqPath = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
    const resolved = path.resolve(DIST_DIR, `.${reqPath}`);
    if (resolved !== DIST_DIR && !resolved.startsWith(DIST_DIR + path.sep)) {
      res.writeHead(403).end('Forbidden');
      return;
    }

    let filePath = resolved;
    try {
      const stat = await fs.stat(filePath);
      if (stat.isDirectory()) filePath = path.join(filePath, 'index.html');
    } catch {
      if (reqPath.startsWith('/images/') && reqPath.endsWith('.jpg')) {
        const svgFallback = filePath.replace(/\.jpg$/i, '.svg');
        const hasSvg = await fs.access(svgFallback).then(() => true).catch(() => false);
        if (hasSvg) {
          filePath = svgFallback;
        } else {
          res.writeHead(404).end('Not found');
          return;
        }
      } else {
        filePath = path.join(DIST_DIR, 'index.html');
      }
    }

    const ext = path.extname(filePath).toLowerCase();
    res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
    res.setHeader('Cache-Control', 'no-store');
    res.end(await fs.readFile(filePath));
  } catch (err) {
    const status = err.status || 500;
    if (req.url?.startsWith('/api/')) {
      return json(res, status, { error: err.message || '伺服器錯誤' });
    }
    res.writeHead(status).end(err.message || 'Server error');
  }
});

if (process.env.NODE_ENV !== 'test') {
  server.listen(PORT, HOST, () => {
    console.log(`AI 校園個人碳排放 server running at http://${HOST}:${PORT}`);
  });
}

export { server };
