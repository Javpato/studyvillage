// Run from the repository root with node app/tests/notebook-study.browser.mjs
import { PDFDocument } from 'pdf-lib';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import assert from 'node:assert/strict';
const server=await createServer({configFile:false,server:{host:'127.0.0.1',port:0},optimizeDeps:{include:['zod','@tauri-apps/api/core','pdf-lib','pdfjs-dist/legacy/build/pdf.mjs']}});
let browser;
try{
 await server.listen();
 browser=await chromium.launch();
 const page=await browser.newPage();
 page.setDefaultTimeout(4000);
 page.on('pageerror',console.error);
 await page.route('**/study-test',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}));
 async function open(){
  await page.goto(server.resolvedUrls.local[0]+'study-test');
  await page.evaluate(async()=>{
   localStorage.setItem('studyvillage-language','en');
   const {NotebookPanel}=await import('/app/src/notebooks/panel.ts');
   window.panel=new NotebookPanel();await panel.open();
  });
 }
 await open();
 const tool=page.locator('.sv-ink-tool-picker select');
 const box=await page.locator('.sv-ink-input').boundingBox();
 const move=(x,y)=>page.mouse.move(box.x+x*box.width/768,box.y+y*box.height/1024);
 async function draw(points){
  await move(...points[0]);await page.mouse.down();
  for(const p of points.slice(1))await move(...p);
  await page.mouse.up();
 }
 const masked=()=>page.locator('.sv-ink-input').evaluate(c=>c.getContext('2d').getImageData(110*c.width/768,110*c.height/1024,1,1).data[3]);
 await tool.selectOption('tape');await draw([[100,100],[200,160]]);
 assert.equal(await masked(),255);
 await draw([[110,110]]);assert.equal(await masked(),0);
 await tool.selectOption('pen');await draw([[260,220],[300,250]]);
 await tool.selectOption('select');await draw([[240,210],[320,210],[320,270],[240,270],[240,210]]);
 const options=()=>page.locator('.sv-ink-header button').nth(1).click();
 await options();
 await page.getByLabel('Optional question').fill('Slope?');
 await page.getByText('Create card from lasso').click();
 await page.evaluate(()=>panel.flushCompanion());
 await open();assert.equal(await masked(),255);
 await options();await page.getByText('Practice this page (2)').click();
 const image=()=>page.locator('.sv-study-review canvas').evaluate(c=>c.toDataURL());
 const front=await image();await page.getByText('Reveal',{exact:true}).click();
 assert.notEqual(await image(),front);
 await page.getByText('Next',{exact:true}).click();
 await page.getByText('Slope?').waitFor();
 await page.getByText('Reveal',{exact:true}).waitFor();
 await page.getByText('Delete card').click();
 await page.getByText('Delete card').click();
 await page.getByText('Practice this page (0)').waitFor();
 await page.keyboard.press('Escape');
 await page.locator('.sv-ink-toolbar button').first().click();
 assert.equal(await masked(),255);
 await page.evaluate(()=>panel.flushCompanion());
 const doc=await PDFDocument.create();
 doc.addPage([768,1024]).drawRectangle({x:105,y:880,width:80,height:30});
 await page.locator('input[accept="application/pdf"]').setInputFiles({
  name:'diagram.pdf',mimeType:'application/pdf',buffer:Buffer.from(await doc.save())
 });
 await page.waitForFunction(()=>{
  const c=document.querySelector('.sv-notebook-paper canvas');
  return c.getContext('2d').getImageData(120*c.width/768,120*c.height/1024,1,1).data[0]===0;
 });
 await tool.selectOption('select');
 await draw([[100,100],[200,100],[200,160],[100,160],[100,100]]);
 await options();
 await page.getByText('Create card from lasso').click();
 await page.getByText('Practice this page (1)').click();
 const pixel=()=>page.locator('.sv-study-review canvas').evaluate(c=>c.getContext('2d').getImageData(120,120,1,1).data[0]);
 assert.equal(await pixel(),255);
 await page.getByText('Reveal',{exact:true}).click();
 assert.equal(await pixel(),0);
 await page.locator('.sv-study-review > div').first().getByRole('button').nth(2).click();
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('studyvillage-fsrs-v1')));
 assert.equal(saved.reviews[0].rating,3);
 assert.ok(saved.reviews[0].deckId.startsWith('ink:'));
 console.log('Notebook study browser checks passed');
}finally{await browser?.close();await server.close();}
