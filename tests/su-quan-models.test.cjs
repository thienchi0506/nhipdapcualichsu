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
