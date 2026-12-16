import { getLaptops } from '../../Service/LaptopService.js';
import { getSmartphones } from '../../Service/SmartphoneService.js';
import { GeminiAPIKey } from '../../Config/Url.js';

(function () {
  'use strict';

  if (window.lucide) window.lucide.createIcons();

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const thread = $('#thread');
  const chatForm = $('#chatForm');
  const chatInput = $('#chatInput');
  const toastEl = $('#toast');

  let catalogPromise = null;
  function loadLiveCatalog() {
    if (!catalogPromise) {
      catalogPromise = Promise.all([getLaptops(), getSmartphones()]).then(([laptopsRes, phonesRes]) => ({
        laptops: laptopsRes.items || [],
        smartphones: phonesRes.items || []
      }));
    }
    return catalogPromise;
  }

  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  const AI_ICON = '<i class="ico" data-lucide="sparkles" style="width:16px;height:16px"></i>';

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function addUserMsg(text) {
    const el = document.createElement('div');
    el.className = 'msg msg-user';
    el.innerHTML = `<div class="bubble"><div class="label">YOU</div><p>${escapeHtml(text)}</p></div>`;
    thread.appendChild(el);
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function addAiMsg(html, delay = 600) {
    const el = document.createElement('div');
    el.className = 'msg msg-ai';
    el.innerHTML =
      `<div class="avatar">${AI_ICON}</div>` +
      '<div class="bubble"><div class="label grey">CTT AI</div>' +
      '<p><span class="typing"><i></i><i></i><i></i></span></p></div>';
    thread.appendChild(el);
    if (window.lucide) window.lucide.createIcons();
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => {
      $('p', el).innerHTML = html;
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, delay);
  }

  async function reply(text) {
    const { laptops, smartphones } = await loadLiveCatalog();
    const compactCatalog = (list) =>
      list.map((p) => ({
        name: p.name,
        brand: p.brand,
        sub: p.sub,
        priceRange: `${p.minPrice} - ${p.maxPrice} VND`,
        variants: (p.variants || []).map((v) => ({
          color: v.colorName,
          config: v.variantLabel,
          price: v.price,
          stock: v.stock
        }))
      }));

    if (!GeminiAPIKey) {
      // Fallback local search over live DB catalog when GeminiAPIKey is empty
      const q = text.toLowerCase();
      const all = [...laptops, ...smartphones];
      const matches = all
        .filter((p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          (q.includes('laptop') && p.cat === 'laptop') ||
          ((q.includes('điện thoại') || q.includes('phone') || q.includes('iphone')) && p.cat === 'phone')
        )
        .slice(0, 3);
      if (matches.length > 0) {
        return (
          'Gợi ý từ dữ liệu sản phẩm trực tiếp trong cửa hàng CTTSHOP:\n' +
          matches
            .map((m) => `• ${m.name} (${m.brand}) – Giá từ ${m.minPrice.toLocaleString('vi-VN')}₫ (${m.sub})`)
            .join('\n')
        );
      }
      return `Hiện cửa hàng có ${laptops.length} mẫu Laptop và ${smartphones.length} mẫu Điện thoại trong cơ sở dữ liệu. Hãy cấu hình GeminiAPIKey trong Frontend/Config/Url.js để bật tư vấn AI nâng cao!`;
    }

    const prompt = `
      Bạn là AI Assistant của cửa hàng CTT (Cửa hàng bán Laptop và Smartphone).
      Đây là danh sách sản phẩm laptop hiện có trong Database:
      ${JSON.stringify(compactCatalog(laptops), null, 2)}
      Đây là danh sách sản phẩm smartphone hiện có trong Database:
      ${JSON.stringify(compactCatalog(smartphones), null, 2)}
      Hãy sử dụng dữ liệu trên để tư vấn cho khách hàng (lưu ý giá theo từng màu và dung lượng/cấu hình).
      Chỉ tư vấn những sản phẩm có trong danh sách.
      Câu hỏi của khách hàng: ${text}
    `;

    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': GeminiAPIKey
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error?.message || 'Gemini API error');
    }
    return data.candidates[0].content.parts[0].text;
  }

  async function send(text) {
    text = text.trim();
    if (!text) return;
    addUserMsg(text);

    try {
      const answer = await reply(text);
      addAiMsg(escapeHtml(answer).replace(/\n/g, '<br>'));
    } catch (error) {
      console.error('Lỗi AI:', error);
      addAiMsg('Xin lỗi, không thể kết nối đến AI hoặc máy chủ dữ liệu lúc này!');
    }
  }

  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    send(chatInput.value);
    chatInput.value = '';
  });

  const convos = $$('.convo');
  convos.forEach((c) =>
    c.addEventListener('click', () => {
      if (c.classList.contains('active')) return;
      convos.forEach((x) => x.classList.remove('active'));
      c.classList.add('active');
      toast('Đã chuyển cuộc trò chuyện');
    })
  );

  $('#newChat').addEventListener('click', () => {
    const extra = $$('.msg', thread).slice(4);
    extra.forEach((m) => m.remove());
    chatInput.focus();
    toast('Đã bắt đầu cuộc trò chuyện mới');
  });

  // Preload catalog in background
  loadLiveCatalog().catch(() => {});
})();
