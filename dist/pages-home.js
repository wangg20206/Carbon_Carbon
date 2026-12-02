import { t } from './i18n.js';
import { renderAvatarSvg } from './avatars.js';

export function renderHomePage(state) {
  const { lang, bootstrap } = state;
  const isEn = lang === 'en';
  const campuses = bootstrap?.campuses || [];
  const news = bootstrap?.news || [];

  return `
    <section class="hero-section" id="home-hero">
      <img class="hero-bg" src="images/hero-campus.jpg" alt="${isEn ? 'NKUST Eco Campus Night Sky' : '高科大永續校園夜景'}">
      <div class="hero-scrim"></div>
      <svg class="hero-orbit-svg" viewBox="0 0 1200 500" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-40 420 Q 520 80 1240 210" fill="none" stroke="rgba(167,243,208,0.28)" stroke-width="1.8"/>
        <path d="M-40 470 Q 640 160 1240 290" fill="none" stroke="rgba(167,243,208,0.14)" stroke-width="1.2"/>
      </svg>
      <div class="container hero-content">
        <span class="hero-eyebrow">${t(lang, 'heroKicker')}</span>
        <h1>${t(lang, 'heroTitle')}</h1>
        <p class="hero-lead">${t(lang, 'heroSub')}</p>
        <div class="hero-actions">
          <a class="btn btn--glow" href="#/bus">${t(lang, 'heroCtaPrimary')}</a>
          <button type="button" class="btn btn--ghost-light" data-scroll-target="#about-calc">${t(lang, 'heroCtaCalc')}</button>
        </div>
        <div class="hero-metrics">
          <div class="hero-metric"><strong>0.467 <small>kg CO₂e/kWh</small></strong><span>${isEn ? '114 Taiwan Power Factor' : '114年能源署電力排碳係數'}</span></div>
          <div class="hero-metric"><strong>5 <small>${isEn ? 'Campuses' : '大校區'}</small></strong><span>${isEn ? 'NKUST Integrated' : '建工 · 第一 · 楠梓 · 燕巢 · 旗津'}</span></div>
          <div class="hero-metric"><strong>AI <small>Verify</small></strong><span>${isEn ? 'Smart Verification & Assistant' : '智慧辨識與減碳助手'}</span></div>
        </div>
      </div>
      <div class="hero-bottom-fade"></div>
    </section>

    <section class="dark-band" id="home-news">
      <div class="container">
        <div class="section-header-split">
          <div>
            <span class="eyebrow light">${t(lang, 'newsKicker')}</span>
            <h2 class="section-heading light">${t(lang, 'newsTitle')}</h2>
            <p class="section-sub light">${t(lang, 'newsSub')}</p>
          </div>
          <div class="carousel-arrows">
            <button type="button" class="circle-arrow" data-news-dir="-1" aria-label="Previous news">&#8592;</button>
            <button type="button" class="circle-arrow" data-news-dir="1" aria-label="Next news">&#8594;</button>
          </div>
        </div>
        <div class="news-track" id="news-track">
          ${news.map((n, idx) => `
            <article class="news-card">
              <div class="news-img-wrap">
                <img src="${n.image}" alt="${isEn ? n.titleEn : n.titleZh}" loading="lazy">
                <span class="news-tag">${isEn ? n.tagEn : n.tagZh}</span>
              </div>
              <div class="news-body">
                <time class="news-date">${n.date}</time>
                <h3>${isEn ? n.titleEn : n.titleZh}</h3>
                <p>${isEn ? n.summaryEn : n.summaryZh}</p>
                <button type="button" class="text-btn" data-open-news="${idx}">${isEn ? 'Read Details' : '查看詳情'}</button>
              </div>
            </article>
          `).join('')}
        </div>
      </div>
    </section>

    <section class="dark-band alt-emerald" id="home-scenes">
      <div class="container">
        <div class="section-header-center">
          <span class="eyebrow light">${t(lang, 'scenesKicker')}</span>
          <h2 class="section-heading light">${t(lang, 'scenesTitle')}</h2>
          <p class="section-sub light">${t(lang, 'scenesSub')}</p>
        </div>
        <div class="scene-cards-grid">
          <article class="scene-card">
            <span class="scene-badge">01 · ${isEn ? 'SHUTTLE TRANSIT' : '跨校區通勤'}</span>
            <h3>${isEn ? 'Onboard QR + Route Carbon Math' : '上車掃碼，下車算減碳'}</h3>
            <p>${isEn ? 'Scan the NKUST shuttle QR code and choose your destination campus or MRT station. Earn points up to 2 times daily.' : '掃描校車 QR Code 後選擇下車目的地，依行駛距離換算個人減碳量，每日上限 2 次。'}</p>
            <a class="scene-link" href="#/bus">${isEn ? 'Go to Shuttle Check-in' : '前往校車搭乘'}</a>
          </article>
          <article class="scene-card">
            <span class="scene-badge">02 · ${isEn ? 'CLASSROOM POWER' : '離室關燈節電'}</span>
            <h3>${isEn ? '3-Second Live Video + Anti-Cheat' : '3 秒即時錄影 · AI 審核'}</h3>
            <p>${isEn ? 'Record a 3-second live camera clip of lights and fans turned off, including AC remote if needed. 1 claim per day.' : '呼叫即時相機錄製 3 秒關燈關電扇畫面，冷氣可多拍遙控器，每日上限 1 次。'}</p>
            <a class="scene-link" href="#/power">${isEn ? 'Go to Room Power' : '前往室內省電'}</a>
          </article>
          <article class="scene-card">
            <span class="scene-badge">03 · ${isEn ? 'ECO DINING' : '餐盤機器辨識'}</span>
            <h3>${isEn ? 'Scan Machine QR & Return Plate' : '掃碼連結實體餐盤辨識機'}</h3>
            <p>${isEn ? 'Scan the machine QR code, place your reusable plate into the smart kiosk, and receive instant AI verification.' : '掃描專屬 QR Code 並將餐盤投入實體機器，由 AI 判斷回傳結果，每日上限 2 次。'}</p>
            <a class="scene-link" href="#/plate">${isEn ? 'Go to Eco Plate' : '前往餐盤使用'}</a>
          </article>
        </div>
      </div>
    </section>

    <section class="arc-banner-section">
      <div class="container arc-banner-grid">
        <div class="arc-visual">
          <div class="arc-ring"></div>
          <img src="images/about-campus.jpg" alt="${isEn ? 'Eco Campus' : '永續綠能校園'}">
        </div>
        <div class="arc-copy">
          <span class="eyebrow light">${t(lang, 'bannerKicker')}</span>
          <h2>${t(lang, 'bannerTitle')}</h2>
          <p>${t(lang, 'bannerSub')}</p>
          <div class="arc-pills">
            <span>${isEn ? 'NKUST @nkust.edu.tw Account' : '高科大 @nkust.edu.tw 帳號登入'}</span>
            <span>${isEn ? 'AI-Verified Daily Quest' : 'AI 驗證每日任務'}</span>
            <span>${isEn ? 'Eco Pet Growth System' : '校園樹苗養成系統'}</span>
          </div>
        </div>
      </div>
    </section>

    <section class="light-band" id="home-three-col">
      <div class="container">
        <div class="section-header-center">
          <span class="eyebrow dark">${t(lang, 'threeColKicker')}</span>
          <h2 class="section-heading dark">${t(lang, 'threeColTitle')}</h2>
        </div>
        <div class="three-col-grid">
          <article class="three-col-card">
            <img src="images/scene-bus.jpg" alt="${isEn ? 'Campus Shuttle Bus' : '校車搭乘'}" loading="lazy">
            <div class="three-col-body">
              <span class="limit-pill">${isEn ? 'Max 2 / Day · +15~45 pts' : '每日最多 2 次 · +15~45 點'}</span>
              <h3>${t(lang, 'navBus')}</h3>
              <p>${isEn ? 'Compared to private cars (0.104 kg/pkm), campus shuttle (~0.04 kg/pkm) saves ~0.064 kg CO₂e per km.' : '依交通部與環境部參考係數，校車 0.04 對比小客車 0.104，每公里約省 0.064 kg CO₂e。'}</p>
              <a href="#/bus" class="btn btn--outline-green">${isEn ? 'Scan Shuttle QR' : '前往校車打卡'}</a>
            </div>
          </article>
          <article class="three-col-card">
            <img src="images/scene-power.jpg" alt="${isEn ? 'Classroom Energy Saving' : '室內省電'}" loading="lazy">
            <div class="three-col-body">
              <span class="limit-pill">${isEn ? 'Max 1 / Day · +35 pts' : '每日最多 1 次 · +35 點'}</span>
              <h3>${t(lang, 'navPower')}</h3>
              <p>${isEn ? 'Turning off idle classroom AC, fans & lights saves ~2.5 kWh (2.5 × 0.467 = 1.17 kg CO₂e).' : '依經濟部能源署 114 年電力排碳係數 0.467 kg CO₂e/度，離室關電約省 1.17 kg CO₂e。'}</p>
              <a href="#/power" class="btn btn--outline-green">${isEn ? 'Record 3s Video' : '前往 3 秒錄影'}</a>
            </div>
          </article>
          <article class="three-col-card">
            <img src="images/scene-plate.jpg" alt="${isEn ? 'Reusable Meal Plate' : '餐盤使用'}" loading="lazy">
            <div class="three-col-body">
              <span class="limit-pill">${isEn ? 'Max 2 / Day · +25 pts' : '每日最多 2 次 · +25 點'}</span>
              <h3>${t(lang, 'navPlate')}</h3>
              <p>${isEn ? 'Replacing a single coated paper lunchbox avoids ~0.48 kg CO₂e across its life cycle.' : '依環境部產品碳足跡統計，減少 1 個淋膜一次性紙餐盒約可減少 0.48 kg CO₂e。'}</p>
              <a href="#/plate" class="btn btn--outline-green">${isEn ? 'Scan Machine QR' : '前往餐盤掃碼'}</a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section class="light-band border-top" id="home-about">
      <div class="container">
        <div class="about-split">
          <div class="about-left">
            <span class="eyebrow dark">${t(lang, 'aboutKicker')}</span>
            <h2 class="section-heading dark">${t(lang, 'aboutTitle')}</h2>
            <p class="about-desc">
              ${isEn
                ? 'AI Campus Personal Carbon translates Taiwan official greenhouse gas methodology into everyday NKUST student life.'
                : '「AI 校園個人碳排放」以台灣官方公告碳排放係數為基礎，結合 AI 辨識技術，將高科大師生日常通勤、教室節電與環保餐盤使用轉化為可驗證的減碳數據。'}
            </p>
            <div class="formula-box">
              <strong>${isEn ? 'Standard Calculation Formula' : '碳排減量計算公式'}</strong>
              <code>減碳量 (kg CO₂e) = 活動數據 × (替代前係數 − 替代後係數)</code>
            </div>
            <div class="literature-grid">
              <div class="lit-item">
                <strong>0.467 <small>kg CO₂e/度</small></strong>
                <span>${isEn ? 'Bureau of Energy 2025 Grid Emission Factor' : '經濟部能源署 114 年度電力排碳係數'}</span>
              </div>
              <div class="lit-item">
                <strong>0.04 vs 0.104</strong>
                <span>${isEn ? 'Bus vs Car per passenger-km' : '交通部運研所與環境部：公車 0.04 對比小客車 0.104 kg/人公里'}</span>
              </div>
              <div class="lit-item">
                <strong>0.48 <small>kg CO₂e/盒</small></strong>
                <span>${isEn ? 'Disposable Paper Bento Box Footprint' : '環境部碳足跡資訊網：一次性紙餐盒平均碳足跡'}</span>
              </div>
              <div class="lit-item">
                <strong>0.05 <small>kg CO₂e/雙</small></strong>
                <span>${isEn ? 'Disposable Chopsticks Footprint' : '環境部低碳指引：一次性免洗筷單雙碳足跡'}</span>
              </div>
            </div>
          </div>

          <div class="about-right">
            <div class="about-photo-frame">
              <img src="images/about-campus.jpg" alt="${isEn ? 'Sustainable Campus' : '永續綠能校園'}">
            </div>
            <div class="calc-card" id="about-calc">
              <h3>${isEn ? 'Personal Weekly Carbon Calculator' : '個人每週減碳試算器'}</h3>
              <label class="calc-row">
                <span>${isEn ? 'Campus Shuttle Distance' : '校車通勤里程'}：<strong id="calc-bus-val">30</strong> km</span>
                <input type="range" id="calc-bus" min="0" max="120" value="30" step="5">
              </label>
              <label class="calc-row">
                <span>${isEn ? 'Classroom Power Saved' : '離室關燈冷氣省電'}：<strong id="calc-pwr-val">4</strong> hr</span>
                <input type="range" id="calc-pwr" min="0" max="20" value="4" step="1">
              </label>
              <label class="calc-row">
                <span>${isEn ? 'Reusable Plate Meals' : '環保餐盤用餐次數'}：<strong id="calc-plt-val">6</strong> ${isEn ? 'times' : '次'}</span>
                <input type="range" id="calc-plt" min="0" max="21" value="6" step="1">
              </label>
              <div class="calc-result">
                <div>
                  <span>${isEn ? 'Weekly Reduction' : '每週估算減碳'}</span>
                  <strong id="calc-week-out">9.47 kg CO₂e</strong>
                </div>
                <div>
                  <span>${isEn ? 'Semester (18 wks)' : '一學期累積'}</span>
                  <strong id="calc-term-out">170.5 kg CO₂e</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="split-portal-section">
      <a class="split-tile" href="#/shop">
        <img src="images/tile-shop.jpg" alt="${t(lang, 'splitShopTitle')}" loading="lazy">
        <div class="split-tile-overlay">
          <span class="eyebrow light">${t(lang, 'splitShopKicker')}</span>
          <h2>${t(lang, 'splitShopTitle')}</h2>
          <p>${t(lang, 'splitShopDesc')}</p>
          <span class="bracket-cta">${isEn ? 'ENTER SHOP' : '前往點數商城'}</span>
        </div>
      </a>
      <a class="split-tile" href="#/books">
        <img src="images/tile-books.jpg" alt="${t(lang, 'splitBooksTitle')}" loading="lazy">
        <div class="split-tile-overlay">
          <span class="eyebrow light">${t(lang, 'splitBooksKicker')}</span>
          <h2>${t(lang, 'splitBooksTitle')}</h2>
          <p>${t(lang, 'splitBooksDesc')}</p>
          <span class="bracket-cta">${isEn ? 'BROWSE LISTINGS' : '瀏覽二手書刊登'}</span>
        </div>
      </a>
    </section>

    <section class="light-band" id="home-support">
      <div class="container">
        <div class="section-header-center">
          <span class="eyebrow dark">${t(lang, 'supportKicker')}</span>
          <h2 class="section-heading dark">${t(lang, 'supportTitle')}</h2>
        </div>
        <div class="support-grid">
          <div class="faq-list">
            <details class="faq-item" open>
              <summary>${isEn ? 'How do I log in with my NKUST student account?' : '如何使用高科大學號登入與忘記密碼？'}</summary>
              <p>${isEn ? 'Register using your NKUST student ID, custom password, nickname, and security question. If you forget your password, request a 6-digit verification code.' : '點選右上角「登入」，使用高科大學號與自訂密碼即可註冊與登入；忘記密碼時可輸入學號取得 6 位數驗證碼或透過安全提問重設。'}</p>
            </details>
            <details class="faq-item">
              <summary>${isEn ? 'How do Classroom Power and Eco Plate verification work?' : '室內省電與餐盤使用如何驗證？'}</summary>
              <p>${isEn ? 'Classroom Power requires a 3-second live camera recording of switched-off lights and fans. Eco Plate scans the smart machine QR code and places the plate into the physical unit for AI detection.' : '室內省電須透過即時相機錄製 3 秒關燈關電扇畫面；餐盤使用則是掃描專屬 QR Code 並將餐盤投入實體機器，由 AI 判斷回傳結果。'}</p>
            </details>
            <details class="faq-item">
              <summary>${isEn ? 'How do Shop redemptions and Used Books work?' : '商城兌換與二手書刊登有什麼差別？'}</summary>
              <p>${isEn ? 'In Shop, redeem eco goods with points via cart and pick up at a convenience store. Used Books is a campus bulletin board for direct meetup.' : '商城使用減碳點數加入購物車結帳，並選擇超商取貨；二手書交易區為純資訊刊登佈告欄，買賣雙方私下聯繫面交。'}</p>
            </details>
          </div>
          <form class="support-form-card" id="support-form">
            <h3>${isEn ? 'Contact Support Team' : '線上客服諮詢表單'}</h3>
            <div class="field"><label for="sup-name">${isEn ? 'Name' : '姓名'}</label><input id="sup-name" name="name" required placeholder="${isEn ? 'Your name' : '請輸入姓名'}"></div>
            <div class="field"><label for="sup-email">${isEn ? 'Email' : '聯絡信箱'}</label><input id="sup-email" name="email" type="email" required placeholder="c111xxxxxx@nkust.edu.tw"></div>
            <div class="field"><label for="sup-cat">${isEn ? 'Topic' : '諮詢類型'}</label>
              <select id="sup-cat" name="category">
                <option value="帳號登入與點數問題">${isEn ? 'Account & Points' : '帳號登入與點數問題'}</option>
                <option value="校車與AI驗證問題">${isEn ? 'Bus / AI Verification' : '校車與 AI 驗證問題'}</option>
                <option value="商城超商取貨查詢">${isEn ? 'Shop Store Pickup' : '商城超商取貨查詢'}</option>
                <option value="其他建議">${isEn ? 'Other Feedback' : '其他建議'}</option>
              </select>
            </div>
            <div class="field"><label for="sup-msg">${isEn ? 'Message' : '問題說明'}</label><textarea id="sup-msg" name="message" rows="3" required placeholder="${isEn ? 'Describe your issue...' : '請描述您的問題或建議'}"></textarea></div>
            <button type="submit" class="btn btn--primary full">${isEn ? 'Submit Inquiry' : '送出表單'}</button>
          </form>
        </div>
      </div>
    </section>

    <footer class="site-footer">
      <div class="container">
        <div class="footer-top">
          <div class="footer-brand">
            <div class="brand-mark-dots"><span></span><span></span><span></span><span></span><span></span><span></span></div>
            <div>
              <strong>AI 校園個人碳排放</strong>
              <small>AI CAMPUS PERSONAL CARBON · NKUST</small>
            </div>
          </div>
          <div class="footer-pills">
            <a href="#/ai" class="footer-pill">${t(lang, 'navAi')}</a>
            <a href="#/community" class="footer-pill">${t(lang, 'navCommunity')}</a>
            <a href="#/shop" class="footer-pill">${t(lang, 'navShop')}</a>
          </div>
        </div>
        <div class="footer-mid">
          <div class="footer-contact">
            <h4>${isEn ? 'Service & Support Contact' : '客服聯絡資訊'}</h4>
            <p class="footer-hotline"><strong>三翔鼎力</strong> ｜ ${isEn ? 'Hotline' : '服務專線'}：<strong>0800-010-487</strong></p>
            <p>${isEn ? 'Service Hours: Mon–Fri 08:30 – 17:30' : '服務時間：週一至週五 08:30 – 17:30'}</p>
            <p>${isEn ? 'NKUST 24h Campus Line: 0800-550-995' : '高科大 24 小時校園專線：0800-550-995'}</p>
          </div>
          <div class="footer-campuses">
            <h4>${isEn ? 'NKUST 5 Campus Directory' : '國立高雄科技大學五大校區資訊'}</h4>
            <div class="campus-cols">
              ${campuses.map((c) => `
                <div class="campus-item">
                  <strong>${isEn ? c.nameEn : c.nameZh}</strong>
                  <span>${isEn ? c.addressEn : c.addressZh}</span>
                  <span>TEL: ${c.phone}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
        <div class="footer-bottom">
          <span>AI 校園個人碳排放 · 國立高雄科技大學 · 三翔鼎力 0800-010-487</span>
          <span>${isEn ? 'Emission factors based on Taiwan MOE & MOENV standards' : '排放係數依據經濟部能源署與環境部公開資訊'}</span>
        </div>
      </div>
    </footer>

    <div class="floating-rail">
      <button type="button" class="float-gotop" id="btn-gotop" aria-label="Back to top">▲<small>${t(lang, 'goTop')}</small></button>
    </div>
  `;
}

export function renderLoginPage(state) {
  const isEn = state.lang === 'en';
  const intended = state.intendedRoute && state.intendedRoute !== 'login' ? state.intendedRoute : '';
  return `
    <div class="subpage-wrap login-wrap">
      <div class="login-card">
        <div class="login-card-head">
          <span class="eyebrow dark">NKUST STUDENT ACCESS</span>
          <h1>${isEn ? 'Sign In with NKUST Student ID' : '高科大學號登入'}</h1>
          <p class="muted">${intended
            ? (isEn ? 'Sign in to continue to your requested page.' : '請先登入高科大學號，登入後將自動跳轉回目標頁面。')
            : (isEn ? 'Sign in with your NKUST student ID and password.' : '請使用高科大學號與密碼登入平台。')}</p>
        </div>

        <div class="auth-tabs" role="tablist">
          <button type="button" class="auth-tab active" data-auth-tab="login">${isEn ? 'Sign In' : '學號登入'}</button>
          <button type="button" class="auth-tab" data-auth-tab="register">${isEn ? 'Register' : '註冊帳號'}</button>
          <button type="button" class="auth-tab" data-auth-tab="forgot">${isEn ? 'Forgot Password' : '忘記密碼'}</button>
        </div>

        <form id="form-login" class="auth-form">
          <div class="field">
            <label for="login-acct">${isEn ? 'NKUST Student ID' : '高科大學號'}</label>
            <div class="nkust-input-group">
              <input id="login-acct" name="account" required placeholder="C113156101" autocomplete="username">
              <span class="nkust-suffix">@nkust.edu.tw</span>
            </div>
          </div>
          <div class="field">
            <label for="login-pw">${isEn ? 'Password' : '密碼'}</label>
            <input id="login-pw" name="password" type="password" required placeholder="${isEn ? 'Enter password' : '請輸入密碼'}" autocomplete="current-password">
          </div>
          <p class="form-error" id="login-err"></p>
          <button type="submit" class="btn btn--primary full">${isEn ? 'Sign In' : '登入'}</button>
        </form>

        <form id="form-register" class="auth-form" hidden>
          <div class="field">
            <label for="reg-acct">${isEn ? 'NKUST Student ID' : '高科大學號'}</label>
            <div class="nkust-input-group">
              <input id="reg-acct" name="account" required placeholder="C113123456">
              <span class="nkust-suffix">@nkust.edu.tw</span>
            </div>
          </div>
          <div class="field">
            <label for="reg-nick">${isEn ? 'Nickname' : '暱稱'}</label>
            <input id="reg-nick" name="nickname" required maxlength="16" placeholder="${isEn ? '2-16 chars, no symbols' : '請輸入暱稱'}">
          </div>
          <div class="field">
            <label for="reg-pw">${isEn ? 'Password' : '密碼'}</label>
            <input id="reg-pw" name="password" type="password" required minlength="6" placeholder="${isEn ? 'Min 6 chars' : '至少 6 個字元'}">
          </div>
          <div class="two-col-fields">
            <div class="field">
              <label for="reg-campus">${isEn ? 'Campus' : '校區'}</label>
              <select id="reg-campus" name="campus">
                <option value="">${isEn ? 'Optional' : '選填'}</option>
                ${(state.bootstrap?.campuses || []).map((c) => `<option value="${c.nameZh}">${isEn ? c.nameEn : c.nameZh}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="reg-dept">${isEn ? 'Department' : '系所'}</label>
              <select id="reg-dept" name="department">
                <option value="">${isEn ? 'Optional' : '選填'}</option>
                ${(state.bootstrap?.departments || []).map((d) => `<option value="${d}">${d}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="field">
            <label>${isEn ? 'Avatar' : '選擇頭像'}</label>
            <div class="avatar-picker" id="reg-avatars">
              ${(state.bootstrap?.avatars || []).map((a, i) => `
                <label class="avatar-opt ${i === 0 ? 'selected' : ''}">
                  <input type="radio" name="avatar" value="${a.id}" ${i === 0 ? 'checked' : ''}>
                  ${renderAvatarSvg(a.id, 42)}
                  <small>${isEn ? a.nameEn : a.nameZh}</small>
                </label>
              `).join('')}
            </div>
          </div>
          <div class="field">
            <label for="reg-sq">${isEn ? 'Security Question' : '安全問題'}</label>
            <select id="reg-sq" name="securityQuestion">
              <option value="您最常前往的高科大校區是？">${isEn ? 'Your most visited NKUST campus?' : '您最常前往的高科大校區是？'}</option>
              <option value="您最喜歡的環保食物或飲料是？">${isEn ? 'Your favorite eco-friendly drink/food?' : '您最喜歡的環保食物或飲料是？'}</option>
              <option value="您出生城市的名稱是？">${isEn ? 'Your birth city?' : '您出生城市的名稱是？'}</option>
            </select>
          </div>
          <div class="field">
            <label for="reg-sa">${isEn ? 'Security Answer' : '安全問題答案'}</label>
            <input id="reg-sa" name="securityAnswer" required placeholder="${isEn ? 'Answer for password recovery' : '忘記密碼時驗證使用'}">
          </div>
          <p class="form-error" id="reg-err"></p>
          <button type="submit" class="btn btn--primary full">${isEn ? 'Register & Sign In' : '註冊並登入'}</button>
        </form>

        <div id="form-forgot-wrap" class="auth-form" hidden>
          <form id="form-forgot-req">
            <div class="field">
              <label for="fp-acct">${isEn ? 'NKUST Student ID' : '高科大學號'}</label>
              <div class="nkust-input-group">
                <input id="fp-acct" name="account" required placeholder="C113156101">
                <span class="nkust-suffix">@nkust.edu.tw</span>
              </div>
            </div>
            <p class="form-error" id="fp-req-err"></p>
            <button type="submit" class="btn btn--outline-green full" id="fp-send-btn">${isEn ? 'Get Verification Code' : '取得驗證碼'}</button>
          </form>
          <form id="form-forgot-reset" hidden>
            <div class="notice info" id="fp-question-box"></div>
            <div class="field">
              <label for="fp-code">${isEn ? '6-Digit Verification Code' : '6 位數驗證碼'}</label>
              <input id="fp-code" name="resetCode" maxlength="6" placeholder="${isEn ? '6-digit code' : '請輸入 6 位數驗證碼'}">
            </div>
            <div class="field">
              <label for="fp-answer">${isEn ? 'Or Security Answer' : '或輸入安全問題答案'}</label>
              <input id="fp-answer" name="securityAnswer" placeholder="${isEn ? 'Security answer' : '安全問題答案'}">
            </div>
            <div class="field">
              <label for="fp-newpw">${isEn ? 'New Password' : '新密碼'}</label>
              <input id="fp-newpw" name="newPassword" type="password" required minlength="6" placeholder="${isEn ? 'Min 6 chars' : '至少 6 個字元'}">
            </div>
            <div class="field">
              <label for="fp-confirmpw">${isEn ? 'Confirm New Password' : '確認新密碼'}</label>
              <input id="fp-confirmpw" name="confirmPassword" type="password" required minlength="6" placeholder="${isEn ? 'Re-enter new password' : '再次輸入新密碼'}">
            </div>
            <p class="form-error" id="fp-reset-err"></p>
            <button type="submit" class="btn btn--primary full">${isEn ? 'Reset Password' : '確認重設密碼'}</button>
          </form>
        </div>
      </div>
    </div>
  `;
}
