import { Laptops } from "../../Service/LaptopService.js";
import { Smartphons } from "../../Service/SmartphoneService.js";
import { GeminiAPIKey } from "../../Config/Url.js"; 

(function () {
  'use strict';

  if (window.lucide) lucide.createIcons();

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const thread = $('#thread');
  const chatForm = $('#chatForm');
  const chatInput = $('#chatInput');
  const toastEl = $('#toast');

  const laptopData = JSON.stringify(Laptops, null, 2);
  const smartphoneData = JSON.stringify(Smartphons, null, 2);
  var prompt
  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;   
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  /* ---------- Chat ---------- */
  const AI_ICON =
    '<i class="ico" data-lucide="sparkles" style="width:16px;height:16px"></i>';

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function addUserMsg(text) {
    const el = document.createElement('div');
    el.className = 'msg msg-user';
    el.innerHTML =
      '<div class="bubble"><div class="label">YOU</div><p>' + escapeHtml(text) + '</p></div>';
    thread.appendChild(el);
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function addAiMsg(html, delay = 900) {
    const el = document.createElement('div');
    el.className = 'msg msg-ai';
    el.innerHTML =
      '<div class="avatar">' + AI_ICON + '</div>' +
      '<div class="bubble"><div class="label grey">TECHZONE AI</div>' +
      '<p><span class="typing"><i></i><i></i><i></i></span></p></div>';
    thread.appendChild(el);
    if (window.lucide) lucide.createIcons();
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => {
      $('p', el).innerHTML = html;
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, delay);
  }

  async function reply(text) {
    const prompt = `
        Bạn là AI Assistant của cửa hàng CTT(Cửa hàng bán Laptop và Smartphone).
        Đây là danh sách sản phẩm laptop hiện có:
        ${laptopData}
        Đây là danh sách sản phẩm smartphone hiện có:
        ${smartphoneData}
        Hãy sử dụng dữ liệu trên để tư vấn cho khách hàng.
        Chỉ tư vấn những sản phẩm có trong danh sách.
        Câu hỏi của khách hàng: ${text}
    `;
    const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": GeminiAPIKey
            },
            body: JSON.stringify({
                contents: [
                    {
                        parts: [
                            {
                                text: prompt
                            }
                        ]
                    }
                ]
            })
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error?.message || "Gemini API error");
    }
    return data.candidates[0].content.parts[0].text;
}

  async function send(text) {
    console.log("Send");

    text = text.trim();
    if (!text) return;

    addUserMsg(text);

    try {
        const answer = await reply(text);
        addAiMsg(escapeHtml(answer));
    } catch (error) {
        console.error("Lỗi AI:", error);
        addAiMsg("Xin lỗi, AI đang gặp sự cố!");
    }
}

  chatForm.addEventListener('submit', e => {
    e.preventDefault();
    send(chatInput.value);
    chatInput.value = '';
  });

  /* ---------- Sidebar conversations ---------- */
  const convos = $$('.convo');
  convos.forEach(c =>
    c.addEventListener('click', () => {
      if (c.classList.contains('active')) return;
      convos.forEach(x => x.classList.remove('active'));
      c.classList.add('active');
      toast('Switched conversation (demo)');
    })
  );

  $('#newChat').addEventListener('click', () => {
    const extra = $$('.msg', thread).slice(4); // keep the 4 seed messages
    extra.forEach(m => m.remove());
    chatInput.focus();
    toast('Started a new conversation (demo)');
  });
})();
