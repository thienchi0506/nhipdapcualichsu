// Offline only: no credentials, Google requests or paid usage.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const workerSource = fs.readFileSync(path.join(root, 'serverless/su-quan-proxy.js'), 'utf8');
const clientSource = fs.readFileSync(path.join(root, 'su-quan-ao.js'), 'utf8');
const env = { GEMINI_MODEL: 'gemini-3.8-flash', GEMINI_API_KEY: 'fake-test-key' };

function makeWorker(upstream) {
  const calls = [];
  const context = { Response, URL, AbortSignal, console: { error() {} }, fetch: async (url, init) => {
    calls.push({ url, ...init, payload: JSON.parse(init.body) });
    return upstream ? upstream() : Response.json({ candidates: [{ finishReason: 'STOP', content: { parts: [
      { thought: true, text: 'Do not show this thought summary.' }, { text: 'Câu trả lời ' }, { text: 'đầy đủ.' }
    ] } }] });
  } };
  vm.runInNewContext(workerSource.replace('export default {', 'globalThis.worker = {'), context);
  const send = (body, config = env) => context.worker.fetch(new Request('https://example.test/', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  }), config);
  const catalog = (config = env) => context.worker.fetch(new Request('https://example.test/?action=models'), config);
  return { ...context, calls, send, catalog };
}

test('catalog exposes twelve v4.0 models, Argon + xhigh, no key or upstream call', async () => {
  const w = makeWorker();
  const response = await w.catalog();
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.models.length, 12);
  assert.deepEqual(data.models.find(m => m.id === 'gemini-4-argon').levels, ['low', 'medium', 'high', 'xhigh']);
  assert.equal(JSON.stringify(data).includes(env.GEMINI_API_KEY), false);
  assert.equal(w.calls.length, 0);
});

test('every advertised model/effort pair produces the exact supported REST setting', async () => {
  const w = makeWorker();
  const { models } = await (await w.catalog()).json();
  for (const model of models) {
    for (const thinkingLevel of model.levels) {
      const response = await w.send({ prompt: 'Bối cảnh lịch sử?', model: model.id, thinkingLevel });
      assert.equal(response.status, 200, `${model.id}/${thinkingLevel}`);
      const call = w.calls.at(-1);
      assert.equal(call.url, `https://generativelanguage.googleapis.com/v1beta/models/${model.id}:generateContent`);
      assert.equal(call.payload.generationConfig.thinkingConfig.thinkingLevel, thinkingLevel.toUpperCase());
      assert.equal(call.headers['x-goog-api-key'], env.GEMINI_API_KEY);
      const reply = await response.json();
      assert.equal(reply.reply, 'Câu trả lời đầy đủ.');
      assert.equal(reply.thinkingLevel, thinkingLevel);
    }
  }
});

test('default does not force a thinking level', async () => {
  const w = makeWorker();
  assert.equal((await w.send({ prompt: 'Lịch sử?' })).status, 200);
  assert.equal(w.calls[0].payload.generationConfig.thinkingConfig, undefined);
});

test('rejects disabled/arbitrary models and unsupported or malformed efforts before upstream', async () => {
  const w = makeWorker();
  const bodies = [
    { model: '../other' }, { model: {} }, { model: 'unlisted-model' },
    { model: 'gemini-3.5-flash-lite', thinkingLevel: 'xhigh' },
    { model: 'gemini-4-argon', thinkingLevel: 'minimal' },
    { model: 'gemini-3.8-flash', thinkingLevel: null },
    { thinkingLevel: { high: true } }, { thinkingLevel: 'HIGH' }
  ];
  for (const body of bodies) assert.equal((await w.send({ prompt: 'Câu hỏi?', ...body })).status, 400);
  const restricted = { ...env, GEMINI_ALLOWED_MODELS: 'gemini-3.8-flash' };
  assert.equal((await w.send({ prompt: 'Câu hỏi?', model: 'gemini-4-argon' }, restricted)).status, 400);
  const data = await (await w.catalog(restricted)).json();
  assert.equal(data.models.find(m => m.id === 'gemini-4-argon').enabled, false);
  assert.equal(w.calls.length, 0);
});

test('custom default supports chat but does not invent thinking capabilities', async () => {
  const w = makeWorker();
  const config = { ...env, GEMINI_MODEL: 'future-custom-model' };
  assert.equal((await w.send({ prompt: 'Câu hỏi?', thinkingLevel: 'high' }, config)).status, 400);
  assert.equal((await w.send({ prompt: 'Câu hỏi?' }, config)).status, 200);
});

test('configuration, malformed JSON and hostile origins fail without upstream requests', async () => {
  const w = makeWorker();
  assert.equal((await w.catalog({})).status, 503);
  assert.equal((await w.send({ prompt: 'Câu hỏi?' }, {})).status, 500);
  const invalid = await w.worker.fetch(new Request('https://example.test/', { method: 'POST', body: '{' }), env);
  assert.equal(invalid.status, 400);
  for (const origin of ['https://thienchi0506.github.io.attacker.test', 'http://localhost.attacker.test']) {
    assert.equal((await w.worker.fetch(new Request('https://example.test/?action=models', { headers: { Origin: origin } }), env)).status, 403);
  }
  const local = await w.worker.fetch(new Request('https://example.test/?action=models', { headers: { Origin: 'http://localhost:8080' } }), env);
  assert.equal(local.headers.get('Access-Control-Allow-Origin'), 'http://localhost:8080');
  assert.equal(w.calls.length, 0);
});

test('empty, truncated, quota and network failures return honest errors', async () => {
  for (const upstream of [
    () => Response.json({ candidates: [] }),
    () => Response.json({ candidates: [{ finishReason: 'MAX_TOKENS', content: { parts: [{ text: 'Cut off' }] } }] }),
    () => new Response('Quota', { status: 429 }),
    () => { throw new Error('secret-test-error'); }
  ]) {
    const w = makeWorker(upstream);
    const response = await w.send({ prompt: 'Câu hỏi?' });
    assert.ok(response.status >= 500);
    const data = await response.json();
    assert.equal(typeof data.error, 'string');
    assert.equal(JSON.stringify(data).includes('secret-test-error'), false);
  }
});

function makeClient(fetch) {
  class Select {
    constructor() { this.value = ''; this.options = []; this.disabled = true; }
    replaceChildren(...options) { this.options = options; this.value = options[0]?.value || ''; }
    add(option) { this.options.push(option); }
  }
  const elements = {
    'dcls-sq-model': new Select(), 'dcls-sq-thinking': new Select(), 'dcls-sq-model-note': {},
    'dcls-sq-chat-body': { appendChild(element) { this.lastChild = element; } }
  };
  const context = {
    window: { DCLS_SU_QUAN_API_ENDPOINT: 'https://example.test/', location: { href: 'https://web.test/', origin: 'https://web.test' } },
    document: { getElementById: id => elements[id], querySelectorAll: () => [], addEventListener() {}, createElement: () => ({}) },
    Option: class { constructor(text, value) { this.text = text; this.value = value; } },
    URL, AbortController, setTimeout, clearTimeout, fetch
  };
  vm.runInNewContext(clientSource.replace('  // 12. Tự động khởi tạo',
    '  globalThis.clientTest = { taiDanhSachModel, capNhatMucSuyNghi, goiApiServerProxy, themTinNhan, xuLyHoiDapAntigravityRAG, layModelHienTai, layNhanCachHienTai };\n  // 12. Tự động khởi tạo'), context);
  return { elements, window: context.window, context, ...context.clientTest };
}

test('client model list controls efforts; incompatible effort resets; prompt carries both selections', async () => {
  const w = makeWorker();
  let posted;
  const c = makeClient(async (url, init = {}) => {
    if (init.method !== 'POST') return w.catalog();
    posted = JSON.parse(init.body);
    return w.send(posted);
  });
  await c.taiDanhSachModel();
  const models = c.elements['dcls-sq-model'];
  const thinking = c.elements['dcls-sq-thinking'];
  assert.equal(models.options.length, 12);
  models.value = 'gemini-4-neon';
  c.capNhatMucSuyNghi();
  thinking.value = 'xhigh';
  models.value = 'gemini-3.5-flash-lite';
  c.capNhatMucSuyNghi();
  assert.equal(thinking.value, 'minimal');
  assert.equal(thinking.options.some(o => o.value === 'xhigh'), false);
  thinking.value = 'low';
  const reply = await c.goiApiServerProxy('Bối cảnh lịch sử?');
  assert.equal(posted.model, 'gemini-3.5-flash-lite');
  assert.equal(posted.thinkingLevel, 'low');
  assert.equal(reply.plainText, true);
});

test('client falls back cleanly if catalog fails; AI/user HTML and thoughts XSS cannot execute', async () => {
  const c = makeClient(async () => new Response('Old worker', { status: 405 }));
  await c.taiDanhSachModel();
  assert.equal(c.elements['dcls-sq-model'].disabled, false);
  assert.equal(c.elements['dcls-sq-thinking'].disabled, false);
  for (const role of ['user', 'assistant']) {
    c.themTinNhan(role, {
      text: '<img src=x onerror=alert(1)>',
      thoughts: ['<img src=x onerror=alert(2)>'],
      source: '<svg onload=alert(1)>',
      plainText: true
    });
    const html = c.elements['dcls-sq-chat-body'].lastChild.innerHTML;
    assert.equal(html.includes('<img src=x'), false);
    assert.equal(html.includes('<svg onload'), false);
  }
});

test('client ignores a stale catalog when its connection changes during loading', async () => {
  const w = makeWorker();
  let complete;
  const c = makeClient(() => new Promise(resolve => { complete = resolve; }));
  const loading = c.taiDanhSachModel();
  c.window.DCLS_SU_QUAN_API_ENDPOINT = 'https://different.example.test/';
  complete(await w.catalog());
  await loading;
  assert.equal(c.elements['dcls-sq-model'].disabled, false);
  assert.equal(c.elements['dcls-sq-thinking'].disabled, false);
});

test('malformed catalog entries cannot disable otherwise valid options', async () => {
  const w = makeWorker();
  const data = await (await w.catalog()).json();
  data.models.push(null, false, { id: 'bad-entry' });
  const c = makeClient(async () => Response.json(data));
  await c.taiDanhSachModel();
  assert.equal(c.elements['dcls-sq-model'].disabled, false);
  assert.equal(c.elements['dcls-sq-model'].options.length, 12);
});

test('stale restricted catalog never overwrites options after endpoint changes mid-flight', async () => {
  const w = makeWorker();
  const restricted = { ...env, GEMINI_ALLOWED_MODELS: 'gemini-3.8-flash' };
  let complete;
  const c = makeClient(() => new Promise(resolve => { complete = resolve; }));
  const loading = c.taiDanhSachModel();
  c.window.DCLS_SU_QUAN_API_ENDPOINT = 'https://different.example.test/';
  complete(await w.catalog(restricted));
  await loading;
  assert.equal(c.elements['dcls-sq-model'].options.every(o => !o.disabled), true);
});

test('restricted server catalog selects an enabled model and custom zero-level model sends empty thinkingLevel', async () => {
  const w = makeWorker();
  const restricted = { ...env, GEMINI_ALLOWED_MODELS: 'gemini-3.8-flash' };
  const cRestricted = makeClient(async () => w.catalog(restricted));
  await cRestricted.taiDanhSachModel();
  assert.equal(cRestricted.elements['dcls-sq-model'].value, 'gemini-3.8-flash');

  const customCfg = { ...env, GEMINI_MODEL: 'future-custom-model' };
  let posted;
  const cCustom = makeClient(async (url, init = {}) => {
    if (init.method !== 'POST') return w.catalog(customCfg);
    posted = JSON.parse(init.body);
    return w.send(posted, customCfg);
  });
  await cCustom.taiDanhSachModel();
  assert.equal(cCustom.elements['dcls-sq-model'].value, 'future-custom-model');
  assert.equal(cCustom.elements['dcls-sq-thinking'].disabled, true);
  assert.equal(cCustom.elements['dcls-sq-thinking'].value, '');
  const reply = await cCustom.goiApiServerProxy('Câu hỏi lịch sử?');
  assert.equal(posted.model, 'future-custom-model');
  assert.equal(posted.thinkingLevel, '');
  assert.equal(reply.plainText, true);
});

test('worker validates optional persona and oversized Content-Length', async () => {
  const w = makeWorker();
  assert.equal((await w.send({ prompt: 'Câu hỏi?', persona: 'luyen-thi' })).status, 200);
  assert.equal((await w.send({ prompt: 'Câu hỏi?', persona: 'invalid-persona' })).status, 400);
  assert.equal((await w.send({ prompt: 'Câu hỏi?', persona: {} })).status, 400);
  const huge = await w.worker.fetch(new Request('https://example.test/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Content-Length': '99999' },
    body: JSON.stringify({ prompt: 'Câu hỏi?' })
  }), env);
  assert.equal(huge.status, 413);
});

test('live RAG disambiguates multi-hero queries, battle comparisons, and 3D museum treasures', async () => {
  const c = makeClient(async () => new Response('Offline', { status: 503 }));
  c.window.danhSachNhanVat = [
    { id: 'ngo-quyen', ten: 'Ngô Quyền', thoiKy: '898–944', danhHieu: 'Tiền Ngô Vương', cuocDoi: 'Vị vua mở đầu kỷ nguyên độc lập.', suNghiep: 'Đại thắng Bạch Đằng 938.', facts: ['Cắm cọc gỗ lim bịt sắt.'] },
    { id: 'tran-hung-dao', ten: 'Trần Hưng Đạo', thoiKy: '1228–1300', danhHieu: 'Hưng Đạo Đại Vương', cuocDoi: 'Quốc công Tiết chế.', suNghiep: 'Ba lần phá quân Nguyên.', facts: ['Soạn Hịch tướng sĩ.'] },
    { id: 'nguyen-van-bay', ten: 'Nguyễn Văn Bảy', thoiKy: '1936–2019', danhHieu: 'Anh hùng LLVTND', cuocDoi: 'Phi công huyền thoại.', suNghiep: 'Bắn rơi 7 máy bay Mỹ bằng MiG-17.', facts: ['Hạ gục thần sấm F-105 và con ma F-4.'] },
    { id: 'bui-thi-xuan', ten: 'Bùi Thị Xuân', thoiKy: '1752–1802', danhHieu: 'Đô đốc Tây Sơn', cuocDoi: 'Nữ tướng kiệt xuất.', suNghiep: 'Chỉ huy đội tượng binh Tây Sơn.', facts: ['Tinh thông võ nghệ Bình Định.'] },
    { id: 'ho-chi-minh', ten: 'Hồ Chí Minh', thoiKy: '1890–1969', danhHieu: 'Anh hùng giải phóng dân tộc', cuocDoi: 'Lãnh tụ vĩ đại.', suNghiep: 'Đọc Tuyên ngôn Độc lập 2/9/1945.', facts: ['Danh nhân văn hóa thế giới.'] }
  ];
  c.window.DclsMuseum3DTreasury = {
    getTreasures: () => [
      { id: 'trong-dong-ngoc-lu', title: 'Trống đồng Ngọc Lũ', period: 'Thế kỷ IV–III TCN', civilization: 'Văn hóa Đông Sơn', material: 'Đồng thau', dimensions: 'Cao 63cm', location: 'Bảo tàng Lịch sử Quốc gia', narration: 'Đỉnh cao nghệ thuật đúc đồng Đông Sơn.' }
    ]
  };

  const model = c.layModelHienTai();
  const persona = c.layNhanCachHienTai();

  // 1. Battle comparison is NOT hijacked by Ngô Quyền's single-hero biography
  const bd = c.xuLyHoiDapAntigravityRAG('So sánh nghệ thuật quân sự trận Bạch Đằng năm 938 của Ngô Quyền và năm 1288 của Trần Hưng Đạo?', model, 'high', persona);
  assert.ok(bd.text.includes('Đối Chiếu 3 Đại Thắng Thủy Chiến Trên Sông Bạch Đằng'));

  // 2. Campaign query is NOT hijacked by Hồ Chí Minh's personal biography
  const hcm75 = c.xuLyHoiDapAntigravityRAG('Chiến dịch Hồ Chí Minh lịch sử năm 1975 diễn ra như thế nào?', model, 'medium', persona);
  assert.ok(hcm75.text.includes('Tổng Tiến Công Và Nổi Dậy Mùa Xuân 1975'));

  // 3. Multi-hero query includes BOTH Nguyễn Văn Bảy AND Bùi Thị Xuân
  const multi = c.xuLyHoiDapAntigravityRAG('Cuộc đời, sự nghiệp và các fact thú vị về Anh hùng phi công Nguyễn Văn Bảy và Đô đốc Bùi Thị Xuân?', model, 'medium', persona);
  assert.ok(multi.text.includes('Nguyễn Văn Bảy') && multi.text.includes('Bùi Thị Xuân'));

  // 4. 3D Treasure query matches Trống đồng Ngọc Lũ
  const treasure = c.xuLyHoiDapAntigravityRAG('Giá trị khảo cổ của Trống đồng Ngọc Lũ?', model, 'medium', persona);
  assert.ok(treasure.text.includes('Trống đồng Ngọc Lũ') && treasure.text.includes('Bảo Vật 3D'));
});

test('worker aborts oversized chunked POST streams without Content-Length and rejects malformed Content-Length', async () => {
  const w = makeWorker();
  // Malformed Content-Length header -> 400
  const badLen = await w.worker.fetch(new Request('https://example.test/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Content-Length': 'invalid-len' },
    body: JSON.stringify({ prompt: 'Câu hỏi?' })
  }), env);
  assert.equal(badLen.status, 400);

  // Chunked stream > 32KB with NO Content-Length header -> 413 without reading infinite stream
  let pulledChunks = 0;
  const chunkPayload = new TextEncoder().encode('{"prompt":"' + 'A'.repeat(12000));
  const stream = new ReadableStream({
    pull(controller) {
      pulledChunks += 1;
      if (pulledChunks <= 10) {
        controller.enqueue(chunkPayload);
      } else {
        controller.close();
      }
    }
  });
  const chunkedReq = new Request('https://example.test/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: stream,
    duplex: 'half'
  });
  const chunkedRes = await w.worker.fetch(chunkedReq, env);
  assert.equal(chunkedRes.status, 413);
  assert.ok(pulledChunks <= 4, `Expected stream to cancel right after 32KB, pulled ${pulledChunks} chunks`);
  assert.equal(w.calls.length, 0);
});

test('zero-level custom model does not fabricate thinking budget in UI note or telemetry bar', async () => {
  const w = makeWorker();
  const customCfg = { ...env, GEMINI_MODEL: 'future-custom-model' };
  const c = makeClient(async () => w.catalog(customCfg));
  await c.taiDanhSachModel();
  assert.equal(String(c.elements['dcls-sq-model-note'].innerHTML || '').includes('2.048 tokens'), false);
  assert.equal(String(c.elements['dcls-sq-model-note'].innerHTML || '').includes('Mặc định của mô hình'), true);

  c.themTinNhan('assistant', {
    text: 'Phản hồi từ mô hình tùy chỉnh.',
    plainText: true,
    modelName: 'future-custom-model',
    thinkingLevel: '',
    thinkingBudget: 0,
    personaName: 'Sử Gia Hàn Lâm'
  });
  const rendered = c.elements['dcls-sq-chat-body'].lastChild.innerHTML;
  assert.equal(rendered.includes('Tư duy: MẶC ĐỊNH'), true);
  assert.equal(rendered.includes('MEDIUM'), false);
});

test('live RAG prevents false-positive treasure/exam hijacking on battles, SGK lessons, and non-history queries', async () => {
  const c = makeClient(async () => new Response('Offline', { status: 503 }));
  c.window.DclsMuseum3DTreasury = {
    getTreasures: () => [
      { id: 'wd-22', title: 'Máy Mật Mã Cơ Điện Tử Enigma (Thế Chiến II)', period: '1918–1945', civilization: 'Thế Chiến II', material: 'Thép & gỗ', dimensions: '34cm', location: 'Bletchley Park', narration: 'Thiết bị mật mã cơ điện tử trong Thế chiến II.' },
      { id: 'wd-20', title: 'Động Cơ Hơi Nước James Watt (Watt Steam Engine)', period: '1776', civilization: 'Cách mạng Công nghiệp Anh', material: 'Gang thép', dimensions: 'Cao 4.5m', location: 'Science Museum London', narration: 'Động lực của cuộc cách mạng công nghiệp lần thứ nhất.' }
    ]
  };
  c.window.DCLS_SGK_MULTIMEDIA_BUNDLE = {
    lessonsById: {
      'su10-cmcn': {
        id: 'su10-cmcn',
        grade: '10',
        web_title: 'Các cuộc cách mạng công nghiệp thời cận đại',
        title: 'Các cuộc cách mạng công nghiệp thời cận đại',
        short_summary: 'Thành tựu tiêu biểu của Cách mạng công nghiệp lần thứ nhất và lần thứ hai.',
        key_pillars: [{ heading: 'Cách mạng công nghiệp lần 1 & 2', detail: 'Máy hơi nước James Watt, điện năng, động cơ đốt trong.' }]
      }
    }
  };
  c.window.KHO_DE_TONG_HOP_EXAMS = [
    {
      title: 'Lịch sử 11 · Biển Đông',
      part1: [{ q: 'Sự kiện Gạc Ma ngày 14-3-1988 diễn ra như thế nào trên quần đảo Trường Sa?', explain: 'Bảo vệ chủ quyền biển đảo Tổ quốc năm 1988.' }]
    }
  ];

  const model = c.layModelHienTai();
  const persona = c.layNhanCachHienTai();

  // Ngọc Hồi – Đống Đa 1789 must NOT match WWII Enigma Machine
  const nhdd = c.xuLyHoiDapAntigravityRAG('Chiến thắng Ngọc Hồi – Đống Đa năm 1789 diễn ra như thế nào?', model, 'medium', persona);
  assert.equal(nhdd.text.includes('Enigma'), false);
  assert.equal(nhdd.text.includes('Ngọc Hồi – Đống Đa'), true);

  // Rạch Gầm – Xoài Mút 1785 must NOT match Gạc Ma 1988
  const rgxm = c.xuLyHoiDapAntigravityRAG('Chiến thắng Rạch Gầm – Xoài Mút năm 1785 diễn ra như thế nào?', model, 'medium', persona);
  assert.equal(rgxm.text.includes('Gạc Ma'), false);
  assert.equal(rgxm.text.includes('Rạch Gầm – Xoài Mút'), true);

  // Industrial Revolutions 1 & 2 must match SGK Lesson 10 rather than single Steam Engine 3D artifact
  const cmcn = c.xuLyHoiDapAntigravityRAG('Cách mạng công nghiệp lần thứ nhất và lần thứ hai có thành tựu gì?', model, 'medium', persona);
  assert.equal(cmcn.text.includes('Chuyên Khảo SGK Lịch Sử Khối 10'), true);

  // Out-of-scope weather/math queries must NOT hallucinate Gạc Ma or historical citations
  for (const nonHist of ['Hôm nay thời tiết thế nào?', 'Giải phương trình bậc hai giúp tôi với?']) {
    const out = c.xuLyHoiDapAntigravityRAG(nonHist, model, 'medium', persona);
    assert.equal(out.text.includes('Gạc Ma'), false);
    assert.equal(out.text.includes('Phạm Vi Học Thuật Của Sử Quan Ảo'), true);
  }
});
