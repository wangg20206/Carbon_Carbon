function actionTypeLabel(type, isEn) {
  const map = {
    bus: isEn ? 'Shuttle Bus' : '校車搭乘',
    power: isEn ? 'Room Power' : '室內省電',
    plate: isEn ? 'Eco Plate' : '餐盤使用',
    task: isEn ? 'Daily Task' : '每日任務'
  };
  return map[type] || type;
}

export function renderBusPage(state) {
  const isEn = state.lang === 'en';
  const limits = state.energyStatus?.limits?.bus || { used: 0, max: 2 };
  const stations = state.bootstrap?.busStations || {};
  const destinations = state.bootstrap?.busDestinations || [];
  const scanned = state.busScannedStation;

  return `
    <div class="subpage-wrap">
      <div class="subpage-head">
        <div>
          <span class="eyebrow dark">CAMPUS ENERGY · 01</span>
          <h1>${isEn ? 'Campus Shuttle Check-In' : '校車搭乘減碳集點'}</h1>
          <p class="muted">${isEn ? 'Scan the shuttle QR code and select your drop-off destination to calculate your carbon reduction.' : '掃描校車 QR Code 並填寫下車目的地，計算個人減碳量與點數。'}</p>
        </div>
        <div class="quota-badge ${limits.used >= limits.max ? 'full' : ''}">
          ${isEn ? 'Today' : '今日次數'}：<strong>${limits.used} / ${limits.max}</strong>
        </div>
      </div>

      <div class="two-col-layout">
        <section class="panel">
          <h2>1. ${isEn ? 'Scan Shuttle QR Code' : '掃描校車 QR Code'}</h2>
          <div class="camera-stage" id="bus-camera-stage">
            <div class="camera-frame"></div>
            <div class="camera-idle" id="bus-camera-idle">
              <strong>${isEn ? 'Align Shuttle QR Code inside frame' : '將校車 QR Code 對準框內'}</strong>
            </div>
            <video id="bus-video" muted playsinline hidden></video>
            <canvas id="bus-canvas" hidden></canvas>
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn--primary" id="bus-start-cam">${isEn ? 'Start QR Camera' : '開啟相機掃碼'}</button>
            <button type="button" class="btn btn--secondary" id="bus-stop-cam" hidden>${isEn ? 'Stop Camera' : '停止掃描'}</button>
          </div>
          <p class="small muted mt-12" id="bus-cam-msg"></p>

          <form id="bus-code-form" class="inline-form">
            <div class="field">
              <label for="bus-station-input">${isEn ? 'Shuttle Station Code' : '校車據點代碼'}</label>
              <input id="bus-station-input" placeholder="BUS-JG" value="${scanned ? scanned.code : ''}">
            </div>
            <button type="submit" class="btn btn--outline-green">${isEn ? 'Verify' : '確認代碼'}</button>
          </form>

          <details class="qr-demo-box">
            <summary>${isEn ? 'Shuttle Station QR Codes' : '校車據點 QR Code 列表'}</summary>
            <div class="qr-grid">
              ${Object.entries(stations).map(([, st]) => `
                <div class="qr-demo-card">
                  <div class="qr-svg" data-bus-qr="${st.code}"></div>
                  <strong>${isEn ? st.nameEn : st.nameZh}</strong>
                  <code>${st.code}</code>
                  <button type="button" class="text-btn" data-pick-bus="${st.code}">${isEn ? 'Select' : '選取'}</button>
                </div>
              `).join('')}
            </div>
          </details>
        </section>

        <section class="panel">
          <h2>2. ${isEn ? 'Select Drop-Off Destination' : '填寫下車目的地'}</h2>
          ${scanned ? `
            <div class="notice success">
              <strong>${isEn ? 'Boarded at:' : '上車據點：'} ${isEn ? scanned.nameEn : scanned.nameZh}</strong>
            </div>
            <form id="bus-submit-form" class="stack-form mt-12">
              <div class="field">
                <label for="bus-dest">${isEn ? 'Drop-off Destination' : '下車目的地'}</label>
                <select id="bus-dest" name="destinationId" required>
                  <option value="">${isEn ? 'Select destination' : '請選擇下車校區或站點'}</option>
                  ${destinations.map((d) => `<option value="${d.id}">${isEn ? d.nameEn : d.nameZh}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label for="bus-km">${isEn ? 'Distance (km)' : '預估里程（公里，選填）'}</label>
                <input id="bus-km" name="customKm" type="number" min="1" max="60" step="0.5" placeholder="${isEn ? 'Auto by route' : '留白依路線換算'}">
              </div>
              <button type="submit" class="btn btn--primary full" ${limits.used >= limits.max ? 'disabled' : ''}>
                ${limits.used >= limits.max ? (isEn ? 'Daily Limit Reached' : '今日已達上限') : (isEn ? 'Confirm & Earn Points' : '確認搭乘並領取點數')}
              </button>
            </form>
          ` : `
            <div class="empty-box">
              <p>${isEn ? 'Please scan or enter a shuttle QR code first.' : '請先掃描或輸入校車據點代碼。'}</p>
            </div>
          `}
        </section>
      </div>
    </div>
  `;
}

export function renderPowerPage(state) {
  const isEn = state.lang === 'en';
  const limits = state.energyStatus?.limits?.power || { used: 0, max: 1 };
  const campuses = state.bootstrap?.campuses || [];
  const vCode = state.powerVerifyCode || 'PWR-8421';

  return `
    <div class="subpage-wrap">
      <div class="subpage-head">
        <div>
          <span class="eyebrow dark">CAMPUS ENERGY · 02</span>
          <h1>${isEn ? 'Classroom Power Saving' : '室內省電認證'}</h1>
          <p class="muted">${isEn ? 'Record a 3-second live camera clip showing lights and fans off in an empty room. Film the AC remote if needed.' : '使用即時相機錄製 3 秒無人教室關燈與關電扇畫面，若無法確認冷氣可多拍攝冷氣遙控器關閉畫面。'}</p>
        </div>
        <div class="quota-badge ${limits.used >= limits.max ? 'full' : ''}">
          ${isEn ? 'Today' : '今日次數'}：<strong>${limits.used} / ${limits.max}</strong>
        </div>
      </div>

      <div class="two-col-layout">
        <section class="panel">
          <h2>1. ${isEn ? 'Live 3-Second Video Recording' : '即時相機 3 秒錄影'}</h2>
          <div class="anticheat-banner">
            <strong>${isEn ? 'Verification Code:' : '動態驗證碼：'}</strong> <code>${vCode}</code>
          </div>

          <div class="camera-stage" id="power-stage">
            <div class="camera-idle" id="power-idle">
              <strong>${isEn ? 'Open camera and record 3s clip' : '開啟相機後錄製 3 秒影片'}</strong>
            </div>
            <video id="power-live-video" muted playsinline hidden></video>
            <video id="power-preview-video" controls playsinline hidden></video>
            <div class="rec-timer" id="power-timer" hidden>REC 3s</div>
          </div>

          <div class="btn-row">
            <button type="button" class="btn btn--secondary" id="power-open-cam">${isEn ? 'Open Camera' : '開啟相機'}</button>
            <button type="button" class="btn btn--primary" id="power-rec-btn" disabled>${isEn ? 'Record 3s Video' : '開始錄製 3 秒影片'}</button>
          </div>
          <p class="small muted mt-12" id="power-cam-status"></p>
        </section>

        <section class="panel">
          <h2>2. ${isEn ? 'Classroom Info & AI Check' : '教室資訊與 AI 判斷'}</h2>
          <form id="power-submit-form" class="stack-form">
            <div class="field">
              <label for="power-campus">${isEn ? 'Campus' : '校區'}</label>
              <select id="power-campus" name="campus" required>
                ${campuses.map((c) => `<option value="${c.nameZh}">${isEn ? c.nameEn : c.nameZh}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="power-room">${isEn ? 'Classroom Code' : '教室編號'}</label>
              <input id="power-room" name="roomCode" required placeholder="B304" maxlength="12">
            </div>
            <button type="submit" class="btn btn--primary full" id="power-submit-btn" ${limits.used >= limits.max ? 'disabled' : ''}>
              ${limits.used >= limits.max ? (isEn ? 'Daily Limit Reached' : '今日已完成認證') : (isEn ? 'Submit Video to AI' : '送出影片進行 AI 判斷')}
            </button>
          </form>
          <div id="power-ai-result"></div>
        </section>
      </div>
    </div>
  `;
}

export function renderPlatePage(state) {
  const isEn = state.lang === 'en';
  const limits = state.energyStatus?.limits?.plate || { used: 0, max: 2 };
  const machines = state.bootstrap?.plateMachines || {};
  const session = state.plateSession;

  return `
    <div class="subpage-wrap">
      <div class="subpage-head">
        <div>
          <span class="eyebrow dark">CAMPUS ENERGY · 03</span>
          <h1>${isEn ? 'Eco Plate Smart Machine' : '餐盤使用認證'}</h1>
          <p class="muted">${isEn ? 'Scan the machine QR code, place your reusable plate into the smart machine, and receive the AI verification result.' : '掃描實體餐盤機專屬 QR Code，將餐盤投入實體機器後由 AI 工具判斷並回傳結果。'}</p>
        </div>
        <div class="quota-badge ${limits.used >= limits.max ? 'full' : ''}">
          ${isEn ? 'Today' : '今日次數'}：<strong>${limits.used} / ${limits.max}</strong>
        </div>
      </div>

      <div class="two-col-layout">
        <section class="panel">
          <h2>1. ${isEn ? 'Scan Machine QR Code' : '掃描專屬機器 QR Code'}</h2>
          <div class="camera-stage" id="plate-qr-stage">
            <div class="camera-frame"></div>
            <div class="camera-idle" id="plate-qr-idle">
              <strong>${isEn ? 'Align machine QR Code inside frame' : '將機器專屬 QR Code 對準框內'}</strong>
            </div>
            <video id="plate-qr-video" muted playsinline hidden></video>
            <canvas id="plate-qr-canvas" hidden></canvas>
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn--primary" id="plate-start-qr" ${limits.used >= limits.max ? 'disabled' : ''}>${isEn ? 'Scan Machine QR' : '開啟相機掃描 QR Code'}</button>
            <button type="button" class="btn btn--secondary" id="plate-stop-qr" hidden>${isEn ? 'Stop Camera' : '停止掃描'}</button>
          </div>
          <p class="small muted mt-12" id="plate-qr-msg"></p>

          <form id="plate-code-form" class="inline-form">
            <div class="field">
              <label for="plate-machine-input">${isEn ? 'Machine QR Code' : '機器專屬代碼'}</label>
              <input id="plate-machine-input" placeholder="PLATE-M01" value="${session ? session.machineId : ''}">
            </div>
            <button type="submit" class="btn btn--outline-green" ${limits.used >= limits.max ? 'disabled' : ''}>${isEn ? 'Connect' : '連線機台'}</button>
          </form>

          <details class="qr-demo-box">
            <summary>${isEn ? 'Machine QR Codes' : '實體機器專屬 QR Code'}</summary>
            <div class="qr-grid">
              ${Object.values(machines).map((m) => `
                <div class="qr-demo-card">
                  <div class="qr-svg" data-plate-qr="${m.code}"></div>
                  <strong>${isEn ? m.nameEn : m.nameZh}</strong>
                  <code>${m.code}</code>
                  <button type="button" class="text-btn" data-pick-plate="${m.code}">${isEn ? 'Connect' : '連線'}</button>
                </div>
              `).join('')}
            </div>
          </details>
        </section>

        <section class="panel">
          <h2>2. ${isEn ? 'Physical Machine AI Result' : '實體機器 AI 判斷結果'}</h2>
          ${session ? `
            <div class="machine-status-card ${session.status}">
              <div class="machine-status-head">
                <strong>${session.machineName}</strong>
                <code>${session.id}</code>
              </div>
              <p class="machine-status-msg">${session.message}</p>
              ${session.status === 'waiting' ? `
                <div class="waiting-indicator">
                  <span class="pulse-dot"></span>
                  <span>${isEn ? 'Waiting for physical machine AI verdict...' : '請將餐盤投入實體機器，等待 AI 判斷回傳中...'}</span>
                </div>
              ` : ''}
              ${session.status === 'success' ? `
                <div class="notice success mt-12">
                  <strong>${isEn ? 'Verification Succeeded!' : 'AI 判斷成功！'}</strong><br>
                  <span>+${session.pointsEarned} ${isEn ? 'pts' : '點'} · -${Number(session.carbonSaved).toFixed(2)} kg CO₂e</span>
                </div>
              ` : ''}
              ${session.status === 'failed' ? `
                <div class="notice error mt-12">
                  <strong>${isEn ? 'Verification Failed' : 'AI 判斷不成功'}</strong>
                </div>
              ` : ''}
            </div>
          ` : `
            <div class="empty-box">
              <p>${isEn ? 'Scan the machine QR code on the left to begin.' : '請先掃描實體機器上的專屬 QR Code 以啟動餐盤辨識。'}</p>
            </div>
          `}
        </section>
      </div>
    </div>
  `;
}

export function renderTasksPage(state) {
  const isEn = state.lang === 'en';
  const tasks = state.tasksData?.tasks || [];
  const task = tasks[0];

  return `
    <div class="subpage-wrap">
      <div class="subpage-head">
        <div>
          <span class="eyebrow dark">DAILY ECO QUEST</span>
          <h1>${isEn ? 'Daily Task' : '每日任務'}</h1>
          <p class="muted">${isEn ? 'Complete today’s task and submit proof for AI verification.' : '每日提供 1 項任務，完成後提交執行說明或照片由 AI 判斷是否完成。'}</p>
        </div>
        <a href="#/records" class="btn btn--outline-green">${isEn ? 'View History' : '查看歷史紀錄'}</a>
      </div>

      ${task ? `
        <article class="panel single-task-card ${task.claimed ? 'claimed' : ''}">
          <div class="task-top">
            <span class="task-badge">${isEn ? 'TODAY TASK' : '今日任務'}</span>
            <span class="point-pill">+${task.points} ${isEn ? 'pts' : '點'} · ${task.carbon} kg CO₂e</span>
          </div>
          <h2 class="mt-12">${isEn ? task.titleEn : task.titleZh}</h2>
          ${task.descZh ? `<p class="muted mt-12">${isEn ? task.descEn : task.descZh}</p>` : ''}

          ${task.claimed ? `
            <div class="notice success mt-20">
              <strong>${isEn ? 'Completed & Verified by AI' : '今日任務已完成並通過 AI 驗證'}</strong>
            </div>
          ` : `
            <form id="task-verify-form" class="stack-form mt-20" data-task-id="${task.id}">
              <div class="field">
                <label for="task-proof-text">${isEn ? 'Describe what you did' : '請輸入您的任務完成說明'}</label>
                <textarea id="task-proof-text" name="proofText" rows="3" required placeholder="${isEn ? 'Describe how you completed today’s task...' : '請簡述您如何完成這項任務'}"></textarea>
              </div>
              <div class="btn-row wrap">
                <label class="btn btn--secondary btn-sm">
                  ${isEn ? 'Attach Photo' : '附上照片'}
                  <input type="file" id="task-proof-img" accept="image/*" hidden>
                </label>
                <span id="task-img-name" class="small muted"></span>
              </div>
              <button type="submit" class="btn btn--primary" id="task-verify-btn">${isEn ? 'Submit for AI Verification' : '提交給 AI 判斷是否完成'}</button>
            </form>
            <div id="task-ai-feedback"></div>
          `}
        </article>
      ` : ''}
    </div>
  `;
}

function renderTrendSvg(days, isEn) {
  const vals = days.map((d) => d.carbon);
  const max = Math.max(0.5, ...vals);
  const top = Math.ceil(max * 10) / 10;
  const x = (i) => 48 + (i * 500) / Math.max(1, days.length - 1);
  const y = (v) => 158 - (v / top) * 120;
  const line = vals.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i)},${y(v)}`).join(' ');
  return `
    <svg class="trend-chart" viewBox="0 0 570 198" role="img" aria-label="${isEn ? '7-day carbon trend' : '近七日減碳趨勢'}">
      <defs>
        <linearGradient id="area-green" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#2d6a4f" stop-opacity="0.25"/>
          <stop offset="1" stop-color="#2d6a4f" stop-opacity="0"/>
        </linearGradient>
      </defs>
      ${[0, 1, 2, 3].map((i) => {
        const val = (top * (3 - i)) / 3;
        const yy = y(val);
        return `<line x1="48" x2="548" y1="${yy}" y2="${yy}" stroke="#e3ebe4" stroke-dasharray="3 4"/><text x="36" y="${yy + 4}" text-anchor="end">${val.toFixed(2)}</text>`;
      }).join('')}
      <path d="${line} L548,158 L48,158 Z" fill="url(#area-green)"/>
      <path d="${line}" fill="none" stroke="#256343" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
      ${vals.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="#fff" stroke="#256343" stroke-width="2.2"/>`).join('')}
      ${days.map((d, i) => `<text x="${x(i)}" y="186" text-anchor="middle">${d.day.slice(5).replace('-', '/')}</text>`).join('')}
    </svg>
  `;
}

function renderDonutSvg(breakdown, isEn) {
  const entries = [
    ['bus', '#256343', isEn ? 'Shuttle' : '校車'],
    ['power', '#3b82f6', isEn ? 'Power' : '省電'],
    ['plate', '#d97706', isEn ? 'Plate' : '餐盤'],
    ['task', '#7c3aed', isEn ? 'Task' : '任務']
  ];
  const total = Object.values(breakdown).reduce((a, b) => a + b, 0);
  const r = 52;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  const arcs = entries.map(([k, color]) => {
    const cnt = breakdown[k] || 0;
    const len = total ? (cnt / total) * circ : 0;
    const svg = cnt
      ? `<circle cx="68" cy="68" r="${r}" fill="none" stroke="${color}" stroke-width="13" stroke-dasharray="${len} ${circ - len}" stroke-dashoffset="${-offset}"/>`
      : '';
    offset += len;
    return svg;
  }).join('');

  return `
    <div class="donut-row">
      <div class="donut-wrap">
        <svg class="donut" viewBox="0 0 136 136"><circle cx="68" cy="68" r="${r}" fill="none" stroke="#e9efe9" stroke-width="13"/>${arcs}</svg>
        <div class="donut-center"><strong>${total}</strong><span>${isEn ? 'actions' : '次行動'}</span></div>
      </div>
      <div class="breakdown-list">
        ${entries.map(([k, color, label]) => `
          <div class="breakdown-item">
            <span class="color-dot" style="background:${color}"></span>
            <span>${label}</span>
            <strong>${total ? Math.round(((breakdown[k] || 0) / total) * 100) : 0}%</strong>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderPetVisual(level) {
  const heights = [42, 65, 88, 112, 128];
  const h = heights[(level || 1) - 1] || 65;
  return `
    <svg class="pet-svg" viewBox="0 0 160 150" aria-hidden="true">
      <ellipse cx="80" cy="134" rx="48" ry="10" fill="#d8e9dc"/>
      <path d="M55 112 h50 l-7 22 h-36 z" fill="#b07d56"/>
      <rect x="50" y="106" width="60" height="10" rx="4" fill="#c69168"/>
      <path d="M80 106 V${120 - h * 0.65}" stroke="#2d6a4f" stroke-width="6" stroke-linecap="round"/>
      ${level >= 1 ? `<circle cx="80" cy="${115 - h * 0.65}" r="${12 + level * 5}" fill="#52b788" opacity="0.88"/>` : ''}
      ${level >= 2 ? `<circle cx="62" cy="${118 - h * 0.55}" r="${8 + level * 3}" fill="#40916c"/>` : ''}
      ${level >= 3 ? `<circle cx="98" cy="${118 - h * 0.55}" r="${8 + level * 3}" fill="#74c69d"/>` : ''}
      ${level >= 5 ? `<circle cx="80" cy="26" r="6" fill="#fbbf24"/><circle cx="52" cy="48" r="4" fill="#a7f3d0"/><circle cx="108" cy="48" r="4" fill="#a7f3d0"/>` : ''}
    </svg>
  `;
}

export function renderRecordsPage(state) {
  const isEn = state.lang === 'en';
  const data = state.recordsData || {
    todaySummary: { count: 0, points: 0, carbon: 0, actions: [] },
    rangeSummary: { count: 0, points: 0, carbon: 0 },
    recent7Days: [],
    breakdown: {},
    records: [],
    pet: { petName: '小綠芽', level: 1, stageZh: '淨零種子', stageEn: 'Zero-Carbon Seed', exp: 0, nextExp: 80, progressPct: 0 }
  };
  const pet = data.pet;
  const range = state.recordsRange || '7d';
  const type = state.recordsType || 'all';

  return `
    <div class="subpage-wrap">
      <div class="subpage-head">
        <div>
          <span class="eyebrow dark">HISTORY & ECO-PET GROWTH</span>
          <h1>${isEn ? 'Carbon Records & Eco-Companion' : '減碳歷史紀錄與養成系統'}</h1>
          <p class="muted">${isEn ? 'Review today’s impact, trend charts, up to 3 months of history, and grow your campus tree.' : '檢視今日減碳紀錄、七日趨勢圖表、最長三個月歷史查詢與樹苗養成系統。'}</p>
        </div>
      </div>

      <div class="records-top-grid">
        <section class="panel today-panel">
          <h2>${isEn ? 'Today’s Impact' : '今日減碳總覽'}</h2>
          <div class="mini-stats">
            <div><span>${isEn ? 'Actions Today' : '今日完成'}</span><strong>${data.todaySummary.count} ${isEn ? 'items' : '項'}</strong></div>
            <div><span>${isEn ? 'Carbon Saved' : '今日減碳'}</span><strong>${data.todaySummary.carbon.toFixed(2)} kg</strong></div>
            <div><span>${isEn ? 'Points Earned' : '今日點數'}</span><strong>+${data.todaySummary.points}</strong></div>
          </div>
          <p class="small muted mt-12">
            ${data.todaySummary.actions.length
              ? data.todaySummary.actions.map((a) => `${actionTypeLabel(a.type, isEn)} · ${a.stationOrRoute}`).join('、')
              : (isEn ? 'No actions recorded today yet.' : '今天尚未登錄行動。')}
          </p>
        </section>

        <section class="panel pet-panel">
          <div class="pet-flex">
            ${renderPetVisual(pet.level)}
            <div class="pet-info">
              <span class="task-badge">${isEn ? `Lv.${pet.level} · ${pet.stageEn}` : `Lv.${pet.level} · ${pet.stageZh}`}</span>
              <h3>${pet.petName}</h3>
              <div class="pet-bar"><div class="pet-bar-fill" style="width:${pet.progressPct}%"></div></div>
              <p class="small muted">EXP: ${pet.exp} / ${pet.nextExp}</p>
              <button type="button" class="btn btn--outline-green" id="btn-water-pet">${isEn ? 'Water Eco-Tree (+10 EXP)' : '每日灌溉能量 (+10 EXP)'}</button>
            </div>
          </div>
        </section>
      </div>

      <div class="chart-grid mt-20">
        <section class="panel">
          <h2>${isEn ? '7-Day Carbon Reduction Trend' : '本週七日減碳趨勢'}</h2>
          ${data.recent7Days.length ? renderTrendSvg(data.recent7Days, isEn) : ''}
        </section>
        <section class="panel">
          <h2>${isEn ? 'Action Type Distribution' : '減碳行動比例'}</h2>
          ${renderDonutSvg(data.breakdown, isEn)}
        </section>
      </div>

      <section class="panel mt-20">
        <div class="records-toolbar">
          <div>
            <h2>${isEn ? 'Action History Query' : '歷史紀錄查詢'}</h2>
            <p class="small muted">${isEn ? `${data.rangeSummary.count} items · ${data.rangeSummary.carbon.toFixed(2)} kg CO₂e · +${data.rangeSummary.points} pts` : `共 ${data.rangeSummary.count} 筆 · 減碳 ${data.rangeSummary.carbon.toFixed(2)} kg CO₂e · 獲得 +${data.rangeSummary.points} 點`}</p>
          </div>
          <div class="btn-row">
            <select id="rec-range" class="select-compact" aria-label="查詢天數">
              <option value="7d" ${range === '7d' ? 'selected' : ''}>${isEn ? 'Last 7 Days' : '近 7 天'}</option>
              <option value="30d" ${range === '30d' ? 'selected' : ''}>${isEn ? 'Last 1 Month' : '近 1 個月'}</option>
              <option value="90d" ${range === '90d' ? 'selected' : ''}>${isEn ? 'Last 3 Months' : '近 3 個月'}</option>
            </select>
            <select id="rec-type" class="select-compact" aria-label="篩選類型">
              <option value="all" ${type === 'all' ? 'selected' : ''}>${isEn ? 'All Actions' : '全部類型'}</option>
              <option value="bus" ${type === 'bus' ? 'selected' : ''}>${isEn ? 'Shuttle Bus' : '校車搭乘'}</option>
              <option value="power" ${type === 'power' ? 'selected' : ''}>${isEn ? 'Room Power' : '室內省電'}</option>
              <option value="plate" ${type === 'plate' ? 'selected' : ''}>${isEn ? 'Eco Plate' : '餐盤使用'}</option>
              <option value="task" ${type === 'task' ? 'selected' : ''}>${isEn ? 'Daily Task' : '每日任務'}</option>
            </select>
          </div>
        </div>
        ${data.records.length ? `
          <ul class="record-list">
            ${data.records.map((r) => `
              <li class="record-item">
                <span class="rec-tag ${r.type}">${actionTypeLabel(r.type, isEn)}</span>
                <div class="rec-main">
                  <strong>${r.stationOrRoute}</strong>
                  <span>${r.day} · ${new Date(r.createdAt).toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div class="rec-reward">
                  <strong>+${r.pointsEarned} ${isEn ? 'pts' : '點'}</strong>
                  <span>-${r.carbonSaved.toFixed(2)} kg CO₂e</span>
                </div>
              </li>
            `).join('')}
          </ul>
        ` : `<div class="empty-box"><p>${isEn ? 'No records in this period.' : '此區間尚無減碳紀錄。'}</p></div>`}
      </section>
    </div>
  `;
}
