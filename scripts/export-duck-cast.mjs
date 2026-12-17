// Render only the existing human assets with the live wardrobe painter.
import { build } from 'vite';
import { chromium } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const [bundle] = await build({
  configFile: false, publicDir: false, logLevel: 'error',
  build: {
    write: false,
    lib: {
      entry: fileURLToPath(new URL('../app/src/assets/pixel-cast/humans.ts', import.meta.url)),
      name: 'cast', formats: ['iife'],
    },
  },
});
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome' });
try {
  const page = await browser.newPage();
  await page.addScriptTag({ content: bundle.output[0].code });
  const files = await page.evaluate(() => {
    const png = canvas => canvas.toDataURL().split(',')[1];
    const files = { 'avatar-template': png(cast.humanSheet({})) };
    for (const [name, look] of Object.entries(cast.CAST_PRESETS)) {
      const sheet = cast.humanSheet(look);
      files[name + '-sheet'] = png(sheet);
      if (name.startsWith('guide-')) {
        const icon = document.createElement('canvas');
        icon.width = icon.height = 64;
        icon.getContext('2d').drawImage(sheet, 0, 0);
        files[name] = png(icon);
      }
    }
    files.guide = files['guide-study'];
    for(const hat of ['cap','beret']){
      const sheet=document.createElement('canvas');sheet.width=32;sheet.height=96;
      const ctx=sheet.getContext('2d');
      for(const [row,view] of ['down','right','up'].entries()){
        cast.paintDuck(ctx,hat,view,row*32,'#ff00ff','#800080');
      }
      files['hat-'+hat]=png(sheet);
    }
    return files;
  });
  for (const [name, data] of Object.entries(files)) {
    const url = new URL('../app/public/sprites/' + name + '.png', import.meta.url);
    const bytes = Buffer.from(data, 'base64');
    if (process.argv.includes('--check')) {
      if (!bytes.equals(await readFile(url))) throw new Error('Cast export differs: ' + name);
    } else await writeFile(url, bytes);
  }
} finally {
  await browser.close();
}
