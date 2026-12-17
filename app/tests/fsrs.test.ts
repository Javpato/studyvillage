import { describe, expect, it } from 'vitest';
import { AppError } from '../../packages/core/src/errors';
import { StudySchedule, Rating, fsrsStorageKey, fsrsStorageSchema } from '../../packages/runtime/src/study/fsrs';

const now = new Date('2026-01-01T10:00:00Z');
const deck = { id: 'd', cards: ['a','b','c'].map(id => ({
  id, question: id, answer: id, tags: [], topic: 'Test', difficulty: 'easy' as const,
})) };
const v1 = 'studyvillage-flashcard-progress-v1';
const v2 = 'studyvillage-review-v2';
function fixture(decks = [deck]) {
  const data = new Map<string,string>();
  let failed = false;
  const store = {
    getItem: (key:string) => data.get(key) ?? null,
    setItem(key:string, value:string) {
      if (failed) throw new Error('quota');
      data.set(key, value);
    },
  };
  return {
    data, fail: (value:boolean) => { failed = value; },
    open: (id='me') => new StudySchedule(store, id, decks, now),
    saved: () => fsrsStorageSchema.parse(JSON.parse(data.get(fsrsStorageKey)!)),
  };
}

describe('FSRS review', () => {
  it.each([Rating.Again, Rating.Hard, Rating.Good, Rating.Easy] as const)('persists preview %i and resumes at its exact deadline', rating => {
    const f = fixture(), schedule = f.open();
    const due = schedule.preview('d','b',now)[rating].card.due;
    expect(f.data.size).toBe(0);
    schedule.rate('d','b',rating,now);
    expect(f.saved().reviews[0]).toMatchObject({rating, card:{due:due.toISOString(), reps:1}});
    const resumed = f.open();
    expect(resumed.plan(deck,+due-1)).toMatchObject({order:['a','c'], nextDue:+due});
    expect(resumed.plan(deck,+due)).toMatchObject({order:['b','a','c'], due:1, fresh:2});
    resumed.rate('d','b',Rating.Good,due);
    expect(f.saved().reviews[0].card.reps).toBe(2);
  });

  it('orders overdue cards before new cards and isolates learner and deck IDs', () => {
    const f = fixture(), schedule = f.open();
    schedule.rate('d','b',Rating.Good,now);
    schedule.rate('d','c',Rating.Again,now);
    expect(schedule.plan(deck,+now+3600000).order).toEqual(['c','b','a']);
    expect(schedule.plan({...deck,id:'second'},+now).fresh).toBe(3);
    const other = f.open('other');
    expect(other.plan(deck,+now).fresh).toBe(3);
    other.rate('d','b',Rating.Easy,now);
    expect(f.open().plan(deck,+now).fresh).toBe(1);
    expect(f.saved().reviews).toHaveLength(3);
  });

  it('imports valid legacy marks once, prefers v2 and keeps personal v1 marks separate', () => {
    const f = fixture();
    f.data.set(v2,JSON.stringify({'d:a':'mastered','d:b':'review','d:c':'invalid'}));
    f.data.set(v1,JSON.stringify({'local-host':{a:'review_again',c:'review_again'},other:{a:'review_again'}}));
    const originals = [...f.data];
    expect(f.open().plan(deck,+now)).toMatchObject({learned:1,due:2,fresh:0});
    const snapshot = f.data.get(fsrsStorageKey);
    f.open();
    expect(f.data.get(fsrsStorageKey)).toBe(snapshot);
    expect(f.open('other').plan(deck,+now)).toMatchObject({learned:0,due:1,fresh:2});
    expect(f.open('local-host').plan(deck,+now).fresh).toBe(3);
    expect(f.saved().legacyOwner).toBe('me');
    for (const [key,value] of originals) expect(f.data.get(key)).toBe(value);
  });

  it('leaves ambiguous legacy card IDs alone while migrating deck-specific marks', () => {
    const second = {...deck, id:'second'};
    const f = fixture([deck,second]);
    f.data.set(v1,JSON.stringify({me:{a:'mastered'}}));
    f.data.set(v2,JSON.stringify({'second:b':'mastered'}));
    const s = f.open();
    expect(s.plan(deck,+now).fresh).toBe(3);
    expect(s.plan(second,+now).fresh).toBe(2);
    expect(f.saved().reviews).toHaveLength(1);
  });

  it('can retry failed migration and rating without advancing or losing the original', () => {
    const f = fixture();
    f.data.set(v2,'{"d:a":"review"}');
    f.fail(true);
    expect(() => f.open()).toThrow(AppError);
    expect(f.data.has(fsrsStorageKey)).toBe(false);
    f.fail(false);
    const s = f.open();
    f.fail(true);
    expect(() => s.rate('d','a',Rating.Easy,now)).toThrow(AppError);
    expect(s.plan(deck,+now).due).toBe(1);
    f.fail(false);
    s.rate('d','a',Rating.Easy,now);
    expect(f.saved().reviews[0].card.reps).toBe(2);
  });

  it('preserves unreadable or newer snapshots', () => {
    const f = fixture(), stale = f.open();
    f.open('another').rate('d','a',Rating.Good,now);
    expect(() => stale.rate('d','b',Rating.Easy,now)).toThrow(AppError);
    const valid = f.saved();
    const review = valid.reviews[0];
    for (const raw of ['{', JSON.stringify({...valid,version:2}), JSON.stringify({...valid,reviews:[review,review]}),
      JSON.stringify({...valid,reviews:[{...review,card:{...review.card,due:'bad'}}]})]) {
      f.data.set(fsrsStorageKey,raw);
      expect(() => f.open()).toThrow(AppError);
      expect(f.data.get(fsrsStorageKey)).toBe(raw);
    }
  });
});

it('round trips both learners through backup validation and rejects a corrupted schedule',async()=>{
  const {parseBackup}=await import('../../packages/runtime/src/storage/backup');
  const {newLocalData}=await import('../../packages/runtime/src/storage/local-store');
  const f=fixture();
  f.open('first').rate('d','a',Rating.Good,now);
  f.open('second').rate('d','a',Rating.Again,now);
  const raw={format:'studyvillage-backup',version:1,createdAt:1,local:newLocalData(),
    values:Object.fromEntries(f.data),notebooks:{notebooks:[],attachments:[]}};
  const parsed=await parseBackup(JSON.stringify(raw));
  expect(JSON.parse(parsed.values[fsrsStorageKey])).toEqual(f.saved());
  const broken=f.saved();
  broken.reviews[0].card.due='invalid';
  raw.values[fsrsStorageKey]=JSON.stringify(broken);
  await expect(parseBackup(JSON.stringify(raw))).rejects.toThrow();
});
