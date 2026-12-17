import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkPlan} from '../check-development-plan.mjs';
const a = {id:'a',objective:'Draw trees',owner:'art',paths:['trees'],status:'active',acceptance:['inspect scene'],priority:2,depends:[]};
const b = {...a,id:'b',owner:'ui',paths:['trees-old'],priority:1};
for (const [name,change,error] of [
  ['duplicate',{id:'a'},/Duplicate/],
  ['unknown',{depends:['x']},/unknown/],
  ['cycle',{depends:['b']},/cycle/],
  ['wait',{depends:['a']},/unfinished/],
  ['alias',{paths:['trees/../a']},/literal/],
  ['overlap',{paths:['Trees/oak.png']},/Overlapping/],
  ['missing evidence',{status:'verified',reviewer:'art'},/evidence/],
  ['self review',{status:'verified',reviewer:'ui',evidence:'ok'},/reviewer/],
  ['case alias',{status:'verified',reviewer:'UI',evidence:'ok'},/reviewer/],
  ['blocked',{status:'blocked'},/reason/]
]) test(name,()=>assert.throws(()=>checkPlan([a,{...b,...change}]),error));
test('different folders and ordered readiness',()=>{
  assert.deepEqual(checkPlan([a,b]),[]);
  assert.deepEqual(checkPlan([a,{...b,status:'planned',depends:['a']}]),[]);
  assert.deepEqual(checkPlan([{...a,status:'ready'},{...b,status:'planned'}]).map(t=>t.id),['b','a']);
});
