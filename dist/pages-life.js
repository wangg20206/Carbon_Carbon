import { renderAvatarSvg } from './avatars.js';

function esc(val) {
  return String(val ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

export function renderCommunityPage(state) {
  const isEn = state.lang === 'en';
  const data = state.communityData || { posts: [], friends: [], leaderboards: { departments: [], campuses: [], friends: [] } };
  const activeTag = state.communityTag || 'all';
  const activeBoard = state.communityBoard || 'friends';
  const tags = ['all', '校車通勤', '省電達人', '自備餐具', '日常減碳'];

  const posts = activeTag === 'all' ? data.posts : data.posts.filter((p) => p.tag === activeTag);
  const boardList = data.leaderboards[activeBoard] || [];

  return `
    <div class="subpage-wrap">
      <div class="subpage-head">
        <div>
          <span class="eyebrow dark">GREEN COMMUNITY & LEADERBOARDS</span>
          <h1>${isEn ? 'Campus Eco Community' : '高科減碳社群與排行榜'}</h1>
          <p class="muted">${isEn ? 'Add friends by student ID, share green moments, and track campus rankings.' : '使用學號加好友、發布減碳動態、按讚留言並檢視減碳排行榜。'}</p>
        </div>
      </div>

      <div class="community-layout">
        <div class="community-main">
          <form class="panel post-composer" id="post-form">
            <h3>${isEn ? 'Share a Green Moment' : '發布減碳動態'}</h3>
            <div class="btn-row wrap mt-12">
              <select name="tag" class="select-compact" aria-label="標籤">
                <option value="日常減碳">#日常減碳</option>
                <option value="校車通勤">#校車通勤</option>
                <option value="省電達人">#省電達人</option>
                <option value="自備餐具">#自備餐具</option>
              </select>
              <label class="btn btn--secondary btn-sm">
                ${isEn ? 'Attach Photo' : '附上圖片'}
                <input type="file" id="post-img-input" accept="image/*" hidden>
              </label>
              <span id="post-img-name" class="small muted"></span>
            </div>
            <textarea name="content" rows="3" required placeholder="${isEn ? 'What green action did you complete today?' : '分享今天的校園減碳心得'}" class="mt-12"></textarea>
            <div class="right-actions mt-12">
              <button type="submit" class="btn btn--primary">${isEn ? 'Publish Post' : '發布動態'}</button>
            </div>
          </form>

          <div class="tag-filter-bar">
            ${tags.map((tg) => `
              <button type="button" class="tag-chip ${activeTag === tg ? 'active' : ''}" data-filter-tag="${tg}">
                ${tg === 'all' ? (isEn ? 'All Tags' : '全部動態') : `#${tg}`}
              </button>
            `).join('')}
          </div>

          <div class="posts-list">
            ${posts.length ? posts.map((p) => `
              <article class="panel post-card">
                <div class="post-head">
                  <div class="post-author">
                    ${renderAvatarSvg(p.authorAvatar, 40)}
                    <div>
                      <strong>${esc(p.authorNickname)}</strong>
                      <span class="small muted">${esc(p.authorCampus || '高科大')} · #${esc(p.tag)} · ${new Date(p.createdAt).toLocaleDateString('zh-TW')}</span>
                    </div>
                  </div>
                  ${p.isMine ? `<button type="button" class="btn-danger-ghost" data-del-post="${p.id}">${isEn ? 'Delete' : '刪除'}</button>` : ''}
                </div>
                <p class="post-content">${esc(p.content)}</p>
                ${p.imageDataUrl ? `<img class="post-image" src="${p.imageDataUrl}" alt="Post image">` : ''}
                <div class="post-actions">
                  <button type="button" class="like-btn ${p.likedByMe ? 'liked' : ''}" data-like-post="${p.id}">
                    ♥ ${p.likesCount} ${isEn ? 'Likes' : '讚'}
                  </button>
                  <span class="small muted">${p.comments.length} ${isEn ? 'Comments' : '則留言'}</span>
                </div>
                <div class="comments-box">
                  ${p.comments.map((c) => `
                    <div class="comment-row">
                      ${renderAvatarSvg(c.authorAvatar, 26)}
                      <div class="comment-body">
                        <strong>${esc(c.authorNickname)}</strong>
                        <span>${esc(c.content)}</span>
                      </div>
                      ${c.isMine ? `<button type="button" class="btn-danger-link" data-del-cmt="${c.id}">${isEn ? 'Delete' : '刪除'}</button>` : ''}
                    </div>
                  `).join('')}
                  <form class="comment-form" data-cmt-form="${p.id}">
                    <input name="comment" required placeholder="${isEn ? 'Write a comment...' : '寫下留言'}" maxlength="300">
                    <button type="submit" class="btn btn--secondary btn-sm">${isEn ? 'Send' : '留言'}</button>
                  </form>
                </div>
              </article>
            `).join('') : `<div class="panel empty-box"><p>${isEn ? 'No posts yet.' : '目前此分類尚無動態。'}</p></div>`}
          </div>
        </div>

        <aside class="community-side">
          <section class="panel">
            <h3>${isEn ? 'Friends' : '好友名單'}</h3>
            <form id="add-friend-form" class="inline-form mt-12">
              <input id="friend-id-input" required placeholder="${isEn ? 'Student ID' : '輸入對方學號'}">
              <button type="submit" class="btn btn--primary btn-sm">${isEn ? 'Add' : '加好友'}</button>
            </form>
            <ul class="friend-list mt-12">
              ${data.friends.length ? data.friends.map((f) => `
                <li class="friend-row">
                  <div class="friend-left">
                    ${renderAvatarSvg(f.avatar, 34)}
                    <div>
                      <strong>${esc(f.nickname)}</strong>
                      <span class="small muted">${esc(f.campus || '高科大')} · ${f.totalCarbon.toFixed(2)} kg</span>
                    </div>
                  </div>
                  <button type="button" class="btn-danger-link" data-del-friend="${f.id}">${isEn ? 'Remove' : '移除'}</button>
                </li>
              `).join('') : `<li class="small muted">${isEn ? 'No friends added yet.' : '尚無好友。'}</li>`}
            </ul>
          </section>

          <section class="panel mt-20">
            <h3>${isEn ? 'Leaderboards' : '減碳排行榜'}</h3>
            <div class="board-tabs mt-12">
              <button type="button" class="tag-chip ${activeBoard === 'friends' ? 'active' : ''}" data-board="friends">${isEn ? 'Friends' : '好友排行'}</button>
              <button type="button" class="tag-chip ${activeBoard === 'departments' ? 'active' : ''}" data-board="departments">${isEn ? 'Departments' : '各系所'}</button>
              <button type="button" class="tag-chip ${activeBoard === 'campuses' ? 'active' : ''}" data-board="campuses">${isEn ? 'Campuses' : '各校區'}</button>
            </div>
            <ol class="leaderboard-list mt-12">
              ${boardList.map((row, idx) => `
                <li class="lb-row ${row.isMe ? 'me' : ''}">
                  <span class="lb-rank">${idx + 1}</span>
                  <span class="lb-name">${esc(row.nickname || row.name)}${row.isMe ? (isEn ? ' (You)' : ' (我)') : ''}</span>
                  <strong class="lb-val">${Number(row.carbon || 0).toFixed(2)} kg</strong>
                </li>
              `).join('')}
            </ol>
          </section>
        </aside>
      </div>
    </div>
  `;
}

export function renderShopPage(state) {
  const isEn = state.lang === 'en';
  const shop = state.shopData || { points: state.user?.points || 0, items: [], stores: [], orders: [] };
  const cart = state.cart || [];
  const tab = state.shopTab || 'catalog';
  const cartCount = cart.reduce((s, x) => s + x.qty, 0);
  const cartTotalPts = cart.reduce((s, x) => {
    const item = shop.items.find((i) => i.id === x.itemId);
    return s + (item ? item.pointsCost * x.qty : 0);
  }, 0);

  return `
    <div class="subpage-wrap">
      <div class="subpage-head">
        <div>
          <span class="eyebrow dark">GREEN REWARDS SHOP</span>
          <h1>${isEn ? 'Points Mall & Store Pickup' : '減碳點數商城'}</h1>
          <p class="muted">${isEn ? 'Select items, add to cart, and pick up at a nearby convenience store.' : '點擊商品查看庫存與兌換說明，加入購物車後選擇超商取貨結帳。'}</p>
        </div>
        <div class="shop-header-stats">
          <div class="points-pill">${isEn ? 'My Points' : '目前點數'}：<strong>${shop.points}</strong></div>
          <button type="button" class="btn ${tab === 'cart' ? 'btn--primary' : 'btn--outline-green'}" data-shop-tab="cart">
            ${isEn ? 'Cart' : '購物車'} (${cartCount})
          </button>
          <button type="button" class="btn ${tab === 'orders' ? 'btn--primary' : 'btn--secondary'}" data-shop-tab="orders">
            ${isEn ? 'Order History' : '消費紀錄'} (${shop.orders.length})
          </button>
          ${tab !== 'catalog' ? `<button type="button" class="btn btn--secondary" data-shop-tab="catalog">${isEn ? 'Back to Shop' : '回商品列表'}</button>` : ''}
        </div>
      </div>

      ${tab === 'catalog' ? `
        <div class="shop-grid">
          ${shop.items.map((item) => `
            <article class="panel shop-card" data-open-item="${item.id}">
              <div class="shop-thumb" style="background:${item.color}18;color:${item.color}">
                <span class="shop-cat">${isEn ? item.categoryEn : item.categoryZh}</span>
                <strong>${item.pointsCost} <small>${isEn ? 'pts' : '點'}</small></strong>
              </div>
              <h3>${isEn ? item.nameEn : item.nameZh}</h3>
              <p class="small muted">${isEn ? item.descriptionEn : item.descriptionZh}</p>
              <div class="shop-card-foot">
                <span class="small">${isEn ? 'Stock:' : '剩餘數量：'} <strong>${item.stock}</strong></span>
                <button type="button" class="btn btn--outline-green btn-sm">${isEn ? 'Details' : '查看詳情'}</button>
              </div>
            </article>
          `).join('')}
        </div>
      ` : ''}

      ${tab === 'cart' ? `
        <div class="panel">
          <h2>${isEn ? 'Shopping Cart & Store Pickup' : '購物車結帳與超商取貨'}</h2>
          ${cart.length ? `
            <div class="cart-list mt-12">
              ${cart.map((c) => {
                const item = shop.items.find((i) => i.id === c.itemId);
                if (!item) return '';
                return `
                  <div class="cart-row">
                    <div>
                      <strong>${isEn ? item.nameEn : item.nameZh}</strong>
                      <span class="small muted">${item.pointsCost} ${isEn ? 'pts each' : '點／件'} · ${isEn ? 'Stock' : '庫存'} ${item.stock}</span>
                    </div>
                    <div class="btn-row">
                      <button type="button" class="btn btn--secondary btn-sm" data-cart-qty="${item.id}:-1">-</button>
                      <strong>${c.qty}</strong>
                      <button type="button" class="btn btn--secondary btn-sm" data-cart-qty="${item.id}:1">+</button>
                      <strong class="ml-8">${item.pointsCost * c.qty} ${isEn ? 'pts' : '點'}</strong>
                      <button type="button" class="btn-danger-link" data-cart-del="${item.id}">${isEn ? 'Remove' : '移除'}</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
            <form id="shop-checkout-form" class="stack-form mt-20">
              <div class="field">
                <label for="checkout-store">${isEn ? 'Select Convenience Store' : '選擇取貨超商門市'}</label>
                <select id="checkout-store" name="storeBranch" required>
                  <option value="">${isEn ? 'Choose store' : '請選擇取貨超商'}</option>
                  ${shop.stores.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join('')}
                </select>
              </div>
              <div class="checkout-summary">
                <span>${isEn ? 'Total Points:' : '總計扣除點數：'} <strong>${cartTotalPts} ${isEn ? 'pts' : '點'}</strong> · ${isEn ? 'Available:' : '可用：'} ${shop.points}</span>
                <button type="submit" class="btn btn--primary">${isEn ? 'Confirm Redemption' : '確認結帳兌換'}</button>
              </div>
            </form>
          ` : `<div class="empty-box"><p>${isEn ? 'Your cart is empty.' : '購物車目前是空的。'}</p></div>`}
        </div>
      ` : ''}

      ${tab === 'orders' ? `
        <div class="panel">
          <h2>${isEn ? 'Order History' : '消費與取貨紀錄'}</h2>
          ${shop.orders.length ? `
            <div class="orders-list mt-12">
              ${shop.orders.map((o) => `
                <article class="order-card">
                  <div class="order-top">
                    <strong>${o.id}</strong>
                    <span class="task-badge">${esc(o.status)} · ${isEn ? 'Code:' : '取貨碼：'} <code>${o.pickupCode}</code></span>
                  </div>
                  <p class="small">${o.items.map((x) => `${isEn ? x.nameEn : x.nameZh} × ${x.qty}`).join('、')}</p>
                  <div class="order-foot small muted">
                    <span>${isEn ? 'Store:' : '超商：'} ${esc(o.storeBranch)}</span>
                    <span>-${o.totalPoints} ${isEn ? 'pts' : '點'} · ${new Date(o.createdAt).toLocaleString('zh-TW')}</span>
                  </div>
                </article>
              `).join('')}
            </div>
          ` : `<div class="empty-box"><p>${isEn ? 'No orders yet.' : '尚無消費紀錄。'}</p></div>`}
        </div>
      ` : ''}
    </div>
  `;
}

export function renderBooksPage(state) {
  const isEn = state.lang === 'en';
  const books = state.booksData || [];
  const f = state.bookFilter || { q: '', campus: 'all', condition: 'all', dept: 'all' };
  const campuses = state.bootstrap?.campuses || [];
  const depts = state.bootstrap?.departments || [];

  const filtered = books.filter((b) => {
    if (f.campus !== 'all' && b.campus !== f.campus) return false;
    if (f.condition !== 'all' && !b.condition.includes(f.condition)) return false;
    if (f.dept !== 'all' && b.department !== f.dept) return false;
    if (f.q) {
      const q = f.q.toLowerCase();
      if (!`${b.title} ${b.course} ${b.department} ${b.description}`.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  return `
    <div class="subpage-wrap">
      <div class="subpage-head">
        <div>
          <span class="eyebrow dark">SECONDHAND TEXTBOOK BULLETIN</span>
          <h1>${isEn ? 'NKUST Secondhand Books Board' : '高科二手書刊登板'}</h1>
          <p class="muted">${isEn ? 'Post and filter used textbooks by campus and department, then contact the seller directly.' : '刊登與篩選二手教科書資訊，請依賣家聯絡方式私下約定校區面交。'}</p>
        </div>
        <button type="button" class="btn btn--primary" id="btn-open-post-book">${isEn ? 'Post a Used Book' : '我要刊登二手書'}</button>
      </div>

      <div class="panel filter-bar">
        <input id="book-search" placeholder="${isEn ? 'Search title or course' : '搜尋書名或課程'}" value="${esc(f.q)}">
        <select id="book-filter-campus">
          <option value="all">${isEn ? 'All Campuses' : '全部校區'}</option>
          ${campuses.map((c) => `<option value="${c.nameZh}" ${f.campus === c.nameZh ? 'selected' : ''}>${isEn ? c.nameEn : c.nameZh}</option>`).join('')}
        </select>
        <select id="book-filter-dept">
          <option value="all">${isEn ? 'All Departments' : '全部科系'}</option>
          ${depts.map((d) => `<option value="${d}" ${f.dept === d ? 'selected' : ''}>${d}</option>`).join('')}
        </select>
        <select id="book-filter-cond">
          <option value="all">${isEn ? 'Any Condition' : '全部書況'}</option>
          <option value="全新" ${f.condition === '全新' ? 'selected' : ''}>全新</option>
          <option value="九成新" ${f.condition === '九成新' ? 'selected' : ''}>九成新</option>
          <option value="良好" ${f.condition === '良好' ? 'selected' : ''}>良好</option>
          <option value="筆記" ${f.condition === '筆記' ? 'selected' : ''}>有筆記</option>
        </select>
      </div>

      <div class="books-grid mt-20">
        ${filtered.length ? filtered.map((b) => `
          <article class="panel book-card ${b.status === 'sold' ? 'sold' : ''}">
            ${b.imageDataUrl ? `<img class="book-cover" src="${b.imageDataUrl}" alt="${esc(b.title)}">` : ''}
            <div class="book-top">
              <span class="news-tag">${esc(b.campus)}</span>
              <span class="book-price">NT$ ${b.priceNtd}</span>
            </div>
            <h3>${esc(b.title)}</h3>
            <p class="small muted">${esc(b.department)}${b.course ? ` · ${esc(b.course)}` : ''} · ${esc(b.condition)}</p>
            <p class="book-desc">${esc(b.description || '')}</p>
            <div class="book-contact">
              <div class="book-seller">
                ${renderAvatarSvg(b.sellerAvatar, 26)}
                <span>${esc(b.sellerNickname)}</span>
              </div>
              <div class="contact-pill"><strong>${esc(b.contactMethod)}：</strong><code>${esc(b.contactValue)}</code></div>
            </div>
            ${b.isMine ? `
              <div class="btn-row mt-12">
                <button type="button" class="btn btn--secondary btn-sm" data-toggle-book="${b.id}:${b.status === 'sold' ? 'available' : 'sold'}">
                  ${b.status === 'sold' ? (isEn ? 'Mark Available' : '重新上架') : (isEn ? 'Mark Sold' : '標記已售出')}
                </button>
                <button type="button" class="btn-danger-ghost" data-del-book="${b.id}">${isEn ? 'Delete' : '刪除'}</button>
              </div>
            ` : (b.status === 'sold' ? `<div class="sold-ribbon">${isEn ? 'SOLD' : '已售出'}</div>` : '')}
          </article>
        `).join('') : `<div class="panel empty-box"><p>${isEn ? 'No textbooks found.' : '找不到符合條件的二手書。'}</p></div>`}
      </div>
    </div>
  `;
}

export function renderProfilePage(state) {
  const isEn = state.lang === 'en';
  const u = state.user;
  const campuses = state.bootstrap?.campuses || [];
  const depts = state.bootstrap?.departments || [];
  const avatars = state.bootstrap?.avatars || [];

  return `
    <div class="subpage-wrap">
      <div class="subpage-head">
        <div>
          <span class="eyebrow dark">PERSONAL PROFILE & ACCOUNT</span>
          <h1>${isEn ? 'My Eco Profile' : '個人資料與帳號管理'}</h1>
        </div>
        <button type="button" class="btn btn--secondary" id="btn-profile-logout">${isEn ? 'Sign Out' : '登出帳號'}</button>
      </div>

      <div class="profile-summary-strip">
        <div class="profile-hero-id">
          ${renderAvatarSvg(u.avatar, 64)}
          <div>
            <h2>${esc(u.nickname)}</h2>
            <p class="small muted">${esc(u.email)} · ${esc(u.studentId)}</p>
          </div>
        </div>
        <div class="profile-kpis">
          <div><span>${isEn ? 'Remaining Points' : '目前剩餘點數'}</span><strong>${u.points}</strong></div>
          <div><span>${isEn ? 'Total Carbon Reduced' : '總累積減碳量'}</span><strong>${Number(u.totalCarbon || 0).toFixed(2)} kg CO₂e</strong></div>
          <div><span>${isEn ? 'Eco-Pet Level' : '養成樹苗等級'}</span><strong>Lv.${u.pet?.level || 1}</strong></div>
        </div>
      </div>

      <div class="two-col-layout mt-20">
        <form class="panel stack-form" id="profile-edit-form">
          <h2>${isEn ? 'Edit Basic Info' : '編輯基本資料'}</h2>
          <div class="field">
            <label>${isEn ? 'Avatar' : '頭像選擇'}</label>
            <div class="avatar-picker">
              ${avatars.map((a) => `
                <label class="avatar-opt ${u.avatar === a.id ? 'selected' : ''}">
                  <input type="radio" name="avatar" value="${a.id}" ${u.avatar === a.id ? 'checked' : ''}>
                  ${renderAvatarSvg(a.id, 42)}
                  <small>${isEn ? a.nameEn : a.nameZh}</small>
                </label>
              `).join('')}
            </div>
          </div>
          <div class="field">
            <label for="prof-nick">${isEn ? 'Nickname' : '暱稱'}</label>
            <input id="prof-nick" name="nickname" required maxlength="16" value="${esc(u.nickname)}">
          </div>
          <div class="two-col-fields">
            <div class="field">
              <label for="prof-campus">${isEn ? 'Campus' : '校區'}</label>
              <select id="prof-campus" name="campus">
                <option value="">${isEn ? 'Optional' : '未填寫'}</option>
                ${campuses.map((c) => `<option value="${c.nameZh}" ${u.campus === c.nameZh ? 'selected' : ''}>${isEn ? c.nameEn : c.nameZh}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="prof-dept">${isEn ? 'Department' : '系所'}</label>
              <select id="prof-dept" name="department">
                <option value="">${isEn ? 'Optional' : '未填寫'}</option>
                ${depts.map((d) => `<option value="${d}" ${u.department === d ? 'selected' : ''}>${d}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="field">
            <label for="prof-pet">${isEn ? 'Eco-Pet Name' : '養成樹苗名稱'}</label>
            <input id="prof-pet" name="petName" maxlength="12" value="${esc(u.pet?.petName || '小綠芽')}">
          </div>
          <button type="submit" class="btn btn--primary">${isEn ? 'Save Profile' : '儲存個人資料'}</button>
        </form>

        <div class="stack-col">
          <form class="panel stack-form" id="profile-pw-form">
            <h2>${isEn ? 'Change Password' : '修改密碼'}</h2>
            <div class="field"><label for="pw-old">${isEn ? 'Current Password' : '目前密碼'}</label><input id="pw-old" name="oldPassword" type="password" required></div>
            <div class="field"><label for="pw-new">${isEn ? 'New Password' : '新密碼'}</label><input id="pw-new" name="newPassword" type="password" required minlength="6"></div>
            <button type="submit" class="btn btn--outline-green">${isEn ? 'Update Password' : '更新密碼'}</button>
          </form>

          <section class="panel danger-zone">
            <h2>${isEn ? 'Delete Account' : '刪除帳號'}</h2>
            <p class="small muted">${isEn ? 'Permanently removes your account and all carbon records.' : '永久刪除帳號及所有個人資料與歷史紀錄，無法復原。'}</p>
            <button type="button" class="btn btn--danger mt-12" id="btn-delete-account">${isEn ? 'Delete My Account' : '刪除我的帳號'}</button>
          </section>
        </div>
      </div>
    </div>
  `;
}

export function renderAiPage(state) {
  const isEn = state.lang === 'en';
  const messages = state.aiHistory || [];
  const quickPrompts = isEn
    ? ['How do I dispose of a used paper bento box?', 'What is ESG and Taiwan grid emission factor?', 'Solve x^2-5x+6=0', 'How does this site work?']
    : ['便當盒要丟掉前該怎麼處理？', '什麼是 ESG 與台灣電力排碳係數？', '幫我解方程式 x^2-5x+6=0', '網站主要功能有哪些？'];

  return `
    <div class="subpage-wrap ai-wrap">
      <div class="subpage-head">
        <div>
          <span class="eyebrow dark">AI CARBON & SORTING ASSISTANT</span>
          <h1>${isEn ? 'Campus AI Assistant' : 'AI 校園減碳小助手'}</h1>
          <p class="muted">${isEn ? 'Ask site questions, ESG knowledge, math equations, or upload waste photos for sorting steps.' : '支援網站操作問答、ESG 知識、方程式求解與上傳照片判斷垃圾處理步驟。'}</p>
        </div>
        <button type="button" class="btn btn--secondary" id="btn-ai-clear">${isEn ? 'Clear History' : '清空對話'}</button>
      </div>

      <div class="quick-prompts">
        ${quickPrompts.map((q) => `<button type="button" class="tag-chip" data-ai-quick="${esc(q)}">${esc(q)}</button>`).join('')}
      </div>

      <div class="panel ai-chat-box">
        <div class="ai-messages" id="ai-messages">
          ${messages.length ? messages.map((m) => `
            <div class="ai-msg ${m.role}">
              <div class="ai-bubble">
                ${m.imagePreview ? `<img class="ai-msg-img" src="${m.imagePreview}" alt="Uploaded item">` : ''}
                <div class="ai-text">${esc(m.content).replace(/\n/g, '<br>')}</div>
                ${m.analysisSteps?.length ? `
                  <div class="ai-steps">
                    ${m.analysisSteps.map((s, i) => `<span>${i + 1}. ${esc(s)}</span>`).join('')}
                  </div>
                ` : ''}
              </div>
            </div>
          `).join('') : `
            <div class="ai-welcome">
              <strong>${isEn ? 'Hello! How can I help you today?' : '您好，請問有什麼需要協助的嗎？'}</strong>
            </div>
          `}
        </div>

        <form id="ai-chat-form" class="ai-input-bar">
          <label class="btn btn--secondary btn-sm" title="${isEn ? 'Upload photo' : '上傳照片'}">
            ${isEn ? 'Photo' : '傳照片'}
            <input type="file" id="ai-img-input" accept="image/*" hidden>
          </label>
          <span id="ai-img-badge" class="small muted"></span>
          <input id="ai-text-input" placeholder="${isEn ? 'Ask a question...' : '輸入問題或上傳物品照片'}" autocomplete="off">
          <button type="submit" class="btn btn--primary" id="ai-send-btn">${isEn ? 'Send' : '送出'}</button>
        </form>
      </div>
    </div>
  `;
}
