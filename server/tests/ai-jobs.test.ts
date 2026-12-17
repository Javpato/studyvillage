import { expect, it } from 'vitest';
import { ServerOllama } from '../src/ollama';

const batch = {feature:'flashcards' as const,prompt:'batch',images:[]};
const live = {feature:'board' as const,prompt:'live',images:[]};

it.each([false,true])('preempts background inference and honors cancellation during abort (%s)', async cancel => {
 const calls: string[] = [];
 let start!: () => void;
 const started = new Promise<void>(resolve => { start = resolve; });
 const service = new ServerOllama({enabled:true,url:'http://localhost:11434',model:'fixture',features:['board','flashcards']},
  async (url, init) => {
   if(String(url).endsWith('/tags')) return Response.json({models:[{name:'fixture'}]});
   if(String(url).endsWith('/show')) return Response.json({});
   const {prompt} = JSON.parse(String(init?.body));
   calls.push(prompt);
   if(calls.length === 1) {
    start();
    return new Promise((_,reject) => init!.signal!.addEventListener('abort',() => reject(new Error('abort'))));
   }
   const data = prompt === 'live' ? {steps:['One'],hint:'Check'} : {cards:[{question:'Q',answer:'A',difficulty:'easy',tags:[]}]};
   return Response.json({response:JSON.stringify(data)});
  });
 const draft = service.generate('a','draft',batch);
 await started;
 const pending = service.generate('b','live',live);
 service.cancel('b','draft');
 if(cancel) {
  service.cancel('a','draft');
  await expect(draft).rejects.toMatchObject({code:'cancelled'});
 } else await expect(draft).resolves.toHaveProperty('cards');
 await expect(pending).resolves.toHaveProperty('steps');
 expect(calls).toEqual(cancel ? ['batch','live'] : ['batch','live','batch']);
 service.dispose();
});
