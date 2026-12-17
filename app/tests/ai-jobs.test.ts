import { expect, it, vi } from 'vitest';
import { LocalOllama } from '../../packages/runtime/src/ai/local-ollama';
import type { FlashcardItem } from '../../packages/core/src/study/library';

const card = (question: string) => ({question, answer:'A', difficulty:'easy', tags:[]});
const status = {features:['flashcards','board','quizzes'] as ('flashcards'|'board'|'quizzes')[], model:'fixture'};
const board = {steps:['One'],hint:'Check'};

it('interrupts only the unfinished batch, ignores late output and resumes after live work', async () => {
 const ai = new LocalOllama(() => false);
 const calls: string[] = [];
 let second!: () => void;
 const started = new Promise<void>(resolve => {second = resolve;});
 ai.setRemote(status, async (input, signal) => {
  calls.push(input.feature);
  expect(input.feature === 'board' || input.prompt.includes('français')).toBe(true);
  if (calls.length === 1) return {cards:['a','b','c','d'].map(card)};
  if (calls.length === 2) {
   second();
   await new Promise(resolve => signal.addEventListener('abort',resolve));
   return {cards:[card('stale')]};
  }
  return input.feature === 'board' ? board : {cards:[card(' A '),card('e')]};
 });
 const progress: number[] = [];
 const draft = ai.cards('private source',5,'fr-FR',{onProgress: items => progress.push(items.length)});
 await started;
 await ai.tutor([], 'help');
 const items = await draft;
 expect(items.map(x => x.question)).toEqual(['a','b','c','d','e']);
 expect(items[0].topic).toBe('Étude');
 expect(progress).toEqual([4,5]);
 expect(calls).toEqual(['flashcards','flashcards','board','flashcards']);
 expect(ai.diagnostics()).toMatchObject({interruptions:1, background:0, last:{result:'ok'}});
 expect(JSON.stringify(ai.diagnostics())).not.toContain('private source');
});

it('resumes a cancelled draft from a validated checkpoint and preserves IDs', async () => {
 const ai = new LocalOllama(() => false);
 let resume: FlashcardItem[] = [];
 const generate = vi.fn(async () => ({cards:[card(resume.length ? 'B' : 'A')]}));
 ai.setRemote(status,generate);
 await expect(ai.cards('source',2,'es',{onProgress: items => {
  resume = items;
  ai.cancel('flashcards');
 }})).rejects.toMatchObject({code:'cancelled'});
 const items = await ai.cards('source',2,'es',{resume});
 expect(items[0]).toEqual(resume[0]);
 expect(items[1].topic).toBe('Estudio');
 await expect(ai.cards('source',2,'es',{resume:[...resume,...resume]})).rejects.toMatchObject({code:'invalid'});
 expect(generate).toHaveBeenCalledTimes(2);
});

it.each([['en-GB','English'],['fr','français'],['es-ES','español']])('generates validated quizzes for %s', async (locale,language) => {
 const ai = new LocalOllama(() => false);
 let prompt = '';
 ai.setRemote(status,async input => {
  prompt = input.prompt;
  return {questions:[{text:'Q',choices:['A','B'],correctChoice:0}]};
 });
 expect(await ai.questions('source',1,locale)).toHaveLength(1);
 expect(prompt).toContain(language);
});

it('drops queued private content when the remote host changes', async () => {
 const ai = new LocalOllama(() => false);
 const next = vi.fn(async () => board);
 ai.setRemote(status, async (_,signal) => {
  await new Promise(resolve => signal.addEventListener('abort',resolve));
  return board;
 });
 const active = ai.tutor([], 'help');
 const queued = ai.cards('private',1);
 expect(ai.diagnostics()).toMatchObject({active:'board',background:1});
 ai.setRemote({...status,model:'other'},next);
 await Promise.all([active, queued].map(p => expect(p).rejects.toMatchObject({code:'cancelled'})));
 expect(next).not.toHaveBeenCalled();
});

it('bounds background work, reserves live capacity and cancels all on dispose', async () => {
 const ai = new LocalOllama(() => false);
 ai.setRemote(status, async (_,signal) => {
  await new Promise(resolve => signal.addEventListener('abort',resolve));
  return board;
 });
 const jobs = Array.from({length:7}, () => ai.cards('source',1));
 await expect(ai.cards('overflow',1)).rejects.toMatchObject({code:'ai-busy'});
 const live = ai.tutor([], 'help');
 expect(ai.diagnostics().live).toBe(1);
 ai.dispose();
 await Promise.all([...jobs,live].map(p => expect(p).rejects.toMatchObject({code:'cancelled'})));
});
