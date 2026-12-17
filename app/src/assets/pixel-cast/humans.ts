import {sprite} from '../sprite-catalog';
import {duck, duckColors, billColors, bow, tuft, starterHeadwear} from './duck';
import {heads,bodies,hairParts,hats,clothes,jackets,glasses} from './grids';
import {normalizeAppearance,type AvatarAppearance} from '../appearance';
type Direction='down'|'left'|'right'|'up';
function shade(color:string,amount:number):string{const n=parseInt(color.slice(1),16);return '#'+[16,8,0].map(shift=>Math.max(0,Math.min(255,((n>>shift)&255)+amount)).toString(16).padStart(2,'0')).join('');}
/** All geometry is authored on the logical grid; composition only swaps material ramps/parts. */
const layerCache = new WeakMap<HTMLImageElement,ImageData>();
// Source layers use magenta for the wardrobe dye and dark magenta for its shade.
function headwearLayer(ctx:CanvasRenderingContext2D,hat:string,view:string,bob:number,colors:Record<string,string>) {
 const image=sprite('hat-'+hat);
 if(!image || image.naturalWidth!==32 || image.naturalHeight!==96)return false;
 let pixels=layerCache.get(image);
 if(!pixels){
   const buffer=document.createElement('canvas');buffer.width=32;buffer.height=96;
   const source=buffer.getContext('2d')!;source.drawImage(image,0,0);
   pixels=source.getImageData(0,0,32,96);layerCache.set(image,pixels);
 }
 const offset=['down','right','up'].indexOf(view)*4096;
 const data=pixels.data;
 for(let j=0;j<1024;j++){
   const k=offset+j*4;
   if(!data[k+3])continue;
   const r=data[k],g=data[k+1],b=data[k+2];
   ctx.fillStyle=g===0 && r===b && (r===255||r===128) ? colors[r===255?'A':'a'] : `rgba(${r},${g},${b},${data[k+3]/255})`;
   ctx.fillRect(j%32,Math.floor(j/32)+bob,1,1);
 }
 return true;
}
// The exporter uses this same painter with the two dye marker colors.
export function paintDuck(ctx:CanvasRenderingContext2D,hat:keyof typeof duckColors,view:keyof typeof duck,bob:number,A:string,a:string){
 const colors:Record<string,string>={...duckColors[hat],...billColors,o:'#392e41',A,a};
 const stamp=(rows:readonly string[],x:number,y:number)=>rows.forEach((row,j)=>[...row].forEach((key,i)=>{
   if(key==='.')return;
   ctx.fillStyle=colors[key];
   ctx.fillRect(x+i,y+j+bob,1,1);
 }));
 stamp(duck[view],6,1);
 if(hat==='beret')stamp(bow,view==='up'?20:6,2);
 else stamp(tuft,10,1);
}
export function paintHuman(ctx:CanvasRenderingContext2D,look:AvatarAppearance,direction:Direction,step=0):void{
 const side=direction==='left'||direction==='right',view=side?'right':direction;
 const palette:Record<string,string>={o:'#392e41',d:'#623f42',w:'#df9e64',r:'#ed887a',e:'#855544',m:'#a96643',
 I:shade(look.hairColor,38),K:shade(look.jacketColor,32),V:shade(look.headwearColor,36),
 H:look.hairColor,h:shade(look.hairColor,-25),S:look.skinTone,s:shade(look.skinTone,-29),T:look.outfitColor??'#418d8a',L:shade(look.outfitColor??'#418d8a',28),t:shade(look.outfitColor??'#418d8a',-30),P:look.pantsColor,p:shade(look.pantsColor,-25),W:'#fff0d1',A:look.headwearColor,a:shade(look.headwearColor,-30),J:look.jacketColor,j:shade(look.jacketColor,-25)};
 const grid=(rows:readonly string[],x:number,y:number)=>rows.forEach((row,dy)=>[...row].forEach((key,dx)=>{if(palette[key]){ctx.fillStyle=palette[key];ctx.fillRect(x+dx,y+dy,1,1);}}));
 ctx.save();if(direction==='left'){ctx.translate(32,0);ctx.scale(-1,1);}
 const bob=step? -1:0;
 grid(bodies[view].slice(0,9),9,15+bob);
 if(step)grid([bodies[view][8]],9,23);
 // Feet exchange contact poses, keeping a stationary ground pivot.
 grid(bodies[view].slice(9).map(r=>r.slice(0,7)),9,24-(step===2?1:0));
 grid(bodies[view].slice(9).map(r=>r.slice(7)),16,24-(step===1?1:0));
 if(!side){
   if(view==='down'||look.outfit==='sporty')grid(clothes[look.outfit]??[],9,17+bob);
   if(view==='up'&&look.outfit==='overalls')grid(['Pp....pP','.Pp..pP.','..PppP..','...PP...','..PppP..','pPPPPPPp','pPPppPPp'],12,17+bob);
   if(view==='up'&&look.outfit==='dress')grid(clothes.dress.slice(3),9,20+bob);
   if(view==='up'&&look.outfit==='hoodie')grid(['tttttttt','tLLTTTTt','.tTTTTt.','..tttt..'],12,17+bob);
   if(view==='up'&&look.outfit==='suit')grid(['tWWWWWWt','tLTTTTTt','tLTTTTTt','tTTTtTTt','tTTTtTTt','tttttttt','ttt..ttt'],12,17+bob);
   if(view==='up'&&look.jacket!=='none'){
     grid(['..jj......jj..','.jKKJJJJJJJJj.','jKKJJJJJJJJJjj','jJJjKJJJJJjJjj','jjjjJJJJJJjjjj','...jJJJjJJj...','...jJJJjJJj...','...jjj..jjj...'],9,16+bob);
     if(look.jacket==='coat')grid(['jKJJjJJJJj','jJJJjJJJjj','jjjjjjjjjj'],11,23+bob);
   }
   if(view==='down')grid(jackets[look.jacket]??[],9,16+bob);
 } else {
   const profile={
     casual:[], overalls:['......Pp','......wp','p....pPp','p....PPp','p....PPp','pPPPPPPp'],
     hoodie:['tttt','tLLTt','tTTt','ttt'], suit:['......WW','......TW','......td'],
     sporty:['.WW...W','.WW...W','......W'],dress:['.tttttt.','oLTTtTTt','oWWWWwwo','.oooooo.']
   };
   grid(profile[look.outfit],12,(look.outfit==='dress'?21:17)+bob);
   if(look.jacket!=='none'){
     grid(['KKJJJJJW','JKKJjJJW','jJJJJjJj','jwwwwjJd','j....jJj','jjjjjjjj'],12,17+bob);
     if(look.jacket==='coat')grid(['jJJJJJJj','jjjjjjjj'],12,23+bob);
   }
 }
 const long=look.hairStyle==='long'||look.body==='feminine'&&look.hairStyle==='short';
 if(long&&!side)grid(hairParts.long,7,11+bob);
 if(look.hairStyle==='ponytail')grid(hairParts.ponytail,side?3:21,8+bob);
 const hat=look.headwear==='none'&&look.hairStyle==='beanie'?'beanie':look.headwear;
 const isDuck = hat==='cap'||hat==='beret';
 if(look.hairStyle==='bun')grid(hairParts.bun,side?3:21,isDuck?6+bob:1+bob);
 grid(heads[view],7,2+bob);
 if(long&&view==='up')grid(hairParts.cascade,8,13+bob);
 if(long&&side)grid(hairParts.lock,7,13+bob);
 if(look.hairStyle==='curly'||look.hairStyle==='spiky'){
   const part=look.hairStyle==='curly'?hairParts.curl:hairParts.tips;
   grid(part,6,9+bob);
   if(!side)grid(part.map(row=>[...row].reverse().join('')),22,9+bob);
   if(!isDuck)grid(hairParts[look.hairStyle],7,1+bob);
 }
 if(!headwearLayer(ctx,hat,view,bob,palette)){
   if(isDuck)paintDuck(ctx,hat,view,bob,palette.A,palette.a);
   else grid(hats[hat]??[],7,1+bob);
 }
 if(direction!=='up'){
   const frames=glasses[look.eyewear]??[];
   grid(side?frames.map(row=>row.slice(-5)):frames,side?18:10,10+bob);
 }
 if(look.accessory==='headphones'){
   palette.A=look.headphonesColor;palette.a=shade(look.headphonesColor,-28);
   if(hat==='none')grid(['...oooooooooo...','..oAAAAAAAAAAo..','.oAooooooooooAo.','oAo..........oAo','oao..........oao','oao..........oao','oao..........oao'],8,4+bob);
   const pad=['.oo.','oAAo','oWAo','oAao','.oo.'];
   grid(pad,side?11:6,10+bob);
   if(!side)grid(pad,22,10+bob);
 }
 ctx.restore();
}
export function humanSheet(input:Partial<AvatarAppearance>,color='#418d8a'):HTMLCanvasElement{
 // A missing look (including the template export) is a new avatar.
 // Never infer a hat from a saved look, even if it predates headwear.
 const look=normalizeAppearance(Object.keys(input).length ? input : {headwear:starterHeadwear});look.outfitColor??=color;
 const logical=document.createElement('canvas');logical.width=96;logical.height=128;const c=logical.getContext('2d')!;
 for(const [row,direction]of (['down','left','right','up'] as const).entries())for(let col=0;col<3;col++){c.save();c.translate(col*32,row*32);paintHuman(c,look,direction,col);c.restore();}
 const out=document.createElement('canvas');out.width=192;out.height=256;const ctx=out.getContext('2d')!;ctx.imageSmoothingEnabled=false;ctx.drawImage(logical,0,0,192,256);return out;
}
export const CAST_PRESETS:Record<string,Partial<AvatarAppearance>>={
 protagonist:{headwear:'cap',headwearColor:'#4f9990',outfitColor:'#e9bd65',outfit:'overalls',pantsColor:'#536681',hairColor:'#65505a'},
 heroine:{body:'feminine',hairStyle:'ponytail',headwear:'beret',headwearColor:'#b85d79',outfitColor:'#7b9b8d',outfit:'hoodie',hairColor:'#554157'},
 'guide-wolves':{headwear:'beret',headwearColor:'#765e8b',hairStyle:'curly',hairColor:'#e3d6bb',outfit:'suit',outfitColor:'#765e8b',eyewear:'round',skinTone:'#b97f60'},
 'guide-drawing':{body:'feminine',hairStyle:'bun',headwear:'beret',headwearColor:'#db9c54',outfit:'overalls',outfitColor:'#b86c78',pantsColor:'#617d91'},
 'guide-tetris':{headwear:'cap',headwearColor:'#638eaf',hairStyle:'spiky',hairColor:'#765348',outfit:'sporty',outfitColor:'#638eaf',accessory:'headphones',headphonesColor:'#d49b62'},
 'guide-ollama':{headwear:'cap',headwearColor:'#458378',hairStyle:'long',hairColor:'#403649',outfitColor:'#6ca495',jacket:'coat',jacketColor:'#e5cfaa',eyewear:'square',skinTone:'#c89473'},
 'guide-study':{headwear:'beret',headwearColor:'#7e829d',body:'feminine',hairStyle:'ponytail',hairColor:'#956547',outfit:'dress',outfitColor:'#7e829d',jacket:'cardigan',jacketColor:'#dbac6b',eyewear:'round'}
};
