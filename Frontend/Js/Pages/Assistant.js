import { sendAiChat } from '../../Service/AiService.js';
import { getStoredUser } from '../../Config/Url.js';

(function () {
  'use strict';

  if (window.lucide) window.lucide.createIcons();

  const $ = (s, r = document) => r.querySelector(s);

  const thread = $('#thread');
  const chatForm = $('#chatForm');
  const chatInput = $('#chatInput');
  const savedList = $('#savedList');
  const newChatBtn = $('#newChat');
  const toastEl = $('#toast');

  const AI_ICON = '<i class="ico" data-lucide="sparkles" style="width:16px;height:16px"></i>';

  function getHistoryStorageKey() {
    const user = getStoredUser();
    return `ctt_ai_chat_history_${user?.id || 'guest'}`;
  }

  function loadSessions() {
    try {
      const raw = localStorage.getItem(getHistoryStorageKey());
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveSessions(list) {
    try {
      localStorage.setItem(getHistoryStorageKey(), JSON.stringify(list));
    } catch {
      // Ignore storage quota errors
    }
  }

  let sessions = loadSessions();
  let activeSessionId = null;
  let isSending = false;

  let toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c]));
  }

  function formatMoney(n) {
    return `${(Number(n) || 0).toLocaleString('vi-VN')}₫`;
  }

  function renderProductArticlesHtml(products) {
    if (!Array.isArray(products) || products.length === 0) return '';

    const cards = products
      .map((p) => {
        const detailUrl = p.detailUrl || `/Frontend/Pages/productdetail.html?id=${encodeURIComponent(p.slug || p.id)}`;
        const priceHtml =
          p.minPrice && p.maxPrice && p.maxPrice > p.minPrice
            ? `<span class="ai-product-article__price">Từ ${formatMoney(p.minPrice)}</span>`
            : `<span class="ai-product-article__price">${formatMoney(p.price || p.minPrice)}</span>` +
              (p.oldPrice ? `<span class="ai-product-article__old-price">${formatMoney(p.oldPrice)}</span>` : '');

        const stockClass = p.inStock === false ? ' out' : '';
        const stockText = p.inStock === false ? 'Tạm hết hàng' : 'Còn hàng';
        const badgeText = `${p.brand || ''} · ${p.categoryLabel || (p.category === 'phone' ? 'Điện thoại' : 'Laptop')}`.replace(/^ · /, '');

        return `
          <article class="ai-product-article">
            <a class="ai-product-article__media" href="${escapeHtml(detailUrl)}">
              <img src="${escapeHtml(p.img || '')}" alt="${escapeHtml(p.name)}" loading="lazy" />
            </a>
            <div class="ai-product-article__meta">
              <span class="ai-product-article__badge">${escapeHtml(badgeText)}</span>
              <span class="ai-product-article__stock${stockClass}">${stockText}</span>
            </div>
            <h3 class="ai-product-article__title">${escapeHtml(p.name)}</h3>
            ${p.sub || p.spec ? `<div class="ai-product-article__sub">${escapeHtml(p.sub || p.spec)}</div>` : ''}
            <div class="ai-product-article__price-row">${priceHtml}</div>
            <a class="ai-product-article__link" href="${escapeHtml(detailUrl)}">
              <span>Xem chi tiết</span>
              <i class="ico" data-lucide="arrow-right" style="width:14px;height:14px"></i>
            </a>
          </article>
        `;
      })
      .join('');

    return `<div class="ai-product-articles">${cards}</div>`;
  }

  function appendUserMsg(text, scroll = true) {
    const el = document.createElement('div');
    el.className = 'msg msg-user';
    el.innerHTML = `<div class="bubble"><div class="label">BẠN</div><p>${escapeHtml(text)}</p></div>`;
    thread.appendChild(el);
    if (scroll) el.scrollIntoView({ behavior: 'smooth', block: 'end' });
    return el;
  }

  function appendAiMsg(text, products = [], scroll = true) {
    const el = document.createElement('div');
    el.className = 'msg msg-ai';
    el.innerHTML =
      `<div class="avatar">${AI_ICON}</div>` +
      `<div class="bubble">` +
      `<div class="label grey">CTT AI</div>` +
      `<p>${escapeHtml(text).replace(/\n/g, '<br>')}</p>` +
      `${renderProductArticlesHtml(products)}` +
      `</div>`;
    thread.appendChild(el);
    if (window.lucide) window.lucide.createIcons();
    if (scroll) el.scrollIntoView({ behavior: 'smooth', block: 'end' });
    return el;
  }

  function appendTypingMsg() {
    const el = document.createElement('div');
    el.className = 'msg msg-ai';
    el.innerHTML =
      `<div class="avatar">${AI_ICON}</div>` +
      `<div class="bubble"><div class="label grey">CTT AI</div>` +
      `<p><span class="typing"><i></i><i></i><i></i></span></p></div>`;
    thread.appendChild(el);
    if (window.lucide) window.lucide.createIcons();
    el.scrollIntoView({ behavior: 'smooth', block: 'end' });
    return el;
  }

  function renderWelcome() {
    thread.innerHTML = '';
    appendAiMsg(
      'Xin chào! Mình là trợ lý mua sắm AI của CTTSHOP. Bạn đang tìm Laptop hay Điện thoại trong tầm giá nào? Hãy đặt câu hỏi để mình tư vấn và gợi ý sản phẩm kèm hình ảnh chi tiết nhé!',
      [],
      false
    );
  }

  function renderSidebar() {
    if (!savedList) return;
    if (sessions.length === 0) {
      savedList.innerHTML = `<div class="saved-empty">Chưa có lịch sử trò chuyện. Hãy đặt câu hỏi đầu tiên của bạn!</div>`;
      return;
    }

    savedList.innerHTML = sessions
      .map((s) => {
        const isActive = s.id === activeSessionId;
        return `
          <div class="convo-row${isActive ? ' active' : ''}" data-session-id="${escapeHtml(s.id)}">
            <button type="button" class="convo" data-select-session="${escapeHtml(s.id)}" title="${escapeHtml(s.title)}">
              <span class="convo-title">${escapeHtml(s.title)}</span>
            </button>
            <button type="button" class="convo-delete" data-delete-session="${escapeHtml(s.id)}" aria-label="Xóa cuộc trò chuyện" title="Xóa cuộc trò chuyện">
              <i class="ico" data-lucide="x" style="width:13px;height:13px"></i>
            </button>
          </div>
        `;
      })
      .join('');

    if (window.lucide) window.lucide.createIcons();
  }

  function openSession(sessionId) {
    const session = sessions.find((s) => s.id === sessionId);
    if (!session) return;

    activeSessionId = session.id;
    thread.innerHTML = '';
    (session.messages || []).forEach((m) => {
      if (m.role === 'user') {
        appendUserMsg(m.text, false);
      } else {
        appendAiMsg(m.text, m.products || [], false);
      }
    });
    renderSidebar();
  }

  function startNewChat() {
    activeSessionId = null;
    renderWelcome();
    renderSidebar();
    if (chatInput) chatInput.focus();
  }

  function deleteSession(sessionId) {
    sessions = sessions.filter((s) => s.id !== sessionId);
    saveSessions(sessions);
    if (activeSessionId === sessionId) {
      startNewChat();
    } else {
      renderSidebar();
    }
    toast('Đã xóa cuộc trò chuyện');
  }

  async function send(text) {
    const cleanText = String(text || '').trim();
    if (!cleanText || isSending) return;

    isSending = true;
    const sendBtn = chatForm?.querySelector('.send');
    if (sendBtn) sendBtn.disabled = true;

    let session = sessions.find((s) => s.id === activeSessionId);

    // Nếu đây là câu hỏi đầu tiên của box chat hiện tại -> tạo 1 ô lịch sử với text là câu hỏi đầu tiên
    if (!session) {
      thread.innerHTML = '';
      session = {
        id: `chat_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        title: cleanText,
        messages: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      sessions.unshift(session);
      activeSessionId = session.id;
    }

    const historyForBackend = (session.messages || []).slice(-8).map((m) => ({
      role: m.role === 'user' ? 'user' : 'model',
      text: m.text
    }));

    session.messages.push({ role: 'user', text: cleanText });
    session.updatedAt = new Date().toISOString();
    saveSessions(sessions);
    renderSidebar();

    appendUserMsg(cleanText);
    const typingEl = appendTypingMsg();

    try {
      const data = await sendAiChat(cleanText, historyForBackend);
      const replyText = data?.reply || 'Mình đã tìm thấy các sản phẩm phù hợp cho bạn.';
      const products = Array.isArray(data?.products) ? data.products : [];

      typingEl.remove();
      appendAiMsg(replyText, products);

      session.messages.push({ role: 'ai', text: replyText, products });
      session.updatedAt = new Date().toISOString();
      saveSessions(sessions);
    } catch (error) {
      console.error('Lỗi AI:', error);
      const errMsg = error?.message || 'Xin lỗi, không thể kết nối đến trợ lý AI lúc này!';
      typingEl.remove();
      appendAiMsg(errMsg, []);

      session.messages.push({ role: 'ai', text: errMsg, products: [] });
      session.updatedAt = new Date().toISOString();
      saveSessions(sessions);
    } finally {
      isSending = false;
      if (sendBtn) sendBtn.disabled = false;
      if (chatInput) chatInput.focus();
    }
  }

  chatForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = chatInput.value;
    chatInput.value = '';
    send(val);
  });

  savedList?.addEventListener('click', (e) => {
    const delBtn = e.target.closest('[data-delete-session]');
    if (delBtn) {
      e.stopPropagation();
      deleteSession(delBtn.getAttribute('data-delete-session'));
      return;
    }
    const selBtn = e.target.closest('[data-select-session]');
    if (selBtn) {
      const id = selBtn.getAttribute('data-select-session');
      if (id === activeSessionId) return;
      openSession(id);
      toast('Đã mở cuộc trò chuyện');
    }
  });

  newChatBtn?.addEventListener('click', () => {
    startNewChat();
    toast('Đã bắt đầu cuộc trò chuyện mới');
  });

  // Khởi tạo giao diện
  renderWelcome();
  renderSidebar();
})();
