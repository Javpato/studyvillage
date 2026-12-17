import {describe,expect,it} from 'vitest';
import {newNotebook,copyPage,parseBackup} from '../../packages/documents/src/model';
import {applyNotebookEdit,notebookEdit} from '../../packages/documents/src/notebook-edits';
import {regionBetween,selectionRegion,studySchema,tapeAt,type StudyCard} from '../../packages/documents/src/study';

const region={x:20,y:30,width:50,height:60};
const card:StudyCard={id:crypto.randomUUID(),kind:'tape',region,prompt:''};
describe('notebook visual practice',()=>{
 it('clips reverse drags and ignores taps and off-page rectangles',()=>{
  expect(regionBetween({x:70,y:90},{x:20,y:30})).toEqual(region);
  expect(regionBetween({x:-5,y:1000},{x:800,y:1050})).toEqual({x:0,y:1000,width:768,height:24});
  expect(regionBetween(region,region)).toBeNull();
  expect(regionBetween({x:-5,y:5},{x:-1,y:15})).toBeNull();
 });
 it('uses the printed area when no editable ink is selected',()=>{
  expect(selectionRegion([], [region,{x:70,y:30},{x:70,y:90}])).toEqual(region);
  expect(selectionRegion([],[])).toBeNull();
  expect(tapeAt([card,{...card,kind:'selection'}],region)).toBe(card);
  expect(tapeAt([card],{x:100,y:100})).toBeUndefined();
 });
 it('preserves legacy pages, cards and independent duplicates in backups',()=>{
  const book=newNotebook('Atlas');
  expect(parseBackup(JSON.stringify(book))).toEqual(book);
  book.pages[0].study=[card];
  book.pages.push(copyPage(book.pages[0]));
  expect(book.pages[1].study![0].id).not.toBe(card.id);
  expect(parseBackup(JSON.stringify(book))).toEqual(book);
 });
 it('rejects invalid bounds, oversized prompts and duplicate identifiers',()=>{
  for(const entry of [{...card,region:{...region,width:760}},{...card,prompt:'x'.repeat(161)}])
   expect(studySchema.safeParse([entry]).success).toBe(false);
  expect(studySchema.safeParse([card,card]).success).toBe(false);
 });
 it('merges study changes with concurrent page text edits',()=>{
  const before=newNotebook('Anatomy'),after=structuredClone(before),current=structuredClone(before);
  after.pages[0].study=[card];current.pages[0].text='Cell';
  const merged=applyNotebookEdit(current,notebookEdit(before,after));
  expect(merged.pages[0]).toMatchObject({study:[card],text:'Cell'});
 });
});
