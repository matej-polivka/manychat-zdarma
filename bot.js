// ManyChat zdarma: komentář se slovem pod IG/FB příspěvkem -> soukromá zpráva s odkazem.
// Node 18+, žádné balíčky. Nastavení v .env, pravidla v rules.json.
const http = require('http'), fs = require('fs'), crypto = require('crypto');

// .env bez knihovny
for (const l of (fs.existsSync('.env') ? fs.readFileSync('.env', 'utf8') : '').split('\n')) {
  const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}
const { PAGE_TOKEN, PAGE_ID, IG_ID, APP_SECRET, VERIFY_TOKEN, PORT = 3000 } = process.env;
const API = 'https://graph.facebook.com/v21.0';
const rules = () => JSON.parse(fs.readFileSync('rules.json', 'utf8'));
const seen = new Set();   // ponytail: paměť jen v RAM, po restartu může přijít duplicitní odpověď na starý webhook

// slovo v komentáři: celé slovo, bez ohledu na velikost písmen a diakritiku
const norm = s => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toUpperCase();
const hasKw = (kw, text) => new RegExp(`(^|[^A-Z0-9])${norm(kw)}([^A-Z0-9]|$)`).test(norm(text));
const match = (text, postId) => rules().find(r => hasKw(r.keyword, text) && (!r.posts || !r.posts.length || r.posts.includes(postId)));

async function call(path, body) {
  const r = await fetch(`${API}/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${PAGE_TOKEN}` }, body: JSON.stringify(body) });
  const j = await r.json(); if (j.error) throw new Error(j.error.message); return j;
}

async function onComment({ net, id, text, fromId, postId }) {
  if (!id || seen.has(id) || fromId === IG_ID || fromId === PAGE_ID) return;   // vlastní komentáře ignorovat
  const r = match(text, postId); if (!r) return;
  seen.add(id);
  // soukromá odpověď na komentář (Meta povolí jen 1 zprávu, dokud člověk neodpoví)
  await call(`${PAGE_ID}/messages`, { recipient: { comment_id: id }, message: { text: `${r.message}\n${r.link}` } });
  if (r.public_reply) await call(net === 'ig' ? `${id}/replies` : `${id}/comments`, { message: r.public_reply });
  console.log(new Date().toISOString(), net, r.keyword, 'odesláno');
}

http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (req.method === 'GET' && u.pathname === '/webhook') {   // ověření webhooku od Mety
    const ok = u.searchParams.get('hub.mode') === 'subscribe' && u.searchParams.get('hub.verify_token') === VERIFY_TOKEN;
    res.writeHead(ok ? 200 : 403); return res.end(ok ? u.searchParams.get('hub.challenge') : 'forbidden');
  }
  if (req.method === 'POST' && u.pathname === '/webhook') {
    let raw = ''; req.on('data', c => raw += c); req.on('end', () => {
      // podpis od Mety: bez něj by kdokoli mohl botovi podstrčit falešný komentář
      const sig = 'sha256=' + crypto.createHmac('sha256', APP_SECRET).update(raw).digest('hex');
      const got = String(req.headers['x-hub-signature-256'] || '');
      if (got.length !== sig.length || !crypto.timingSafeEqual(Buffer.from(got), Buffer.from(sig))) { res.writeHead(403); return res.end(); }
      res.writeHead(200); res.end('ok');
      const body = JSON.parse(raw), net = body.object === 'instagram' ? 'ig' : body.object === 'page' ? 'fb' : null;
      for (const e of body.entry || []) for (const ch of e.changes || []) {
        const v = ch.value || {};
        const c = net === 'ig' && ch.field === 'comments' ? { net, id: v.id, text: v.text, fromId: v.from && v.from.id, postId: v.media && v.media.id }
          : net === 'fb' && ch.field === 'feed' && v.item === 'comment' && v.verb === 'add' ? { net, id: v.comment_id, text: v.message, fromId: v.from && v.from.id, postId: v.post_id } : null;
        if (c) onComment(c).catch(err => console.error('chyba:', err.message));
      }
    }); return;
  }
  res.writeHead(200); res.end('ManyChat zdarma běží');
}).listen(PORT, () => console.log('bot na portu', PORT));

if (process.argv[2] === '--test') {   // node bot.js --test  = kontrola rozpoznání slov bez Mety
  const a = require('assert');
  a(hasKw('BOT', 'bot prosím')); a(hasKw('BOT', 'Chci BOT!')); a(!hasKw('BOT', 'robot')); a(hasKw('ZDARMA', 'zdarma')); a(hasKw('ZDARMA', 'ZDÁRMA'));
  console.log('test ok'); process.exit(0);
}
