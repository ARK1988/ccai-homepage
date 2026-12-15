const puppeteer = require('puppeteer-core');
const fs = require('fs');
(async () => {
  const out = process.argv[2];
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new' });
  const p = await b.newPage();
  await p.goto('http://localhost:4000/404.html');
  for (const name of ['banner', 'face-detection', 'pose', 'segmentation']) {
    const data = await p.evaluate(async (name) => {
      const v = document.createElement('video'); v.muted = true; v.src = '/videos/' + name + '.mp4';
      await new Promise((r) => v.addEventListener('loadeddata', r, { once: true }));
      v.currentTime = Math.min(1.5, v.duration / 3);
      await new Promise((r) => v.addEventListener('seeked', r, { once: true }));
      const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
      c.getContext('2d').drawImage(v, 0, 0);
      return c.toDataURL('image/png');
    }, name);
    fs.writeFileSync(`${out}/${name}.png`, Buffer.from(data.split(',')[1], 'base64'));
    console.log('poster', name);
  }
  await b.close();
})();
