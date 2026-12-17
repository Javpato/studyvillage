// Render only the existing human assets with the live wardrobe painter.
import { build } from 'vite';
import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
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
      const colors={...cast.duckColors[hat],...cast.billColors,o:'#302c40',A:'#ff00ff',a:'#800080'};
      for(const [row,view] of ['down','right','up'].entries()){
        const grid=(rows,x,y)=>rows.forEach((line,j)=>[...line].forEach((key,i)=>{
          if(colors[key]){ctx.fillStyle=colors[key];ctx.fillRect(x+i,row*32+y+j,1,1);}
        }));
        grid(cast.duck[view],6,1);
        if(hat==='beret')grid(cast.bow,view==='up'?20:6,2);
        else grid(cast.tuft,10,1);
      }
      files['hat-'+hat]=png(sheet);
    }
    return files;
  });
  for (const [name, data] of Object.entries(files)) {
    await writeFile(new URL('../app/public/sprites/' + name + '.png', import.meta.url), Buffer.from(data, 'base64'));
  }
} finally {
  await browser.close();
}
