const fs = require('fs');
const dotenv = require('dotenv');
const env = require('../config/env');
const productModel = require('../models/product.model');
const { AppError, asyncHandler } = require('../middlewares/error.middleware');

function getLiveGeminiConfig() {
  let apiKey = (process.env.GEMINI_API_KEY || env.gemini.apiKey || '').trim();
  let model = (process.env.GEMINI_MODEL || env.gemini.model || 'gemini-2.5-flash').trim();

  // Re-read Backend/.env directly so newly added keys work immediately without restarting Node
  try {
    if (env.envFilePath && fs.existsSync(env.envFilePath)) {
      const parsed = dotenv.parse(fs.readFileSync(env.envFilePath, 'utf8'));
      if (parsed.GEMINI_API_KEY && parsed.GEMINI_API_KEY.trim()) {
        apiKey = parsed.GEMINI_API_KEY.trim();
      }
      if (parsed.GEMINI_MODEL && parsed.GEMINI_MODEL.trim()) {
        model = parsed.GEMINI_MODEL.trim();
      }
    }
  } catch {
    // Ignore file read errors and use process.env values
  }

  return { apiKey, model };
}

function toArticleProduct(p) {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    category: p.category,
    categoryLabel: p.category === 'phone' ? 'Điện thoại' : 'Laptop',
    tag: p.tag || '',
    sub: p.sub || '',
    spec: p.spec || '',
    img: p.img || (Array.isArray(p.images) ? p.images[0] : '') || '',
    price: p.price || p.minPrice || 0,
    oldPrice: p.oldPrice || null,
    minPrice: p.minPrice || p.price || 0,
    maxPrice: p.maxPrice || p.price || 0,
    inStock: Boolean(p.inStock),
    rating: p.rating,
    detailUrl: `/Frontend/Pages/productdetail.html?id=${encodeURIComponent(p.slug)}`
  };
}

function toCompactPromptProduct(p) {
  return {
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    category: p.category === 'phone' ? 'Smartphone' : 'Laptop',
    sub: p.sub || '',
    spec: p.spec || '',
    priceRange: `${p.minPrice} - ${p.maxPrice} VND`,
    inStock: Boolean(p.inStock),
    variants: (p.variants || []).slice(0, 8).map((v) => ({
      color: v.colorName,
      config: v.variantLabel,
      price: v.price,
      stock: v.stock
    }))
  };
}

function normalizeText(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

function extractBudgetVnd(text) {
  const norm = normalizeText(text);
  // Match e.g. "duoi 25 trieu", "20tr", "30 trieu"
  const m = /(duoi|tam|khoang|tren|tu)?\s*(\d+(?:[.,]\d+)?)\s*(trieu|tr|cu)\b/.exec(norm);
  if (!m) return null;
  const num = parseFloat(m[2].replace(',', '.'));
  if (Number.isNaN(num)) return null;
  const amount = Math.round(num * 1000000);
  const qualifier = m[1] || 'around';
  return { qualifier, amount };
}

function localCatalogSearch(queryText, allProducts) {
  const normQ = normalizeText(queryText);
  const wantsLaptop = /\b(laptop|macbook|may tinh|ultrabook|thinkpad|zenbook|asus|dell|hp|lenovo|msi|acer)\b/.test(normQ);
  const wantsPhone = /\b(dien thoai|smartphone|phone|iphone|samsung|galaxy|xiaomi|oppo|vivo|realme|pixel|chup anh)\b/.test(normQ);
  const budget = extractBudgetVnd(queryText);

  const tokens = normQ
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2 && !['toi', 'muon', 'mua', 'can', 'tim', 'tu', 'van', 'cho', 'mot', 'chiec', 'may', 'gia', 'trieu', 'duoi', 'tren', 'khoang', 'tam', 'tot', 'nhat', 'khong', 'co', 'nao'].includes(t));

  const scored = allProducts.map((p) => {
    let score = 0;
    const hay = normalizeText(`${p.name} ${p.brand} ${p.sub} ${p.spec} ${p.tag} ${p.desc}`);

    if (wantsLaptop && !wantsPhone && p.category === 'laptop') score += 4;
    if (wantsPhone && !wantsLaptop && p.category === 'phone') score += 4;
    if (wantsLaptop && wantsPhone) score += 2;

    if (normQ.includes(normalizeText(p.brand))) score += 6;
    if (normQ.includes(normalizeText(p.name))) score += 12;

    for (const tk of tokens) {
      if (hay.includes(tk)) score += 2;
    }

    if (budget) {
      const price = p.minPrice || p.price || 0;
      if (budget.qualifier === 'duoi' && price <= budget.amount) score += 5;
      else if (budget.qualifier === 'tren' && price >= budget.amount) score += 5;
      else if (Math.abs(price - budget.amount) <= 6000000) score += 4;
    }

    if (p.inStock) score += 1;
    return { product: p, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const matched = scored.filter((s) => s.score >= 3).slice(0, 4).map((s) => s.product);
  return matched.length > 0 ? matched : allProducts.slice(0, 3);
}

function parseGeminiJson(rawText) {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) return { reply: '', recommendedSlugs: [] };

  // Strip optional markdown code fences
  const cleaned = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    const parsed = JSON.parse(cleaned);
    if (parsed && typeof parsed === 'object') {
      return {
        reply: typeof parsed.reply === 'string' ? parsed.reply : '',
        recommendedSlugs: Array.isArray(parsed.recommendedSlugs)
          ? parsed.recommendedSlugs.map((s) => String(s).trim()).filter(Boolean)
          : []
      };
    }
  } catch {
    // Fall back to plain text reply
  }

  return { reply: trimmed, recommendedSlugs: [] };
}

function matchProductsFromSlugsOrText(slugs, replyText, userMessage, allProducts) {
  const bySlug = new Map(allProducts.map((p) => [p.slug.toLowerCase(), p]));
  const picked = [];
  const seen = new Set();

  for (const slug of slugs || []) {
    const found = bySlug.get(String(slug).toLowerCase());
    if (found && !seen.has(found.id)) {
      seen.add(found.id);
      picked.push(found);
    }
  }

  // Also check if Gemini mentioned exact product names in the reply text
  if (picked.length === 0 && replyText) {
    const normReply = normalizeText(replyText);
    for (const p of allProducts) {
      if (normReply.includes(normalizeText(p.name)) && !seen.has(p.id)) {
        seen.add(p.id);
        picked.push(p);
      }
      if (picked.length >= 4) break;
    }
  }

  // Final fallback: match based on user question if asking about products
  if (picked.length === 0 && userMessage) {
    const normQ = normalizeText(userMessage);
    const isProductIntent = /\b(laptop|dien thoai|smartphone|iphone|macbook|samsung|asus|dell|hp|lenovo|msi|xiaomi|oppo|mua|tu van|goi y|so sanh|gia|trieu|gaming|van phong|oled|chup anh)\b/.test(normQ);
    if (isProductIntent) {
      return localCatalogSearch(userMessage, allProducts).slice(0, 3);
    }
  }

  return picked.slice(0, 4);
}

const chatWithAI = asyncHandler(async (req, res) => {
  const message = String(req.body?.message || '').trim();
  const history = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];

  if (!message) {
    throw new AppError('Vui lòng nhập câu hỏi cho trợ lý AI.', 400, 'VALIDATION_ERROR');
  }

  const [laptopsRes, phonesRes] = await Promise.all([
    productModel.findAll({ category: 'laptop', status: 'Published' }),
    productModel.findAll({ category: 'phone', status: 'Published' })
  ]);

  const laptops = laptopsRes.items || [];
  const smartphones = phonesRes.items || [];
  const allProducts = [...laptops, ...smartphones];

  const { apiKey, model } = getLiveGeminiConfig();

  // Fallback when GEMINI_API_KEY is not configured in Backend/.env
  if (!apiKey) {
    const matches = localCatalogSearch(message, allProducts).slice(0, 3);
    const reply =
      matches.length > 0
        ? `Dựa trên nhu cầu của bạn, đây là ${matches.length} sản phẩm nổi bật hiện có tại CTTSHOP (đang chạy chế độ tìm kiếm cục bộ do chưa cấu hình GEMINI_API_KEY trong Backend/.env):`
        : `Hiện cửa hàng có ${laptops.length} mẫu Laptop và ${smartphones.length} mẫu Điện thoại. Vui lòng thêm GEMINI_API_KEY vào file Backend/.env để bật tư vấn AI Gemini.`;

    return res.json({
      success: true,
      data: {
        reply,
        products: matches.map(toArticleProduct),
        source: 'fallback'
      }
    });
  }

  const historyText = history
    .map((h) => `${h.role === 'user' ? 'Khách hàng' : 'CTT AI'}: ${String(h.text || '').slice(0, 400)}`)
    .join('\n');

  const prompt = `
Bạn là trợ lý mua sắm AI chính thức của CTTSHOP (cửa hàng bán Laptop và Smartphone chính hãng).
Nhiệm vụ của bạn là tư vấn thật tâm, ngắn gọn, dễ hiểu bằng tiếng Việt dựa trên danh sách sản phẩm thực tế trong cơ sở dữ liệu bên dưới.

Danh sách Laptop hiện có trong Database:
${JSON.stringify(laptops.map(toCompactPromptProduct), null, 2)}

Danh sách Smartphone hiện có trong Database:
${JSON.stringify(smartphones.map(toCompactPromptProduct), null, 2)}

Quy tắc bắt buộc:
1. Chỉ tư vấn các sản phẩm có trong danh sách trên (lưu ý giá theo từng màu sắc và dung lượng/cấu hình).
2. Phân tích ngắn gọn ưu/nhược điểm phù hợp với nhu cầu của khách hàng.
4. TUYỆT ĐỐI KHÔNG VIẾT CODE HỘ KHÁCH HÀNG.
3. Trả về ĐÚNG định dạng JSON hợp lệ (không bọc trong markdown):
{
  "reply": "Nội dung tư vấn bằng tiếng Việt (xuống dòng rõ ràng, dễ đọc)",
  "recommendedSlugs": ["slug-san-pham-1", "slug-san-pham-2"]
}
4. Trong "recommendedSlugs", chỉ liệt kê tối đa 4 slug chính xác từ danh sách trên tương ứng với các sản phẩm bạn gợi ý (nếu câu hỏi không liên quan sản phẩm cụ thể thì để mảng rỗng []).

${historyText ? `Lịch sử hội thoại gần đây:\n${historyText}\n` : ''}
Câu hỏi hiện tại của khách hàng: ${message}
`.trim();

  const candidateModels = [...new Set([model, 'gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.0-flash-lite'].filter(Boolean))];
  let geminiData = null;
  let lastErrorMsg = '';
  let lastStatus = 502;

  for (const candidateModel of candidateModels) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(candidateModel)}:generateContent`;
    let geminiRes;
    let bodyData;
    try {
      geminiRes = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.4,
            responseMimeType: 'application/json'
          }
        })
      });
      bodyData = await geminiRes.json();
    } catch (err) {
      throw new AppError(`Không thể kết nối đến Google AI Studio: ${err.message}`, 502, 'AI_GATEWAY_ERROR');
    }

    if (geminiRes.ok) {
      geminiData = bodyData;
      break;
    }

    lastStatus = geminiRes.status;
    lastErrorMsg = bodyData?.error?.message || `Google AI Studio trả về lỗi (${geminiRes.status})`;

    // Only retry next model if this model name is not found / unsupported
    if (geminiRes.status !== 404) {
      break;
    }
  }

  if (!geminiData) {
    throw new AppError(lastErrorMsg || `Google AI Studio trả về lỗi (${lastStatus})`, 502, 'GEMINI_API_ERROR');
  }

  const rawText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const parsed = parseGeminiJson(rawText);
  const matchedProducts = matchProductsFromSlugsOrText(
    parsed.recommendedSlugs,
    parsed.reply,
    message,
    allProducts
  );

  res.json({
    success: true,
    data: {
      reply: parsed.reply || 'Mình đã tìm thấy một số sản phẩm phù hợp bên dưới cho bạn:',
      products: matchedProducts.map(toArticleProduct),
      source: 'gemini'
    }
  });
});

module.exports = {
  chatWithAI
};
