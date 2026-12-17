import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const dir = new URL('../app/public/sprites/',import.meta.url);
const assets = JSON.parse(readFileSync(new URL('manifest.json',dir)));
for (const key of ['avatar-template','protagonist-sheet','heroine-sheet',...['study','wolves','drawing','tetris','ollama'].map(id=>'guide-'+id+'-sheet')])
  assert.deepEqual([assets[key]?.width,assets[key]?.height],[192,256],key);
for (const [key,{file,width,height}] of Object.entries(assets)) {
  assert.match(file,/^[a-z0-9_-]+\.png$/,key);
  const png = readFileSync(new URL(file,dir));
  assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a',key);
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[width,height],key);
}
console.log(Object.keys(assets).length,'PNG headers and dimensions checked');
