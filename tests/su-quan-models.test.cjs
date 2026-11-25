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

test('catalog exposes nine text models, Argon + High, no key or upstream call', async () => {
  const w = makeWorker();
  const response = await w.catalog();
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.models.length, 9);
  assert.deepEqual(data.models.find(m => m.id === 'gemini-4-argon').levels, ['low', 'medium', 'high']);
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
    { model: 'gemini-4-argon', thinkingLevel: 'xhigh' },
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
    window: { DCLS_SU_QUAN_API_ENDPOINT: 'https://example.test/', location: { href: 'https://web.test/' } },
    document: { getElementById: id => elements[id], addEventListener() {}, createElement: () => ({}) },
    Option: class { constructor(text, value) { this.text = text; this.value = value; } },
    URL, AbortController, setTimeout, clearTimeout, fetch
  };
  vm.runInNewContext(clientSource.replace('  // 10. Tự động khởi tạo',
    '  globalThis.clientTest = { taiDanhSachModel, capNhatMucSuyNghi, goiApiServerProxy, themTinNhan };\n  // 10. Tự động khởi tạo'), context);
  return { elements, window: context.window, ...context.clientTest };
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
  assert.equal(models.options.length, 10);
  models.value = 'gemini-4-neon';
  c.capNhatMucSuyNghi();
  thinking.value = 'xhigh';
  models.value = 'gemini-4-argon';
  c.capNhatMucSuyNghi();
  assert.equal(thinking.value, '');
  assert.equal(thinking.options.some(o => o.value === 'xhigh'), false);
  thinking.value = 'high';
  const reply = await c.goiApiServerProxy('Bối cảnh lịch sử?');
  assert.equal(posted.model, 'gemini-4-argon');
  assert.equal(posted.thinkingLevel, 'high');
  assert.equal(reply.plainText, true);
});

test('client can still use default if catalog fails; AI/user HTML cannot execute', async () => {
  const c = makeClient(async () => new Response('Old worker', { status: 405 }));
  await c.taiDanhSachModel();
  assert.equal(c.elements['dcls-sq-model'].disabled, true);
  assert.equal(c.elements['dcls-sq-thinking'].disabled, true);
  for (const role of ['user', 'assistant']) {
    c.themTinNhan(role, { text: '<img src=x onerror=alert(1)>', source: '<svg onload=alert(1)>', plainText: true });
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
  assert.equal(c.elements['dcls-sq-model'].disabled, true);
  assert.equal(c.elements['dcls-sq-thinking'].disabled, true);
});

test('malformed catalog entries cannot disable otherwise valid options', async () => {
  const w = makeWorker();
  const data = await (await w.catalog()).json();
  data.models.push(null, false, { id: 'bad-entry' });
  const c = makeClient(async () => Response.json(data));
  await c.taiDanhSachModel();
  assert.equal(c.elements['dcls-sq-model'].disabled, false);
  assert.equal(c.elements['dcls-sq-model'].options.length, 10);
});
