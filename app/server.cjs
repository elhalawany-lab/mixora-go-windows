// MixOra Go - tiny local web server (no dependencies, Node 12+).
// Serves this folder on http://localhost:8620 so the app keeps the same
// address (and the same saved data) every time. Writes a log file.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = __dirname;
const BASE = Number(process.env.MIXORA_PORT || 8620);
const LOGDIR = path.join(process.env.APPDATA || path.join(os.homedir(), '.config'), 'MixOra Go', 'logs');
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webmanifest': 'application/manifest+json', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
function log(m) {
  const line = new Date().toISOString() + ' ' + m;
  console.log(line);
  try { fs.mkdirSync(LOGDIR, { recursive: true }); fs.appendFileSync(path.join(LOGDIR, 'server.log'), line + '\n'); } catch (e) {}
}
process.on('uncaughtException', e => { log('UNCAUGHT ' + (e && e.stack)); });
process.on('unhandledRejection', e => { log('UNHANDLED ' + e); });
log('start node=' + process.version + ' root=' + ROOT + ' platform=' + process.platform);
const server = () => http.createServer((req, res) => {
  let p;
  try { p = decodeURIComponent(req.url.split('?')[0]); } catch (e) { res.writeHead(400); return res.end('bad request'); }
  if (p === '/' || p === '\\') p = '/index.html';
  const f = path.normalize(path.join(ROOT, p));
  if (f.indexOf(ROOT) !== 0 || path.basename(f) === 'server.cjs') { res.writeHead(403); return res.end('forbidden'); }
  fs.readFile(f, (err, data) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
});
function tryPort(port) {
  if (port >= BASE + 10) { log('ERROR no free port in ' + BASE + '-' + (BASE + 9)); console.log('Could not find a free port. Close other programs and run again.'); return; }
  const s = server();
  s.once('error', e => { log('port ' + port + ' unavailable: ' + e.code); tryPort(port + 1); });
  s.listen(port, '127.0.0.1', () => {
    const url = 'http://localhost:' + port + '/';
    log('listening ' + url);
    console.log('\n==============================================');
    console.log(' MixOra Go is running:  ' + url);
    console.log(' Keep this window OPEN while you work. Close it to stop.');
    if (port !== BASE) console.log(' NOTE: port ' + BASE + ' was busy, so this address differs from last time.\n The app keeps data per address: use the same address as before to see your old data,\n or restore your backup file from More > Backup.');
    console.log('==============================================\n');
    if (process.env.MIXORA_NO_OPEN !== '1') { try { cp.exec('start "" "' + url + '"', () => {}); } catch (e) { log('open failed ' + e); } }
  });
}
tryPort(BASE);
