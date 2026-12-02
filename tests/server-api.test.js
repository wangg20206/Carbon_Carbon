import test from 'node:test';
import assert from 'node:assert/strict';
import { server } from '../server.js';

let baseUrl = '';

test.before(async () => {
  await new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

async function req(path, { method = 'GET', token = '', body } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json();
  return { status: res.status, data };
}

test('完整後端流程：註冊、忘記密碼驗證碼重設、餐盤實體機 QR 與 AI 回傳、每日任務 AI 判斷、商城與刪帳', async () => {
  const unauth = await req('/api/shop');
  assert.equal(unauth.status, 401);

  const sid = `T${Date.now().toString().slice(-8)}`;
  const reg = await req('/api/auth/register', {
    method: 'POST',
    body: {
      account: sid,
      password: 'Password123',
      nickname: '測試綠旅人',
      campus: '建工校區',
      department: '資訊管理系',
      securityQuestion: '校區',
      securityAnswer: '建工'
    }
  });
  assert.equal(reg.status, 201);
  let token = reg.data.token;

  // Forgot password: request verification code, verify, reset, and login with new password
  const fpReq = await req('/api/auth/forgot/request', {
    method: 'POST',
    body: { account: sid }
  });
  assert.equal(fpReq.status, 200);
  assert.ok(fpReq.data.verificationCode);

  const fpVerify = await req('/api/auth/forgot/verify', {
    method: 'POST',
    body: { account: sid, resetCode: fpReq.data.verificationCode }
  });
  assert.equal(fpVerify.status, 200);

  const fpReset = await req('/api/auth/forgot/reset', {
    method: 'POST',
    body: { account: sid, resetCode: fpReq.data.verificationCode, newPassword: 'NewPassword999' }
  });
  assert.equal(fpReset.status, 200);

  const relogin = await req('/api/auth/login', {
    method: 'POST',
    body: { account: sid, password: 'NewPassword999' }
  });
  assert.equal(relogin.status, 200);
  token = relogin.data.token;

  // Plate physical machine QR session -> reality AI returns failed, then new session -> success
  const sess1 = await req('/api/energy/plate/session', {
    method: 'POST',
    token,
    body: { qrPayload: 'PLATE-M01' }
  });
  assert.equal(sess1.status, 201);
  assert.equal(sess1.data.session.status, 'waiting');

  const failVerdict = await req('/api/machine/plate/verdict', {
    method: 'POST',
    body: {
      machineId: 'PLATE-M01',
      sessionId: sess1.data.session.id,
      success: false,
      message: '未偵測到環保餐盤，偵測為一次性紙盒。'
    }
  });
  assert.equal(failVerdict.status, 200);
  assert.equal(failVerdict.data.session.status, 'failed');

  const sess2 = await req('/api/energy/plate/session', {
    method: 'POST',
    token,
    body: { qrPayload: 'PLATE-M01' }
  });
  assert.equal(sess2.status, 201);

  const okVerdict = await req('/api/machine/plate/verdict', {
    method: 'POST',
    body: {
      machineId: 'PLATE-M01',
      sessionId: sess2.data.session.id,
      success: true,
      message: 'AI 辨識成功：確認投入環保餐盤。'
    }
  });
  assert.equal(okVerdict.status, 200);
  assert.equal(okVerdict.data.session.status, 'success');
  assert.equal(okVerdict.data.session.pointsEarned, 25);

  // New user's single daily task silently completes when asking AI assistant about waste
  const tasksBefore = await req('/api/tasks', { token });
  assert.equal(tasksBefore.data.tasks.length, 1);
  assert.equal(tasksBefore.data.tasks[0].claimed, false);

  await req('/api/ai/chat', {
    method: 'POST',
    token,
    body: { message: '便當餐盒該怎麼丟棄回收？' }
  });

  const tasksAfter = await req('/api/tasks', { token });
  assert.equal(tasksAfter.data.tasks[0].claimed, true);

  // Shop checkout (tissue = 50 pts; user has 25 + 40 = 65 pts)
  const checkout = await req('/api/shop/checkout', {
    method: 'POST',
    token,
    body: {
      items: [{ itemId: 'ITEM_TISSUE', qty: 1 }],
      storeBranch: '7-ELEVEN 高科建工門市'
    }
  });
  assert.equal(checkout.status, 201);
  assert.ok(checkout.data.order.pickupCode);

  // Delete account
  const delOk = await req('/api/profile', {
    method: 'DELETE',
    token,
    body: { confirmText: 'DELETE' }
  });
  assert.equal(delOk.status, 200);
});
