import { z } from 'zod';
import { inkPath, type Point } from './editing';
import type { InkObject } from './model';

export const studyLimit = 200;
export const regionSchema = z.object({
 x:z.number().nonnegative(), y:z.number().nonnegative(),
 width:z.number().min(4), height:z.number().min(4)
}).refine(r=>r.x+r.width<=768 && r.y+r.height<=1024);
export const studySchema = z.array(z.object({
 id:z.string().uuid(), kind:z.enum(['tape','selection']), region:regionSchema,
 prompt:z.string().max(160)
})).max(studyLimit).refine(cards=>new Set(cards.map(card=>card.id)).size===cards.length);
export type StudyCard = z.infer<typeof studySchema>[number];
export type Region = StudyCard['region'];

export function regionBetween(a:Point,b:Point):Region|null {
 if(![a.x,a.y,b.x,b.y].every(Number.isFinite))return null;
 const x=Math.max(0,Math.floor(Math.min(a.x,b.x))),y=Math.max(0,Math.floor(Math.min(a.y,b.y)));
 const width=Math.min(768,Math.ceil(Math.max(a.x,b.x)))-x;
 const height=Math.min(1024,Math.ceil(Math.max(a.y,b.y)))-y;
 return width>=4 && height>=4 ? {x,y,width,height} : null;
}

// A lasso over a printed diagram may contain no editable strokes.
export function selectionRegion(ink:InkObject[],lasso:Point[]):Region|null {
 let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
 function include(p:Point,pad:number){
  left=Math.min(left,p.x-pad);top=Math.min(top,p.y-pad);
  right=Math.max(right,p.x+pad);bottom=Math.max(bottom,p.y+pad);
 }
 if(ink.length){
  for(const stroke of ink)for(const p of inkPath(stroke))include(p,stroke.width+3);
 }else if(lasso.length>=3)for(const p of lasso)include(p,0);
 return regionBetween({x:left,y:top},{x:right,y:bottom});
}

export function tapeAt(cards:StudyCard[],point:Point){
 return [...cards].reverse().find(({kind,region:r})=>kind==='tape' && point.x>=r.x && point.x<=r.x+r.width && point.y>=r.y && point.y<=r.y+r.height);
}
