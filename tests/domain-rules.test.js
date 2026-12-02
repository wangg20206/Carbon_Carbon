import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeNkustAccount,
  validateNickname,
  hashSecret,
  verifySecret,
  taipeiDayKey,
  pickDailyTasksForUser
} from '../server/db.js';
import { generateAiAssistantReply, verifyDailyTaskWithAi } from '../server/ai.js';

test('高科大學號格式正規化僅接受有效學號或 @nkust.edu.tw', () => {
  assert.deepEqual(normalizeNkustAccount(' c111156101 '), {
    studentId: 'C111156101',
    email: 'c111156101@nkust.edu.tw'
  });
  assert.deepEqual(normalizeNkustAccount('C112108202@NKUST.EDU.TW'), {
    studentId: 'C112108202',
    email: 'c112108202@nkust.edu.tw'
  });
  assert.equal(normalizeNkustAccount('user@gmail.com'), null);
  assert.equal(normalizeNkustAccount('ab!@#'), null);
});

test('暱稱規則阻擋過短、過長、特殊符號與受限制字詞', () => {
  assert.equal(validateNickname('建工小樹苗').ok, true);
  assert.equal(validateNickname('A').ok, false);
  assert.equal(validateNickname('這是一個超過十六個字元的超長測試暱稱名稱').ok, false);
  assert.equal(validateNickname('nick@123!').ok, false);
  assert.equal(validateNickname('我是admin').ok, false);
});

test('密碼雜湊與驗證正確', () => {
  const { salt, hash } = hashSecret('Nkust2026!');
  assert.equal(verifySecret('Nkust2026!', salt, hash), true);
  assert.equal(verifySecret('WrongPass', salt, hash), false);
});

test('每日任務每天只會有 1 個且無首日特別標註', () => {
  const today = taipeiDayKey();
  const newUser = { id: 'usr_new', firstLoginDay: today };
  const oldUser = { id: 'usr_old', firstLoginDay: '2026-11-01' };
  const db = { dailyTaskClaims: {}, firstDayAiAsked: {} };

  const newTasks = pickDailyTasksForUser(newUser, db, today);
  assert.equal(newTasks.length, 1);
  assert.equal(newTasks[0].id, 'TASK_DAY1_AI_WASTE');

  const oldTasks = pickDailyTasksForUser(oldUser, db, today);
  assert.equal(oldTasks.length, 1);
  assert.notEqual(oldTasks[0].id, 'TASK_DAY1_AI_WASTE');
});

test('每日任務由 AI 判斷是否完成，簡短無關內容會被拒絕', async () => {
  const task = { id: 'T01', titleZh: '自備環保杯購買飲品', keywords: ['環保杯', '杯'] };
  const bad = await verifyDailyTaskWithAi({ task, proofText: '好' });
  assert.equal(bad.completed, false);

  const good = await verifyDailyTaskWithAi({ task, proofText: '今天早上自備環保杯去買無糖綠茶' });
  assert.equal(good.completed, true);
});

test('AI 助手支援餐盒垃圾處理步驟與文字夾帶數學方程式解析', async () => {
  const waste = await generateAiAssistantReply({ message: '便當餐盒要丟掉前怎麼處理？' });
  assert.equal(waste.isWasteQuery, true);
  assert.ok(waste.steps.length >= 3);

  const math = await generateAiAssistantReply({ message: '幫我解方程式 x^2-5x+6=0' });
  assert.match(math.reply, /x₁|3/);
});
