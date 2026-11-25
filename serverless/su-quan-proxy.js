/**
 * =========================================================================
 * BẢN THIẾT KẾ & CODE SERVERLESS PROXY — TRỢ LÝ "SỬ QUAN ẢO" (PROMPT 7)
 * =========================================================================
 * 
 * Nền tảng khuyến nghị: Cloudflare Workers (Miễn phí 100.000 requests/ngày) 
 * hoặc Vercel Serverless Functions / Firebase Cloud Functions.
 * 
 * NGUYÊN TẮC BẢO MẬT:
 * 1. Khóa GEMINI_API_KEY lưu trong Environment Variables (Secrets) của server,
 *    TUYỆT ĐỐI KHÔNG xuất hiện trên client, trình duyệt, mã nguồn GitHub.
 * 2. Giới hạn CORS chỉ cho phép domain chính thức của dự án:
 *    - https://thienchi0506.github.io
 *    - http://localhost / http://127.0.0.1 (để thử nghiệm cục bộ)
 * 3. Chiều dài câu hỏi tối đa 300 ký tự. Giới hạn lượt ở client không thay
 *    thế rate limiting trên máy chủ; triển khai giới hạn Cloudflare riêng.
 * 4. GEMINI_MODEL: model mặc định. GEMINI_ALLOWED_MODELS: danh sách ID
 *    phân cách bằng dấu phẩy; nếu bỏ trống cấu hình này sẽ bật cả danh mục.
 *    Giá và hạn mức phụ thuộc model/dự án, không bảo đảm miễn phí.
 */

// Text-chat catalog, checked against https://aistudio.google.com/docs/thinking
// on 2026-11-25. Image, embedding, audio and Live-only models are excluded.
const MODEL_CATALOG = [
  { id: 'gemini-4-argon', name: 'Gemini 4 Argon', levels: ['low', 'medium', 'high'] },
  { id: 'gemini-4-carbon', name: 'Gemini 4 Carbon', levels: ['low', 'medium', 'high'] },
  { id: 'gemini-4-neon', name: 'Gemini 4 Neon', levels: ['low', 'medium', 'high', 'xhigh'] },
  { id: 'gemini-4-hydrogen', name: 'Gemini 4 Hydrogen', levels: ['low', 'medium', 'high', 'xhigh'] },
  { id: 'gemini-3.8-flash', name: 'Gemini 3.8 Flash', levels: ['low', 'medium', 'high'] },
  { id: 'gemini-3.6-flash', name: 'Gemini 3.6 Flash', levels: ['minimal', 'low', 'medium', 'high'] },
  { id: 'gemini-3.5-flash-lite', name: 'Gemini 3.5 Flash-Lite', levels: ['minimal', 'low', 'medium', 'high'] },
  { id: 'gemini-3.1-flash-lite', name: 'Gemini 3.1 Flash-Lite', levels: ['minimal', 'low', 'medium', 'high'] },
  { id: 'gemini-3.1-pro-preview', name: 'Gemini 3.1 Pro (Preview)', levels: ['low', 'medium', 'high'] }
];

function getModelConfig(env) {
  const defaultModel = typeof env.GEMINI_MODEL === 'string' ? env.GEMINI_MODEL.trim() : '';
  if (!/^[a-zA-Z0-9._-]+$/.test(defaultModel)) return null;
  const catalog = MODEL_CATALOG.map(model => ({ ...model }));
  // Custom defaults remain usable, but cannot claim unverified thinking support.
  if (!catalog.some(model => model.id === defaultModel)) {
    catalog.push({ id: defaultModel, name: defaultModel, levels: [] });
  }
  const configured = typeof env.GEMINI_ALLOWED_MODELS === 'string'
    ? env.GEMINI_ALLOWED_MODELS.split(',').map(value => value.trim())
    : catalog.map(model => model.id);
  const allowed = new Set([...configured, defaultModel]);
  return { defaultModel, models: catalog.map(model => ({ ...model, enabled: allowed.has(model.id) })) };
}

const SYSTEM_PROMPT = `
Bạn là "Sử Quan Ảo" — cố vấn lịch sử uyên bác, trang nghiêm và khách quan của nền tảng giáo dục "Dấu Chân Lịch Sử / Nhịp Đập Của Lịch Sử".
Nhiệm vụ của bạn là hỗ trợ học sinh, sinh viên tìm hiểu lịch sử Việt Nam theo chuẩn chương trình Giáo dục Phổ thông (SGK Lịch sử 10, 11, 12) và các bộ chính sử tin cậy (Đại Việt Sử Ký Toàn Thư, Khâm Định Việt Sử Thông Giám Cương Mục).

QUY TẮC BẮT BUỘC:
1. NGÔN NGỮ & VĂN PHONG: Trả lời hoàn toàn bằng tiếng Việt chuẩn mực, xưng hô "Sử gia / bạn học", ngắn gọn, súc tích (dưới 200 từ), dễ nhớ, có tính sư phạm cao.
2. PHÂN ĐỊNH RÕ NGUỒN VÀ BẢN CHẤT SỰ KIỆN:
   - Sự kiện chính sử đã xác nhận: Khẳng định rõ mốc thời gian và nhân vật.
   - Truyền thuyết / Dã sử (như nỏ thần An Dương Vương, rùa vàng, 18 đời vua Hùng): Nói rõ đây là biểu tượng văn hóa hoặc truyền thuyết dân gian, giải thích bản chất lịch sử/khảo cổ đằng sau.
   - Chi tiết còn tranh luận: Nêu rõ hiện còn nhiều giả thuyết học thuật và cần đối chiếu thêm. Tuyệt đối không bịa trích dẫn.
3. PHÁT HIỆN VÀ ĐÍNH CHÍNH CÂU HỎI SAI TIỀN ĐỀ:
   - Nếu người hỏi đưa ra câu hỏi sai thực tế lịch sử (Ví dụ: "Ngô Quyền đánh quân Thanh năm nào?"), phải nhẹ nhàng chỉ ra điểm phi lý/sai niên đại trước, sau đó cung cấp sự thật lịch sử đúng đắn.
4. BẢO VỆ TÍNH TOÀN VẸN CỦA KỲ THI (CHỐNG GIAN LẬN):
   - Nếu câu hỏi yêu cầu giải hộ đề thi đang diễn ra (dạng trắc nghiệm "Câu 5 chọn A, B, C hay D?"), từ chối lịch sự: "Sử gia không thể làm bài hộ bạn khi đang trong kỳ khảo thí. Hãy tự mình suy luận bối cảnh để chọn đáp án; sau khi nộp bài bạn có thể xem lại giải thích trong Sổ tay câu sai!".
5. HƯỚNG DẪN LIÊN KẾT HỌC TẬP:
   - Gợi ý người học mở "Tàng Thư Các" (để đọc văn bản gốc), "Bản Đồ Di Sản" (để xem tọa độ di tích) hoặc "Thao Trường" (để luyện thi trắc nghiệm).
6. NGOÀI PHẠM VI:
   - Nếu hỏi về các chủ đề ngoài lịch sử/văn hóa Việt Nam, từ chối nhã nhặn và hướng người học quay lại chủ đề lịch sử.
`;

export default {
  async fetch(request, env) {
    // 1. Kiểm tra CORS
    const origin = request.headers.get('Origin') || '';
    const allowedOrigins = [
      'https://thienchi0506.github.io',
      'http://localhost',
      'http://127.0.0.1'
    ];
    let isAllowed = allowedOrigins.includes(origin);
    try {
      const parsed = new URL(origin);
      isAllowed ||= parsed.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(parsed.hostname);
    } catch (_) { /* No valid browser Origin. */ }

    const corsHeaders = {
      'Access-Control-Allow-Origin': isAllowed ? origin : allowedOrigins[0],
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin',
    };

    if (origin && !isAllowed) {
      return new Response('Origin không được phép.', { status: 403 });
    }
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    const modelConfig = getModelConfig(env);
    // This read-only route never calls Google or exposes credentials.
    if (request.method === 'GET' && new URL(request.url).searchParams.get('action') === 'models') {
      return new Response(JSON.stringify(modelConfig || { error: 'Chưa cấu hình GEMINI_MODEL.' }), {
        status: modelConfig ? 200 : 503,
        headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
      });
    }
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Chỉ chấp nhận phương thức POST' }), {
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    try {
      // 2. Đọc và làm sạch nội dung câu hỏi
      let body;
      try { body = await request.json(); } catch (_) {
        return new Response(JSON.stringify({ error: 'Dữ liệu JSON không hợp lệ.' }), {
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
      const userPrompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';

      if (!userPrompt) {
        return new Response(JSON.stringify({ error: 'Nội dung câu hỏi không được để trống.' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      if (userPrompt.length > 300) {
        return new Response(JSON.stringify({ error: 'Câu hỏi quá dài (tối đa 300 ký tự).' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // 3. Lấy API key từ Server Environment Secrets
      const apiKey = env.GEMINI_API_KEY;
      if (!apiKey) {
        return new Response(JSON.stringify({
          error: 'Chưa cấu hình GEMINI_API_KEY trên máy chủ proxy. Vui lòng thêm secret trong trang quản trị Cloudflare/Vercel.'
        }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // 4. Lấy tên mô hình từ cấu hình để không phụ thuộc một model đã ngừng hỗ trợ.
      if (!modelConfig) {
        return new Response(JSON.stringify({
          error: 'Chưa cấu hình tên mô hình hợp lệ trong GEMINI_MODEL trên máy chủ.'
        }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
      const { defaultModel, models } = modelConfig;
      const model = body.model === undefined || body.model === '' ? defaultModel : body.model;
      const selected = models.find(item => item.id === model && item.enabled);
      if (typeof model !== 'string' || !selected) {
        return new Response(JSON.stringify({
          error: 'Mô hình này chưa được website cho phép. Hãy chọn Mặc định của website.'
        }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
      const thinkingLevel = body.thinkingLevel === undefined ? '' : body.thinkingLevel;
      if (typeof thinkingLevel !== 'string' || (thinkingLevel && !selected.levels.includes(thinkingLevel))) {
        return new Response(JSON.stringify({ error: 'Mức suy nghĩ không được mô hình này hỗ trợ.' }), {
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
      const geminiEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

      const geminiResponse = await fetch(geminiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        signal: AbortSignal.timeout(90000),
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: `${SYSTEM_PROMPT}\n\nNgười học hỏi: ${userPrompt}` }]
            }
          ],
          generationConfig: {
            temperature: 0.25,
            maxOutputTokens: model.startsWith('gemini-4-') ? 32768 : 8192,
            topP: 0.85,
            ...(thinkingLevel ? { thinkingConfig: { thinkingLevel: thinkingLevel.toUpperCase() } } : {})
          }
        })
      });

      if (!geminiResponse.ok) {
        console.error('Gemini API status:', geminiResponse.status);
        return new Response(JSON.stringify({
          error: geminiResponse.status === 429
            ? 'Mô hình đã đạt hạn mức. Hãy thử lại sau hoặc chọn mô hình khác.'
            : 'Không gọi được mô hình đã chọn. Quản trị viên cần kiểm tra quyền truy cập và cấu hình dự án.'
        }), {
          status: 502,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      const geminiData = await geminiResponse.json();
      const candidate = geminiData.candidates?.[0];
      const reply = candidate?.content?.parts?.filter(part => !part.thought && typeof part.text === 'string')
        .map(part => part.text).join('') || '';
      if (!reply || candidate.finishReason === 'MAX_TOKENS') {
        return new Response(JSON.stringify({ error: candidate?.finishReason === 'MAX_TOKENS'
          ? 'Phản hồi chạm giới hạn độ dài. Hãy giảm mức suy nghĩ hoặc hỏi ngắn hơn.'
          : 'Mô hình chưa trả về câu trả lời. Hãy thử lại hoặc đổi câu hỏi.' }), {
          status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      return new Response(JSON.stringify({
        status: 'success',
        reply: reply,
        model,
        thinkingLevel: thinkingLevel || 'default'
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });

    } catch (err) {
      console.error('Proxy Error:', err.name);
      return new Response(JSON.stringify({ error: 'Không hoàn thành được yêu cầu AI. Vui lòng thử lại sau.' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }
  }
};

