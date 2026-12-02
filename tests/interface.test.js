import test from 'node:test';
import assert from 'node:assert/strict';
import { renderHomePage, renderLoginPage } from '../dist/pages-home.js';
import { renderBusPage, renderPowerPage, renderPlatePage, renderTasksPage, renderRecordsPage } from '../dist/pages-energy.js';
import { renderCommunityPage, renderShopPage, renderBooksPage, renderProfilePage, renderAiPage } from '../dist/pages-life.js';
import { NKUST_CAMPUSES, NEWS_ITEMS, SHOP_ITEMS_SEED, AVATAR_PRESETS, PLATE_MACHINES } from '../server/constants.js';

const baseState = {
  lang: 'zh',
  user: {
    id: 'usr_1',
    studentId: 'C113156101',
    email: 'c113156101@nkust.edu.tw',
    nickname: '高科綠旅人',
    avatar: 'otter',
    points: 185,
    totalCarbon: 4.82,
    pet: { petName: '小綠芽', level: 2, stageZh: '校園嫩芽', stageEn: 'Campus Sprout', exp: 120, nextExp: 200, progressPct: 33 }
  },
  bootstrap: {
    campuses: NKUST_CAMPUSES,
    departments: ['資訊管理系'],
    news: NEWS_ITEMS,
    avatars: AVATAR_PRESETS,
    busStations: { BUS_JG_F1: { code: 'BUS-JG', nameZh: '建工校區發車站', nameEn: 'Jiangong' } },
    busDestinations: [{ id: 'first', nameZh: '第一校區', nameEn: 'First Campus' }],
    plateMachines: PLATE_MACHINES
  },
  tasksData: {
    tasks: [{ id: 'T01', titleZh: '自備環保杯購買飲品', titleEn: 'Use reusable cup', points: 15, carbon: 0.06, claimed: false }]
  }
};

test('主頁移除右下懸浮 AI 助手與客服標籤，保留 GOTOP 與核心區塊', () => {
  const html = renderHomePage(baseState);
  assert.match(html, /AI 校園個人碳排放/);
  assert.doesNotMatch(html, /float-ai-btn/);
  assert.doesNotMatch(html, /float-support-tab/);
  assert.match(html, /GOTOP/);
  assert.match(html, /三翔鼎力/);
  assert.match(html, /0800-010-487/);
});

test('登入頁不含測試帳號並具備忘記密碼驗證碼欄位', () => {
  const html = renderLoginPage({ ...baseState, user: null, intendedRoute: 'shop' });
  assert.doesNotMatch(html, /demo-account-box/);
  assert.doesNotMatch(html, /Nkust2026/);
  assert.match(html, /fp-code/);
  assert.match(html, /取得驗證碼/);
});

test('餐盤頁改為掃描專屬 QR Code 投入實體機器；每日任務僅 1 項並由 AI 判斷', () => {
  const plateHtml = renderPlatePage(baseState);
  assert.match(plateHtml, /掃描專屬機器 QR Code/);
  assert.match(plateHtml, /PLATE-M01/);
  assert.doesNotMatch(plateHtml, /plate-snap-btn/);
  assert.doesNotMatch(plateHtml, /type="file"/);

  const tasksHtml = renderTasksPage(baseState);
  assert.match(tasksHtml, /task-verify-form/);
  assert.doesNotMatch(tasksHtml, /新手必做|首日指定/);

  const aiHtml = renderAiPage(baseState);
  assert.doesNotMatch(aiHtml, /首次登入當天/);
});

test('其餘各頁皆可正常渲染且語系切換正確', () => {
  assert.match(renderHomePage({ ...baseState, lang: 'en' }), /AI Campus Personal Carbon/);
  assert.match(renderBusPage(baseState), /校車搭乘/);
  assert.match(renderPowerPage(baseState), /室內省電/);
  assert.match(renderRecordsPage(baseState), /近 3 個月/);
  assert.match(renderCommunityPage(baseState), /好友名單/);
  assert.match(renderShopPage({ ...baseState, shopData: { points: 185, items: SHOP_ITEMS_SEED, stores: [], orders: [] } }), /竹漿抽取式衛生紙/);
  assert.match(renderBooksPage(baseState), /二手書刊登/);
  assert.match(renderProfilePage(baseState), /刪除我的帳號/);
});
