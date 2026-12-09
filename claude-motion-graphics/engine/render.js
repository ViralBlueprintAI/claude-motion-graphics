// Claude Motion Graphics renderer
// usage:  node render.js scene.html out.mp4 [seconds=5.5] [fps=60]
// stills: node render.js scene.html stills/name 0 60 "1,3,5"
// Opens the scene in headless Chrome, calls window.drawFrame(t) for every frame,
// screenshots it and pipes the frames into ffmpeg. Frame-exact, so it never stutters.
const http = require('http'), fs = require('fs'), path = require('path');
const {spawn} = require('child_process');
const puppeteer = require('puppeteer');
const ffmpeg = require('ffmpeg-static');
const [,, scene, out, durS, fpsS, stills] = process.argv;
if (!scene || !out) { console.log('usage: node render.js scene.html out.mp4 [seconds] [fps]'); process.exit(1); }
const dur = parseFloat(durS || '5.5'), fps = parseInt(fpsS || '60');
const ROOT = __dirname, SCENE_DIR = path.dirname(path.resolve(scene));
const MIME = {'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'};
// static server: scene folder first, then the engine folder (lib.js, node_modules/three)
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  for (const base of [SCENE_DIR, ROOT]) {
    const f = path.join(base, u);
    if (f.startsWith(base) && fs.existsSync(f) && fs.statSync(f).isFile()) {
      res.writeHead(200, {'Content-Type': MIME[path.extname(f)] || 'application/octet-stream'}); return fs.createReadStream(f).pipe(res);
    }
  }
  res.writeHead(404); res.end();
});
server.listen(0, async () => {
  const port = server.address().port;
  const browser = await puppeteer.launch({headless: 'new', args: ['--hide-scrollbars', '--force-color-profile=srgb', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader']});
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('[scene error]', e.message));
  await page.setViewport({width: 1920, height: 1080, deviceScaleFactor: 1});
  await page.goto(`http://localhost:${port}/${path.basename(scene)}`, {waitUntil: 'networkidle0'});
  await page.waitForFunction('window.ready === true', {timeout: 60000});
  if (stills) {
    fs.mkdirSync(path.dirname(path.resolve(out)), {recursive: true});
    for (const s of stills.split(',')) {
      await page.evaluate(t => window.drawFrame(t), parseFloat(s));
      await page.screenshot({path: `${out}_${s}.jpg`, type: 'jpeg', quality: 90});
      console.log(`still ${out}_${s}.jpg`);
    }
  } else {
    const ff = spawn(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], {stdio: ['pipe', 'inherit', 'inherit']});
    const N = Math.round(dur * fps);
    for (let i = 0; i < N; i++) {
      await page.evaluate(t => window.drawFrame(t), i / fps);
      const buf = await page.screenshot({type: 'jpeg', quality: 95});
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      process.stdout.write(`\rRendering frame ${i + 1}/${N}`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
    console.log(`\nDone: ${out}`);
  }
  await browser.close(); server.close();
});
