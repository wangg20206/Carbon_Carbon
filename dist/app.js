import { t } from './i18n.js';
import { renderAvatarSvg } from './avatars.js';
import { renderHomePage, renderLoginPage } from './pages-home.js';
import {
  renderBusPage,
  renderPowerPage,
  renderPlatePage,
  renderTasksPage,
  renderRecordsPage
} from './pages-energy.js';
import {
  renderCommunityPage,
  renderShopPage,
  renderBooksPage,
  renderProfilePage,
  renderAiPage
} from './pages-life.js';

const TOKEN_KEY = 'nkust_carbon_token_v2';
const LANG_KEY = 'nkust_carbon_lang_v2';
const CART_KEY = 'nkust_carbon_cart_v2';

const PROTECTED_ROUTES = new Set([
  'bus', 'power', 'plate', 'tasks', 'records',
  'community', 'shop', 'books', 'profile', 'ai'
]);

const appEl = document.getElementById('app');
const dialogEl = document.getElementById('app-dialog');
const toastEl = document.getElementById('toast');

let activeStream = null;
let activeRaf = 0;
let activeRecorder = null;
let platePollTimer = null;
let toastTimer = null;

const state = {
  lang: localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'zh',
  token: localStorage.getItem(TOKEN_KEY) || '',
  user: null,
  bootstrap: null,
  intendedRoute: '',
  mobileMenuOpen: false,
  busScannedStation: null,
  plateSession: null,
  powerVerifyCode: `PWR-${Math.floor(1000 + Math.random() * 9000)}`,
  powerVideoPayload: null,
  energyStatus: null,
  tasksData: null,
  recordsData: null,
  recordsRange: '7d',
  recordsType: 'all',
  communityData: null,
  communityTag: 'all',
  communityBoard: 'friends',
  shopData: null,
  shopTab: 'catalog',
  cart: JSON.parse(localStorage.getItem(CART_KEY) || '[]'),
  booksData: null,
  bookFilter: { q: '', campus: 'all', condition: 'all', dept: 'all' },
  aiHistory: null
};

function notify(msg, isError = false) {
  toastEl.textContent = msg;
  toastEl.classList.toggle('error', isError);
  toastEl.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('visible'), 4200);
}

async function api(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }
  const res = await fetch(path, {
    ...options,
    headers,
    body: options.body && typeof options.body !== 'string' ? JSON.stringify(options.body) : options.body
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && state.token) {
      state.token = '';
      state.user = null;
      localStorage.removeItem(TOKEN_KEY);
    }
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

function cleanupMedia() {
  cancelAnimationFrame(activeRaf);
  activeRaf = 0;
  clearInterval(platePollTimer);
  platePollTimer = null;
  if (activeRecorder && activeRecorder.state === 'recording') {
    try { activeRecorder.stop(); } catch {}
  }
  activeRecorder = null;
  if (activeStream) {
    activeStream.getTracks().forEach((tr) => tr.stop());
    activeStream = null;
  }
}

function getRoute() {
  const raw = location.hash.replace(/^#\/?/, '').split('?')[0].trim().toLowerCase();
  return raw || 'home';
}

function go(route) {
  state.mobileMenuOpen = false;
  if (getRoute() === route) {
    render();
  } else {
    location.hash = `#/${route === 'home' ? '' : route}`;
  }
}

function scrollToSection(selector) {
  const run = () => {
    const el = document.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  if (getRoute() !== 'home') {
    state.pendingScroll = selector;
    go('home');
  } else {
    run();
  }
}

function renderNavbar(route) {
  const { lang, user } = state;
  const isEn = lang === 'en';
  const energyActive = ['bus', 'power', 'plate'].includes(route);
  const taskActive = ['tasks', 'records'].includes(route);

  return `
    <header class="site-header ${route === 'home' ? 'is-home' : 'is-solid'}">
      <div class="nav-inner">
        <a href="#/" class="nav-brand">
          <div class="brand-mark-dots"><span></span><span></span><span></span><span></span><span></span><span></span></div>
          <div class="brand-text">
            <strong>${t(lang, 'brandTitle')}</strong>
            <small>${t(lang, 'brandSub')}</small>
          </div>
        </a>

        <nav class="nav-links" aria-label="Main navigation">
          <button type="button" class="nav-link" data-scroll-target="#home-news">${t(lang, 'navNews')}</button>

          <div class="nav-dropdown ${energyActive ? 'active' : ''}">
            <button type="button" class="nav-link dropdown-trigger">${t(lang, 'navEnergy')} ▾</button>
            <div class="dropdown-menu">
              <a href="#/bus">${t(lang, 'navBus')}</a>
              <a href="#/power">${t(lang, 'navPower')}</a>
              <a href="#/plate">${t(lang, 'navPlate')}</a>
            </div>
          </div>

          <div class="nav-dropdown ${taskActive ? 'active' : ''}">
            <button type="button" class="nav-link dropdown-trigger">${t(lang, 'navTasksGroup')} ▾</button>
            <div class="dropdown-menu">
              <a href="#/tasks">${t(lang, 'navTasks')}</a>
              <a href="#/records">${t(lang, 'navRecords')}</a>
            </div>
          </div>

          <a href="#/community" class="nav-link ${route === 'community' ? 'active' : ''}">${t(lang, 'navCommunity')}</a>
          <a href="#/shop" class="nav-link ${route === 'shop' ? 'active' : ''}">${t(lang, 'navShop')}</a>
          <a href="#/books" class="nav-link ${route === 'books' ? 'active' : ''}">${t(lang, 'navBooks')}</a>
          <button type="button" class="nav-link" data-scroll-target="#home-support">${t(lang, 'navSupport')}</button>
          <button type="button" class="nav-link" data-scroll-target="#home-about">${t(lang, 'navAbout')}</button>
        </nav>

        <div class="nav-right">
          <button type="button" class="lang-btn" id="btn-lang-toggle" title="Switch Language">${t(lang, 'langSwitch')}</button>
          <a href="#/ai" class="nav-ai-pill ${route === 'ai' ? 'active' : ''}">${t(lang, 'navAi')}</a>
          ${user ? `
            <a href="#/profile" class="nav-avatar-btn" title="${isEn ? 'My Profile' : '個人資料'}">
              ${renderAvatarSvg(user.avatar, 34)}
              <span>${user.nickname}</span>
            </a>
          ` : `
            <a href="#/login" class="nav-login-btn">${t(lang, 'loginBtn')}</a>
          `}
          <button type="button" class="hamburger-btn" id="btn-mobile-menu" aria-label="Menu">☰</button>
        </div>
      </div>

      <div class="mobile-drawer ${state.mobileMenuOpen ? 'open' : ''}" id="mobile-drawer">
        <button type="button" data-scroll-target="#home-news">${t(lang, 'navNews')}</button>
        <div class="drawer-group">
          <span>${t(lang, 'navEnergy')}</span>
          <a href="#/bus">${t(lang, 'navBus')}</a>
          <a href="#/power">${t(lang, 'navPower')}</a>
          <a href="#/plate">${t(lang, 'navPlate')}</a>
        </div>
        <div class="drawer-group">
          <span>${t(lang, 'navTasksGroup')}</span>
          <a href="#/tasks">${t(lang, 'navTasks')}</a>
          <a href="#/records">${t(lang, 'navRecords')}</a>
        </div>
        <a href="#/community">${t(lang, 'navCommunity')}</a>
        <a href="#/shop">${t(lang, 'navShop')}</a>
        <a href="#/books">${t(lang, 'navBooks')}</a>
        <button type="button" data-scroll-target="#home-support">${t(lang, 'navSupport')}</button>
        <button type="button" data-scroll-target="#home-about">${t(lang, 'navAbout')}</button>
        <a href="#/ai">${t(lang, 'navAi')}</a>
      </div>
    </header>
  `;
}

async function loadDataForRoute(route) {
  if (!state.bootstrap) {
    state.bootstrap = await api('/api/bootstrap');
    state.user = state.bootstrap.user;
  }
  if (!state.user) return;
  if (['bus', 'power', 'plate'].includes(route)) {
    state.energyStatus = await api('/api/energy/status');
  } else if (route === 'tasks') {
    state.tasksData = await api('/api/tasks');
  } else if (route === 'records') {
    state.recordsData = await api(`/api/records?range=${state.recordsRange}&type=${state.recordsType}`);
  } else if (route === 'community') {
    state.communityData = await api('/api/community');
  } else if (route === 'shop') {
    state.shopData = await api('/api/shop');
  } else if (route === 'books') {
    const res = await api('/api/books');
    state.booksData = res.books;
  } else if (route === 'ai') {
    const res = await api('/api/ai/history');
    state.aiHistory = res.messages;
  }
}

function readFileAsDataUrl(file, maxSizeMb = 2) {
  return new Promise((resolve, reject) => {
    if (!file) return resolve('');
    if (file.size > maxSizeMb * 1024 * 1024) {
      return reject(new Error(`圖片檔案過大，請選擇小於 ${maxSizeMb}MB 的圖片。`));
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('讀取圖片失敗'));
    reader.readAsDataURL(file);
  });
}

function bindCommonEvents() {
  document.getElementById('btn-lang-toggle')?.addEventListener('click', () => {
    state.lang = state.lang === 'zh' ? 'en' : 'zh';
    localStorage.setItem(LANG_KEY, state.lang);
    render();
  });

  document.getElementById('btn-mobile-menu')?.addEventListener('click', () => {
    state.mobileMenuOpen = !state.mobileMenuOpen;
    document.getElementById('mobile-drawer')?.classList.toggle('open', state.mobileMenuOpen);
  });

  document.querySelectorAll('[data-scroll-target]').forEach((el) => {
    el.addEventListener('click', () => {
      state.mobileMenuOpen = false;
      scrollToSection(el.dataset.scrollTarget);
    });
  });

  document.getElementById('btn-gotop')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

function bindHomeEvents() {
  const track = document.getElementById('news-track');
  document.querySelectorAll('[data-news-dir]').forEach((btn) => {
    btn.addEventListener('click', () => {
      track?.scrollBy({ left: Number(btn.dataset.newsDir) * 340, behavior: 'smooth' });
    });
  });

  document.querySelectorAll('[data-open-news]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = state.bootstrap?.news?.[Number(btn.dataset.openNews)];
      if (!item) return;
      const isEn = state.lang === 'en';
      dialogEl.innerHTML = `
        <div class="activity-popup">
          <button type="button" class="popup-close" id="news-modal-close">×</button>
          <img src="${item.image}" alt="">
          <div class="popup-body">
            <span class="news-tag">${isEn ? item.tagEn : item.tagZh} · ${item.date}</span>
            <h2>${isEn ? item.titleEn : item.titleZh}</h2>
            <p>${isEn ? item.summaryEn : item.summaryZh}</p>
          </div>
        </div>
      `;
      dialogEl.showModal();
      document.getElementById('news-modal-close').onclick = () => dialogEl.close();
    });
  });

  const busSlider = document.getElementById('calc-bus');
  const pwrSlider = document.getElementById('calc-pwr');
  const pltSlider = document.getElementById('calc-plt');
  const updateCalc = () => {
    if (!busSlider || !pwrSlider || !pltSlider) return;
    const b = Number(busSlider.value);
    const p = Number(pwrSlider.value);
    const l = Number(pltSlider.value);
    document.getElementById('calc-bus-val').textContent = b;
    document.getElementById('calc-pwr-val').textContent = p;
    document.getElementById('calc-plt-val').textContent = l;
    const weekKg = b * 0.064 + p * 2.5 * 0.467 + l * 0.48;
    document.getElementById('calc-week-out').textContent = `${weekKg.toFixed(2)} kg CO₂e`;
    document.getElementById('calc-term-out').textContent = `${(weekKg * 18).toFixed(1)} kg CO₂e`;
  };
  [busSlider, pwrSlider, pltSlider].forEach((el) => el?.addEventListener('input', updateCalc));
  updateCalc();

  document.getElementById('support-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      const res = await api('/api/support', {
        method: 'POST',
        body: {
          name: fd.get('name'),
          email: fd.get('email'),
          category: fd.get('category'),
          message: fd.get('message')
        }
      });
      e.target.reset();
      notify(`已送出客服諮詢（單號 ${res.ticketId}）。`);
    } catch (err) {
      notify(err.message, true);
    }
  });
}

function bindLoginEvents() {
  const tabs = document.querySelectorAll('[data-auth-tab]');
  const fLogin = document.getElementById('form-login');
  const fReg = document.getElementById('form-register');
  const fForgot = document.getElementById('form-forgot-wrap');

  tabs.forEach((tb) => {
    tb.addEventListener('click', () => {
      tabs.forEach((x) => x.classList.remove('active'));
      tb.classList.add('active');
      const mode = tb.dataset.authTab;
      fLogin.hidden = mode !== 'login';
      fReg.hidden = mode !== 'register';
      fForgot.hidden = mode !== 'forgot';
    });
  });

  document.querySelectorAll('#reg-avatars input').forEach((inp) => {
    inp.addEventListener('change', () => {
      document.querySelectorAll('#reg-avatars .avatar-opt').forEach((l) => l.classList.remove('selected'));
      inp.closest('.avatar-opt')?.classList.add('selected');
    });
  });

  const finishAuth = (res) => {
    state.token = res.token;
    state.user = res.user;
    localStorage.setItem(TOKEN_KEY, res.token);
    const dest = state.intendedRoute && state.intendedRoute !== 'login' ? state.intendedRoute : 'home';
    state.intendedRoute = '';
    notify(`歡迎，${res.user.nickname}`);
    go(dest);
  };

  fLogin?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('login-err');
    errEl.textContent = '';
    const fd = new FormData(e.target);
    try {
      const res = await api('/api/auth/login', {
        method: 'POST',
        body: { account: fd.get('account'), password: fd.get('password') }
      });
      finishAuth(res);
    } catch (err) {
      errEl.textContent = err.message;
    }
  });

  fReg?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('reg-err');
    errEl.textContent = '';
    const fd = new FormData(e.target);
    try {
      const res = await api('/api/auth/register', {
        method: 'POST',
        body: {
          account: fd.get('account'),
          nickname: fd.get('nickname'),
          password: fd.get('password'),
          campus: fd.get('campus'),
          department: fd.get('department'),
          avatar: fd.get('avatar'),
          securityQuestion: fd.get('securityQuestion'),
          securityAnswer: fd.get('securityAnswer')
        }
      });
      finishAuth(res);
    } catch (err) {
      errEl.textContent = err.message;
    }
  });

  let forgotAccount = '';
  let cooldownTimer = null;
  document.getElementById('form-forgot-req')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('fp-req-err');
    const sendBtn = document.getElementById('fp-send-btn');
    errEl.textContent = '';
    forgotAccount = document.getElementById('fp-acct').value.trim();
    try {
      const res = await api('/api/auth/forgot/request', { method: 'POST', body: { account: forgotAccount } });
      const infoLines = [
        `<strong>目標信箱：</strong>${res.email}`,
        `<strong>安全提問：</strong>${res.securityQuestion}`
      ];
      if (res.mailSent) {
        infoLines.push('驗證碼已寄送至您的高科信箱，請於 10 分鐘內輸入。');
      } else if (res.verificationCode) {
        infoLines.push(`<strong>您的重設驗證碼：</strong><code>${res.verificationCode}</code>`);
      }
      document.getElementById('fp-question-box').innerHTML = infoLines.join('<br>');
      document.getElementById('form-forgot-reset').hidden = false;

      let remain = 60;
      sendBtn.disabled = true;
      sendBtn.textContent = `重新取得驗證碼 (${remain}s)`;
      clearInterval(cooldownTimer);
      cooldownTimer = setInterval(() => {
        remain--;
        if (remain <= 0) {
          clearInterval(cooldownTimer);
          sendBtn.disabled = false;
          sendBtn.textContent = '重新取得驗證碼';
        } else {
          sendBtn.textContent = `重新取得驗證碼 (${remain}s)`;
        }
      }, 1000);
    } catch (err) {
      errEl.textContent = err.message;
    }
  });

  document.getElementById('form-forgot-reset')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('fp-reset-err');
    errEl.textContent = '';
    const resetCode = document.getElementById('fp-code').value.trim();
    const securityAnswer = document.getElementById('fp-answer').value.trim();
    const newPassword = document.getElementById('fp-newpw').value;
    const confirmPassword = document.getElementById('fp-confirmpw').value;
    if (newPassword !== confirmPassword) {
      errEl.textContent = '兩次輸入的新密碼不一致。';
      return;
    }
    if (!resetCode && !securityAnswer) {
      errEl.textContent = '請輸入 6 位數驗證碼或安全問題答案。';
      return;
    }
    try {
      await api('/api/auth/forgot/reset', {
        method: 'POST',
        body: { account: forgotAccount, resetCode, securityAnswer, newPassword }
      });
      clearInterval(cooldownTimer);
      notify('密碼重設成功，請使用新密碼登入。');
      document.querySelector('[data-auth-tab="login"]')?.click();
    } catch (err) {
      errEl.textContent = err.message;
    }
  });
}

function bindBusEvents() {
  document.querySelectorAll('[data-bus-qr]').forEach((el) => {
    if (!window.qrcode) return;
    const qr = window.qrcode(0, 'M');
    qr.addData(el.dataset.busQr);
    qr.make();
    el.innerHTML = qr.createSvgTag({ cellSize: 3, margin: 8, scalable: true });
  });

  const selectStationCode = (raw) => {
    const code = String(raw || '').trim().toUpperCase();
    const stations = state.bootstrap?.busStations || {};
    const matched = Object.values(stations).find((s) => s.code === code);
    if (!matched) {
      notify('找不到此校車代碼。', true);
      return;
    }
    state.busScannedStation = matched;
    cleanupMedia();
    render();
  };

  document.querySelectorAll('[data-pick-bus]').forEach((btn) => {
    btn.addEventListener('click', () => selectStationCode(btn.dataset.pickBus));
  });

  document.getElementById('bus-code-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    selectStationCode(document.getElementById('bus-station-input').value);
  });

  document.getElementById('bus-start-cam')?.addEventListener('click', async () => {
    const msgEl = document.getElementById('bus-cam-msg');
    if (!navigator.mediaDevices?.getUserMedia || !window.jsQR) {
      msgEl.textContent = '此裝置不支援相機掃碼，請改用下方據點代碼。';
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      activeStream = stream;
      const v = document.getElementById('bus-video');
      const c = document.getElementById('bus-canvas');
      v.srcObject = stream;
      v.hidden = false;
      document.getElementById('bus-camera-idle').hidden = true;
      document.getElementById('bus-start-cam').hidden = true;
      document.getElementById('bus-stop-cam').hidden = false;
      await v.play();
      const scanLoop = () => {
        if (!activeStream) return;
        if (v.readyState >= 2 && v.videoWidth) {
          c.width = v.videoWidth;
          c.height = v.videoHeight;
          const ctx = c.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(v, 0, 0);
          const img = ctx.getImageData(0, 0, c.width, c.height);
          const hit = window.jsQR(img.data, img.width, img.height);
          if (hit?.data) {
            selectStationCode(hit.data);
            return;
          }
        }
        activeRaf = requestAnimationFrame(scanLoop);
      };
      activeRaf = requestAnimationFrame(scanLoop);
    } catch {
      msgEl.textContent = '無法存取相機權限，請改用手動輸入代碼。';
    }
  });

  document.getElementById('bus-stop-cam')?.addEventListener('click', () => {
    cleanupMedia();
    render();
  });

  document.getElementById('bus-submit-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      const res = await api('/api/energy/bus', {
        method: 'POST',
        body: {
          stationCode: state.busScannedStation.code,
          destinationId: fd.get('destinationId'),
          customKm: fd.get('customKm') ? Number(fd.get('customKm')) : undefined
        }
      });
      state.user = res.user;
      state.busScannedStation = null;
      notify(`已完成校車搭乘，獲得 +${res.action.pointsEarned} 點。`);
      render();
    } catch (err) {
      notify(err.message, true);
    }
  });
}

function bindPowerEvents() {
  state.powerVideoPayload = null;
  const openBtn = document.getElementById('power-open-cam');
  const recBtn = document.getElementById('power-rec-btn');
  const statusEl = document.getElementById('power-cam-status');
  const liveVideo = document.getElementById('power-live-video');
  const prevVideo = document.getElementById('power-preview-video');
  const timerEl = document.getElementById('power-timer');

  openBtn?.addEventListener('click', async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      statusEl.textContent = '此裝置不支援即時相機錄影。';
      return;
    }
    try {
      cleanupMedia();
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      activeStream = stream;
      liveVideo.srcObject = stream;
      liveVideo.hidden = false;
      prevVideo.hidden = true;
      document.getElementById('power-idle').hidden = true;
      await liveVideo.play();
      recBtn.disabled = false;
      statusEl.textContent = '相機已開啟，請錄製 3 秒關燈關電扇畫面。';
    } catch {
      statusEl.textContent = '無法存取相機權限或找不到鏡頭。';
    }
  });

  recBtn?.addEventListener('click', () => {
    if (!activeStream) return;
    const chunks = [];
    const recorder = new MediaRecorder(activeStream);
    activeRecorder = recorder;
    recBtn.disabled = true;
    timerEl.hidden = false;
    let sec = 3;
    timerEl.textContent = `REC ${sec}s`;
    const iv = setInterval(() => {
      sec--;
      if (sec > 0) timerEl.textContent = `REC ${sec}s`;
    }, 1000);

    const snapCanvas = document.createElement('canvas');
    snapCanvas.width = Math.min(480, liveVideo.videoWidth || 480);
    snapCanvas.height = Math.min(360, liveVideo.videoHeight || 360);
    snapCanvas.getContext('2d')?.drawImage(liveVideo, 0, 0, snapCanvas.width, snapCanvas.height);
    const snapshotBase64 = snapCanvas.toDataURL('image/jpeg', 0.72);

    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunks.push(ev.data);
    };
    recorder.onstop = () => {
      clearInterval(iv);
      timerEl.hidden = true;
      const blob = new Blob(chunks, { type: recorder.mimeType || 'video/webm' });
      const reader = new FileReader();
      reader.onload = () => {
        state.powerVideoPayload = {
          videoBase64: String(reader.result || ''),
          snapshotBase64,
          durationSec: 3.1
        };
        prevVideo.src = URL.createObjectURL(blob);
        liveVideo.hidden = true;
        prevVideo.hidden = false;
        cleanupMedia();
        statusEl.textContent = '錄影完成，請填寫教室資訊後送出。';
      };
      reader.readAsDataURL(blob);
    };

    recorder.start();
    setTimeout(() => {
      if (recorder.state === 'recording') recorder.stop();
    }, 3100);
  });

  document.getElementById('power-submit-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const campus = document.getElementById('power-campus').value;
    const roomCode = document.getElementById('power-room').value.trim();
    try {
      const res = await api('/api/energy/power', {
        method: 'POST',
        body: {
          campus,
          roomCode,
          verificationCode: state.powerVerifyCode,
          durationSec: state.powerVideoPayload?.durationSec || 0,
          videoBase64: state.powerVideoPayload?.videoBase64 || '',
          snapshotBase64: state.powerVideoPayload?.snapshotBase64 || ''
        }
      });
      state.user = res.user;
      document.getElementById('power-ai-result').innerHTML = `
        <div class="notice success mt-12">
          <strong>${res.ai.reason}</strong><br>
          <small>${res.ai.acTip}</small><br>
          <strong>獲得 +${res.action.pointsEarned} 點｜省碳 ${res.action.carbonSaved} kg CO₂e</strong>
        </div>
      `;
      notify(`室內省電認證成功，獲得 +${res.action.pointsEarned} 點。`);
    } catch (err) {
      notify(err.message, true);
    }
  });
}

function bindPlateEvents() {
  document.querySelectorAll('[data-plate-qr]').forEach((el) => {
    if (!window.qrcode) return;
    const qr = window.qrcode(0, 'M');
    qr.addData(el.dataset.plateQr);
    qr.make();
    el.innerHTML = qr.createSvgTag({ cellSize: 3, margin: 8, scalable: true });
  });

  const startPlateSession = async (rawPayload) => {
    try {
      cleanupMedia();
      const res = await api('/api/energy/plate/session', {
        method: 'POST',
        body: { qrPayload: rawPayload }
      });
      state.plateSession = res.session;
      render();
    } catch (err) {
      notify(err.message, true);
    }
  };

  if (state.plateSession && state.plateSession.status === 'waiting') {
    const sid = state.plateSession.id;
    clearInterval(platePollTimer);
    platePollTimer = setInterval(async () => {
      try {
        const res = await api(`/api/energy/plate/session/${encodeURIComponent(sid)}`);
        if (res.session && res.session.status !== 'waiting') {
          clearInterval(platePollTimer);
          platePollTimer = null;
          state.plateSession = res.session;
          if (res.user) state.user = res.user;
          if (res.session.status === 'success') {
            notify(`餐盤 AI 判斷成功，獲得 +${res.session.pointsEarned} 點。`);
          } else {
            notify(res.session.message || '餐盤 AI 判斷不成功。', true);
          }
          render();
        }
      } catch {
        clearInterval(platePollTimer);
      }
    }, 1500);
  }

  document.querySelectorAll('[data-pick-plate]').forEach((btn) => {
    btn.addEventListener('click', () => startPlateSession(btn.dataset.pickPlate));
  });

  document.getElementById('plate-code-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    startPlateSession(document.getElementById('plate-machine-input').value);
  });

  document.getElementById('plate-start-qr')?.addEventListener('click', async () => {
    const msgEl = document.getElementById('plate-qr-msg');
    if (!navigator.mediaDevices?.getUserMedia || !window.jsQR) {
      msgEl.textContent = '此裝置不支援相機掃碼，請直接輸入機器專屬代碼。';
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      activeStream = stream;
      const v = document.getElementById('plate-qr-video');
      const c = document.getElementById('plate-qr-canvas');
      v.srcObject = stream;
      v.hidden = false;
      document.getElementById('plate-qr-idle').hidden = true;
      document.getElementById('plate-start-qr').hidden = true;
      document.getElementById('plate-stop-qr').hidden = false;
      await v.play();
      const scanLoop = () => {
        if (!activeStream) return;
        if (v.readyState >= 2 && v.videoWidth) {
          c.width = v.videoWidth;
          c.height = v.videoHeight;
          const ctx = c.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(v, 0, 0);
          const img = ctx.getImageData(0, 0, c.width, c.height);
          const hit = window.jsQR(img.data, img.width, img.height);
          if (hit?.data) {
            startPlateSession(hit.data);
            return;
          }
        }
        activeRaf = requestAnimationFrame(scanLoop);
      };
      activeRaf = requestAnimationFrame(scanLoop);
    } catch {
      msgEl.textContent = '無法存取相機權限，請改用手動輸入機器代碼。';
    }
  });

  document.getElementById('plate-stop-qr')?.addEventListener('click', () => {
    cleanupMedia();
    render();
  });
}

function bindTasksEvents() {
  let proofImg = '';
  document.getElementById('task-proof-img')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    try {
      proofImg = await readFileAsDataUrl(file, 1.5);
      document.getElementById('task-img-name').textContent = file ? file.name : '';
    } catch (err) {
      notify(err.message, true);
    }
  });

  document.getElementById('task-verify-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const taskId = form.dataset.taskId;
    const proofText = document.getElementById('task-proof-text').value.trim();
    const btn = document.getElementById('task-verify-btn');
    const feedback = document.getElementById('task-ai-feedback');
    btn.disabled = true;
    feedback.innerHTML = '';

    try {
      const res = await api('/api/tasks/verify', {
        method: 'POST',
        body: { taskId, proofText, imageBase64: proofImg }
      });
      state.user = res.user;
      notify(`通過 AI 判斷，獲得 +${res.task.points} 點。`);
      await loadDataForRoute('tasks');
      render();
    } catch (err) {
      btn.disabled = false;
      feedback.innerHTML = `<div class="notice error mt-12">${err.message}</div>`;
    }
  });
}

function bindRecordsEvents() {
  document.getElementById('rec-range')?.addEventListener('change', async (e) => {
    state.recordsRange = e.target.value;
    await loadDataForRoute('records');
    render();
  });
  document.getElementById('rec-type')?.addEventListener('change', async (e) => {
    state.recordsType = e.target.value;
    await loadDataForRoute('records');
    render();
  });
  document.getElementById('btn-water-pet')?.addEventListener('click', async () => {
    try {
      const res = await api('/api/pet/interact', { method: 'POST' });
      state.user = res.user;
      notify(`已完成每日灌溉，${res.pet.petName} 目前 Lv.${res.pet.level}。`);
      await loadDataForRoute('records');
      render();
    } catch (err) {
      notify(err.message, true);
    }
  });
}

function bindCommunityEvents() {
  let pendingPostImg = '';
  document.getElementById('post-img-input')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    try {
      pendingPostImg = await readFileAsDataUrl(file, 1.5);
      document.getElementById('post-img-name').textContent = file ? file.name : '';
    } catch (err) {
      notify(err.message, true);
    }
  });

  document.getElementById('post-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await api('/api/community/posts', {
        method: 'POST',
        body: { tag: fd.get('tag'), content: fd.get('content'), imageDataUrl: pendingPostImg }
      });
      notify('已發布動態。');
      await loadDataForRoute('community');
      render();
    } catch (err) {
      notify(err.message, true);
    }
  });

  document.querySelectorAll('[data-filter-tag]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.communityTag = btn.dataset.filterTag;
      render();
    });
  });

  document.querySelectorAll('[data-board]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.communityBoard = btn.dataset.board;
      render();
    });
  });

  document.querySelectorAll('[data-del-post]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await api(`/api/community/posts/${encodeURIComponent(btn.dataset.delPost)}`, { method: 'DELETE' });
        notify('已刪除貼文。');
        await loadDataForRoute('community');
        render();
      } catch (err) {
        notify(err.message, true);
      }
    });
  });

  document.querySelectorAll('[data-like-post]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await api(`/api/community/posts/${encodeURIComponent(btn.dataset.likePost)}/like`, { method: 'POST' });
      await loadDataForRoute('community');
      render();
    });
  });

  document.querySelectorAll('[data-cmt-form]').forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const content = new FormData(form).get('comment');
      await api(`/api/community/posts/${encodeURIComponent(form.dataset.cmtForm)}/comments`, {
        method: 'POST',
        body: { content }
      });
      await loadDataForRoute('community');
      render();
    });
  });

  document.querySelectorAll('[data-del-cmt]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await api(`/api/community/comments/${encodeURIComponent(btn.dataset.delCmt)}`, { method: 'DELETE' });
      await loadDataForRoute('community');
      render();
    });
  });

  document.getElementById('add-friend-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const studentId = document.getElementById('friend-id-input').value.trim();
    try {
      const res = await api('/api/community/friends', { method: 'POST', body: { studentId } });
      notify(`已將 ${res.nickname} 加為好友。`);
      await loadDataForRoute('community');
      render();
    } catch (err) {
      notify(err.message, true);
    }
  });

  document.querySelectorAll('[data-del-friend]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await api(`/api/community/friends/${encodeURIComponent(btn.dataset.delFriend)}`, { method: 'DELETE' });
      notify('已移除好友。');
      await loadDataForRoute('community');
      render();
    });
  });
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(state.cart));
}

function bindShopEvents() {
  const isEn = state.lang === 'en';
  document.querySelectorAll('[data-shop-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.shopTab = btn.dataset.shopTab;
      render();
    });
  });

  document.querySelectorAll('[data-open-item]').forEach((card) => {
    card.addEventListener('click', () => {
      const item = state.shopData?.items?.find((i) => i.id === card.dataset.openItem);
      if (!item) return;
      dialogEl.innerHTML = `
        <div class="activity-popup">
          <button type="button" class="popup-close" id="shop-modal-close">×</button>
          <div class="popup-body">
            <span class="news-tag">${isEn ? item.categoryEn : item.categoryZh}</span>
            <h2>${isEn ? item.nameEn : item.nameZh}</h2>
            <p>${isEn ? item.descriptionEn : item.descriptionZh}</p>
            <div class="item-detail-grid">
              <div><span>${isEn ? 'Points Needed' : '所需點數'}</span><strong>${item.pointsCost} ${isEn ? 'pts' : '點'}</strong></div>
              <div><span>${isEn ? 'Stock Left' : '剩餘數量'}</span><strong>${item.stock}</strong></div>
            </div>
            <p class="small muted mt-12"><strong>${isEn ? 'Pickup Window:' : '兌換期限：'}</strong>${isEn ? item.redeemWindowEn : item.redeemWindowZh}</p>
            <div class="btn-row mt-20">
              <button type="button" class="btn btn--primary full" id="btn-add-cart" ${item.stock < 1 ? 'disabled' : ''}>
                ${item.stock < 1 ? (isEn ? 'Out of Stock' : '已兌換完畢') : (isEn ? 'Add to Cart' : '加入購物車')}
              </button>
            </div>
          </div>
        </div>
      `;
      dialogEl.showModal();
      document.getElementById('shop-modal-close').onclick = () => dialogEl.close();
      document.getElementById('btn-add-cart').onclick = () => {
        const existing = state.cart.find((c) => c.itemId === item.id);
        if (existing) existing.qty = Math.min(item.stock, existing.qty + 1);
        else state.cart.push({ itemId: item.id, qty: 1 });
        saveCart();
        dialogEl.close();
        notify(`已將「${isEn ? item.nameEn : item.nameZh}」加入購物車。`);
        render();
      };
    });
  });

  document.querySelectorAll('[data-cart-qty]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [id, delta] = btn.dataset.cartQty.split(':');
      const entry = state.cart.find((c) => c.itemId === id);
      if (!entry) return;
      entry.qty += Number(delta);
      if (entry.qty <= 0) state.cart = state.cart.filter((c) => c.itemId !== id);
      saveCart();
      render();
    });
  });

  document.querySelectorAll('[data-cart-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.cart = state.cart.filter((c) => c.itemId !== btn.dataset.cartDel);
      saveCart();
      render();
    });
  });

  document.getElementById('shop-checkout-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const storeBranch = document.getElementById('checkout-store').value;
    try {
      const res = await api('/api/shop/checkout', {
        method: 'POST',
        body: { items: state.cart, storeBranch }
      });
      state.cart = [];
      saveCart();
      state.user = res.user;
      state.shopTab = 'orders';
      notify(`兌換成功，取貨碼：${res.order.pickupCode}`);
      await loadDataForRoute('shop');
      render();
    } catch (err) {
      notify(err.message, true);
    }
  });
}

function bindBooksEvents() {
  const isEn = state.lang === 'en';
  const campuses = state.bootstrap?.campuses || [];
  const depts = state.bootstrap?.departments || [];

  document.getElementById('book-search')?.addEventListener('input', (e) => {
    state.bookFilter.q = e.target.value;
    render();
    const el = document.getElementById('book-search');
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  });
  document.getElementById('book-filter-campus')?.addEventListener('change', (e) => {
    state.bookFilter.campus = e.target.value; render();
  });
  document.getElementById('book-filter-dept')?.addEventListener('change', (e) => {
    state.bookFilter.dept = e.target.value; render();
  });
  document.getElementById('book-filter-cond')?.addEventListener('change', (e) => {
    state.bookFilter.condition = e.target.value; render();
  });

  document.getElementById('btn-open-post-book')?.addEventListener('click', () => {
    let bookImg = '';
    dialogEl.innerHTML = `
      <div class="activity-popup">
        <button type="button" class="popup-close" id="book-modal-close">×</button>
        <form class="popup-body stack-form" id="book-post-form">
          <h2>${isEn ? 'Post a Used Textbook' : '刊登二手書資訊'}</h2>
          <div class="field"><label>${isEn ? 'Book Title' : '書名'}</label><input name="title" required></div>
          <div class="two-col-fields">
            <div class="field"><label>${isEn ? 'Department' : '科系'}</label>
              <select name="department" required>${depts.map((d) => `<option value="${d}">${d}</option>`).join('')}</select>
            </div>
            <div class="field"><label>${isEn ? 'Course' : '課程名稱'}</label><input name="course"></div>
          </div>
          <div class="two-col-fields">
            <div class="field"><label>${isEn ? 'Condition' : '書況'}</label>
              <select name="condition">
                <option value="全新">全新</option>
                <option value="九成新">九成新</option>
                <option value="良好">良好</option>
                <option value="有筆記">有筆記</option>
              </select>
            </div>
            <div class="field"><label>${isEn ? 'Price (NTD)' : '價格 (NT$)'}</label><input name="priceNtd" type="number" min="0" required></div>
          </div>
          <div class="two-col-fields">
            <div class="field"><label>${isEn ? 'Meetup Campus' : '面交校區'}</label>
              <select name="campus" required>${campuses.map((c) => `<option value="${c.nameZh}">${c.nameZh}</option>`).join('')}</select>
            </div>
            <div class="field"><label>${isEn ? 'Contact Method' : '聯絡方式'}</label>
              <select name="contactMethod">
                <option value="LINE">LINE</option>
                <option value="Email">Email</option>
                <option value="IG">Instagram</option>
              </select>
            </div>
          </div>
          <div class="field"><label>${isEn ? 'Contact Info' : '聯絡帳號'}</label><input name="contactValue" required></div>
          <div class="field"><label>${isEn ? 'Notes' : '書況說明'}</label><textarea name="description" rows="2"></textarea></div>
          <div class="field"><label>${isEn ? 'Photo' : '書籍照片'}</label><input type="file" id="book-img-file" accept="image/*"></div>
          <button type="submit" class="btn btn--primary full">${isEn ? 'Publish Listing' : '確認刊登'}</button>
        </form>
      </div>
    `;
    dialogEl.showModal();
    document.getElementById('book-modal-close').onclick = () => dialogEl.close();
    document.getElementById('book-img-file')?.addEventListener('change', async (ev) => {
      try { bookImg = await readFileAsDataUrl(ev.target.files?.[0], 1.5); } catch (err) { notify(err.message, true); }
    });
    document.getElementById('book-post-form').onsubmit = async (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      try {
        await api('/api/books', {
          method: 'POST',
          body: {
            title: fd.get('title'),
            department: fd.get('department'),
            course: fd.get('course'),
            condition: fd.get('condition'),
            priceNtd: Number(fd.get('priceNtd')),
            campus: fd.get('campus'),
            contactMethod: fd.get('contactMethod'),
            contactValue: fd.get('contactValue'),
            description: fd.get('description'),
            imageDataUrl: bookImg
          }
        });
        dialogEl.close();
        notify('二手書已刊登完成。');
        await loadDataForRoute('books');
        render();
      } catch (err) {
        notify(err.message, true);
      }
    };
  });

  document.querySelectorAll('[data-toggle-book]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const [id, status] = btn.dataset.toggleBook.split(':');
      await api(`/api/books/${encodeURIComponent(id)}`, { method: 'PATCH', body: { status } });
      await loadDataForRoute('books');
      render();
    });
  });

  document.querySelectorAll('[data-del-book]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await api(`/api/books/${encodeURIComponent(btn.dataset.delBook)}`, { method: 'DELETE' });
      notify('已刪除刊登。');
      await loadDataForRoute('books');
      render();
    });
  });
}

function bindProfileEvents() {
  document.querySelectorAll('#profile-edit-form input[name="avatar"]').forEach((inp) => {
    inp.addEventListener('change', () => {
      document.querySelectorAll('#profile-edit-form .avatar-opt').forEach((l) => l.classList.remove('selected'));
      inp.closest('.avatar-opt')?.classList.add('selected');
    });
  });

  document.getElementById('profile-edit-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      const res = await api('/api/profile', {
        method: 'PATCH',
        body: {
          avatar: fd.get('avatar'),
          nickname: fd.get('nickname'),
          campus: fd.get('campus'),
          department: fd.get('department'),
          petName: fd.get('petName')
        }
      });
      state.user = res.user;
      notify('個人資料已儲存。');
      render();
    } catch (err) {
      notify(err.message, true);
    }
  });

  document.getElementById('profile-pw-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await api('/api/profile/password', {
        method: 'POST',
        body: { oldPassword: fd.get('oldPassword'), newPassword: fd.get('newPassword') }
      });
      e.target.reset();
      notify('密碼已更新。');
    } catch (err) {
      notify(err.message, true);
    }
  });

  document.getElementById('btn-profile-logout')?.addEventListener('click', async () => {
    await api('/api/auth/logout', { method: 'POST' }).catch(() => {});
    state.token = '';
    state.user = null;
    localStorage.removeItem(TOKEN_KEY);
    notify('已登出帳號。');
    go('home');
  });

  document.getElementById('btn-delete-account')?.addEventListener('click', () => {
    const isEn = state.lang === 'en';
    dialogEl.innerHTML = `
      <div class="activity-popup">
        <button type="button" class="popup-close" id="del-acct-close">×</button>
        <form class="popup-body stack-form" id="del-acct-form">
          <h2 class="danger-text">${isEn ? 'Confirm Account Deletion' : '確認刪除帳號'}</h2>
          <p class="small muted">${isEn ? `Type DELETE or ${state.user.studentId} to confirm.` : `請輸入 DELETE 或您的學號 ${state.user.studentId} 以確認刪除：`}</p>
          <input id="del-confirm-input" required placeholder="DELETE">
          <button type="submit" class="btn btn--danger full">${isEn ? 'Permanently Delete' : '確認刪除'}</button>
        </form>
      </div>
    `;
    dialogEl.showModal();
    document.getElementById('del-acct-close').onclick = () => dialogEl.close();
    document.getElementById('del-acct-form').onsubmit = async (ev) => {
      ev.preventDefault();
      const confirmText = document.getElementById('del-confirm-input').value;
      try {
        await api('/api/profile', { method: 'DELETE', body: { confirmText } });
        dialogEl.close();
        state.token = '';
        state.user = null;
        localStorage.removeItem(TOKEN_KEY);
        notify('帳號已刪除。');
        go('home');
      } catch (err) {
        notify(err.message, true);
      }
    };
  });
}

function bindAiEvents() {
  let pendingImg = '';
  let pendingImgName = '';
  const box = document.getElementById('ai-messages');
  if (box) box.scrollTop = box.scrollHeight;

  document.getElementById('ai-img-input')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    try {
      pendingImg = await readFileAsDataUrl(file, 1.5);
      pendingImgName = file ? file.name : '';
      document.getElementById('ai-img-badge').textContent = pendingImgName ? pendingImgName : '';
    } catch (err) {
      notify(err.message, true);
    }
  });

  const sendMessage = async (textOverride) => {
    const input = document.getElementById('ai-text-input');
    const msg = textOverride !== undefined ? textOverride : input.value.trim();
    if (!msg && !pendingImg) return;
    const sendBtn = document.getElementById('ai-send-btn');
    sendBtn.disabled = true;
    try {
      const res = await api('/api/ai/chat', {
        method: 'POST',
        body: {
          message: msg,
          imageBase64: pendingImg,
          imageName: pendingImgName,
          lang: state.lang
        }
      });
      pendingImg = '';
      pendingImgName = '';
      if (res.user) state.user = res.user;
      state.aiHistory = [...(state.aiHistory || []), res.userMsg, res.botMsg];
      render();
    } catch (err) {
      notify(err.message, true);
      sendBtn.disabled = false;
    }
  };

  document.getElementById('ai-chat-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    sendMessage();
  });

  document.querySelectorAll('[data-ai-quick]').forEach((btn) => {
    btn.addEventListener('click', () => sendMessage(btn.dataset.aiQuick));
  });

  document.getElementById('btn-ai-clear')?.addEventListener('click', async () => {
    await api('/api/ai/history', { method: 'DELETE' });
    state.aiHistory = [];
    notify('對話紀錄已清空。');
    render();
  });
}

async function render() {
  cleanupMedia();
  let route = getRoute();

  try {
    await loadDataForRoute(route);
  } catch (err) {
    notify(err.message, true);
  }

  if (PROTECTED_ROUTES.has(route) && !state.user) {
    state.intendedRoute = route;
    notify(t(state.lang, 'needLoginMsg'));
    route = 'login';
    history.replaceState(null, '', '#/login');
  }

  if (route === 'login' && state.user) {
    route = 'home';
    history.replaceState(null, '', '#/');
  }

  let bodyHtml = '';
  if (route === 'home') bodyHtml = renderHomePage(state);
  else if (route === 'login') bodyHtml = renderLoginPage(state);
  else if (route === 'bus') bodyHtml = renderBusPage(state);
  else if (route === 'power') bodyHtml = renderPowerPage(state);
  else if (route === 'plate') bodyHtml = renderPlatePage(state);
  else if (route === 'tasks') bodyHtml = renderTasksPage(state);
  else if (route === 'records') bodyHtml = renderRecordsPage(state);
  else if (route === 'community') bodyHtml = renderCommunityPage(state);
  else if (route === 'shop') bodyHtml = renderShopPage(state);
  else if (route === 'books') bodyHtml = renderBooksPage(state);
  else if (route === 'profile') bodyHtml = renderProfilePage(state);
  else if (route === 'ai') bodyHtml = renderAiPage(state);
  else bodyHtml = renderHomePage(state);

  appEl.innerHTML = `${renderNavbar(route)}<main id="main" class="${route === 'home' ? 'home-main' : 'sub-main'}">${bodyHtml}</main>`;

  bindCommonEvents();
  if (route === 'home') {
    bindHomeEvents();
    if (state.pendingScroll) {
      const sel = state.pendingScroll;
      state.pendingScroll = '';
      setTimeout(() => document.querySelector(sel)?.scrollIntoView({ behavior: 'smooth' }), 80);
    }
  } else if (route === 'login') bindLoginEvents();
  else if (route === 'bus') bindBusEvents();
  else if (route === 'power') bindPowerEvents();
  else if (route === 'plate') bindPlateEvents();
  else if (route === 'tasks') bindTasksEvents();
  else if (route === 'records') bindRecordsEvents();
  else if (route === 'community') bindCommunityEvents();
  else if (route === 'shop') bindShopEvents();
  else if (route === 'books') bindBooksEvents();
  else if (route === 'profile') bindProfileEvents();
  else if (route === 'ai') bindAiEvents();
}

window.addEventListener('hashchange', () => {
  window.scrollTo(0, 0);
  render();
});

dialogEl.addEventListener('click', (e) => {
  if (e.target === dialogEl) dialogEl.close();
});

setTimeout(() => {
  document.getElementById('splash')?.classList.add('done');
}, 450);

render();
