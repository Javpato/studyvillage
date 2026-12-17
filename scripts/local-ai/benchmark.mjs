// Run from the repository root with a local Ollama server already running.
// Exercise the same provider, prompts, validation and timeouts used by the desktop UI.
import {rolldown} from 'rolldown';
import {strict as assert} from 'node:assert';
const model=process.argv[2];
assert.match(model??'',/^qwen3\.5:(4b|9b)$/);
const bundle=await rolldown({input:'packages/runtime/src/ai/local-ollama.ts',platform:'node'});
const {output}=await bundle.generate({format:'esm'});
await bundle.close();
const {LocalOllama}=await import('data:text/javascript;base64,'+Buffer.from(output[0].code).toString('base64'));
const store=new Map();
Object.defineProperty(globalThis,'localStorage',{value:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}});
const ai=new LocalOllama(()=>true);
try {
  await ai.detect();
  ai.setDefaultModel(model);
  const source='The capital of France is Paris. The capital of Italy is Rome.';
  for(const feature of ['flashcards','quizzes']){
    ai.setFeature(feature,true);
    const start=Date.now();
    await ai.verify(feature);
    console.log(model,feature,'verification ms',Date.now()-start);
    const then=Date.now();
    const [item]=feature==='flashcards'?await ai.cards(source,1,'en'):await ai.questions(source,1,'en');
    console.log('draft ms',Date.now()-then,item);
    const question=item.question??item.text,answer=item.answer??item.choices[item.correctChoice];
    assert.ok([['france','paris'],['italy','rome']].some(([country,city])=>(question+' '+answer).toLowerCase().includes(country)&&answer.toLowerCase().includes(city)));
  }
} catch(e) {console.error(e.message,e.code);process.exitCode=1;}
finally{ai.dispose();}
