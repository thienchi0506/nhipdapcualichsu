// Local preview only. Upstream fetch is replaced entirely; no Google connection.
// Run: node tests/preview-su-quan.cjs. Stop with Ctrl+C.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const env = { GEMINI_MODEL: 'gemini-3.8-flash', GEMINI_API_KEY: 'offline-placeholder' };
const context = {
  Response, URL, AbortSignal, console,
  fetch: async (_url, init) => {
    const settings = JSON.parse(init.body).generationConfig;
    const effort = settings.thinkingConfig?.thinkingLevel || 'MẶC ĐỊNH';
    return Response.json({ candidates: [{ finishReason: 'STOP', content: { parts: [{
      text: `Đây là câu trả lời mẫu để thử giao diện, không phải AI thật.\nMức suy nghĩ nhận được: ${effort}.\nBản thử không gửi câu hỏi hoặc dữ liệu tới Google.`
    }] } }] });
  }
};
vm.runInNewContext(fs.readFileSync(path.join(root, 'serverless/su-quan-proxy.js'), 'utf8')
  .replace('export default {', 'globalThis.worker = {'), context);
const page = `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Bản thử Sử Quan Ảo — dữ liệu mẫu</title><link rel="stylesheet" href="/su-quan-ao.css">
<style>body{margin:0;background:#f5edda;color:#341a0e;font:18px/1.6 system-ui}main{max-width:760px;margin:50px auto;padding:24px}button{padding:12px 20px;border:0;border-radius:10px;background:#6b1b14;color:white;font:inherit;cursor:pointer}strong{color:#8b2418}</style>
</head><body><main><h1>Bản thử Sử Quan Ảo</h1>
<p><strong>Dữ liệu giả lập — không gọi Gemini API.</strong> Câu trả lời chỉ dùng để kiểm tra giao diện.</p>
<ol><li>Bấm mở Sử Quan Ảo.</li><li>Chọn <b>Gemini 4 Argon</b>, mức <b>Cao</b>.</li><li>Nhập một câu hỏi bất kỳ và bấm Vấn Đàm.</li></ol>
<button type="button" onclick="moModalSuQuanAo()">Mở Sử Quan Ảo</button>
<p>Bạn cũng có thể đổi sang Neon để thử mức Rất cao. Khi quay về Argon, mức không hỗ trợ sẽ tự trở về mặc định.</p>
</main><script>window.DCLS_SU_QUAN_API_ENDPOINT='/mock-ai';</script><script src="/su-quan-ao.js"></script></body></html>`;
const server = http.createServer(async (req, res) => {
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    const url = new URL(req.url, base);
    if (url.pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(page);
    }
    if (url.pathname === '/su-quan-ao.js' || url.pathname === '/su-quan-ao.css') {
      const type = url.pathname.endsWith('.js') ? 'application/javascript' : 'text/css';
      res.writeHead(200, { 'Content-Type': `${type}; charset=utf-8` });
      return res.end(fs.readFileSync(path.join(root, url.pathname.slice(1))));
    }
    if (url.pathname !== '/mock-ai') { res.writeHead(404); return res.end(); }
    let body = '';
    for await (const chunk of req) {
      body += chunk;
      if (Buffer.byteLength(body) > 4096) { res.writeHead(413); return res.end(); }
    }
    const request = new Request(url, { method: req.method, headers: { 'Content-Type': 'application/json' },
      ...(req.method === 'POST' ? { body } : {}) });
    const response = await context.worker.fetch(request, env);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(await response.text());
  } catch (_) { res.writeHead(500); res.end('Lỗi bản thử cục bộ.'); }
});
server.listen(0, '127.0.0.1', () => console.log(`Offline preview: http://127.0.0.1:${server.address().port}/`));
