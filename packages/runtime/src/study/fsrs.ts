import { createEmptyCard, fsrs, Rating, type Grade } from 'ts-fsrs';
import { z } from 'zod';
import { AppError } from '../../../core/src/errors';
import type { KeyValueStore } from '../../../core/src/storage';
import type { FlashcardDeck } from '../../../core/src/study/library';

export { Rating };
export const fsrsStorageKey = 'studyvillage-fsrs-v1';
const scheduler = fsrs({ enable_fuzz: false });
const learner = z.string().min(1).max(256);
const count = z.int().nonnegative();
const reviewSchema = z.strictObject({
  learnerId: learner, deckId: z.string().min(1).max(80), cardId: z.string().min(1).max(64),
  rating: z.literal([1, 2, 3, 4]),
  card: z.strictObject({
    due: z.iso.datetime(), last_review: z.iso.datetime(),
    stability: z.number().positive(), difficulty: z.number().min(1).max(10),
    scheduled_days: count, learning_steps: count, reps: z.int().positive(), lapses: count,
    state: z.literal([1, 2, 3]),
  }),
});
type Review = z.infer<typeof reviewSchema>;
const idOf = (learnerId: string, deckId: string, cardId: string) => JSON.stringify([learnerId, deckId, cardId]);
export const fsrsStorageSchema = z.strictObject({
  version: z.literal(1), legacyOwner: learner.nullable(), reviews: z.array(reviewSchema),
}).refine(data => new Set(data.reviews.map(r => idOf(r.learnerId, r.deckId, r.cardId))).size === data.reviews.length);

type Deck = Pick<FlashcardDeck, 'id' | 'cards'>;
function legacyMap(raw: unknown): Record<string, unknown> {
  return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw as Record<string, unknown> : {};
}
function readLegacy(store: KeyValueStore, key: string) {
  const raw = store.getItem(key);
  try { return legacyMap(JSON.parse(raw ?? '{}')); } catch { return {}; }
}
function mark(value: unknown) {
  if (value === 'mastered') return Rating.Easy;
  if (value === 'review' || value === 'review_again') return Rating.Again;
}

export class StudySchedule {
  private readonly reviews = new Map<string, Review>();
  private raw: string | null;
  private legacyOwner: string | null;

  constructor(private store: KeyValueStore, readonly learnerId: string, decks: Deck[], now = new Date()) {
    try {
      learner.parse(learnerId);
      this.raw = store.getItem(fsrsStorageKey);
      const data = this.raw === null ? null : fsrsStorageSchema.parse(JSON.parse(this.raw));
      this.legacyOwner = data?.legacyOwner ?? null;
      for (const r of data?.reviews ?? []) this.reviews.set(idOf(r.learnerId, r.deckId, r.cardId), r);
      this.migrate(decks, now);
    } catch { throw new AppError('storage'); }
  }

  private migrate(decks: Deck[], now: Date) {
    const v2 = readLegacy(this.store, 'studyvillage-review-v2');
    const v1 = readLegacy(this.store, 'studyvillage-flashcard-progress-v1');
    const mine = this.learnerId === 'local-host' ? {} : legacyMap(v1[this.learnerId]);
    const local = legacyMap(v1['local-host']);
    const shared = !this.legacyOwner || this.legacyOwner === this.learnerId;
    if (!Object.keys(v1).length && !Object.keys(v2).length) return;
    // v1 stored bare card IDs and v2 joined IDs with a colon. Never guess when
    // either legacy key maps to multiple current cards.
    const counts = new Map<string, number>();
    for (const deck of decks) for (const { id } of deck.cards) {
      for (const key of ['v1:' + id, 'v2:' + deck.id + ':' + id]) counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const before = this.reviews.size;
    for (const deck of decks) for (const { id } of deck.cards) {
      const key = idOf(this.learnerId, deck.id, id);
      if (this.reviews.has(key)) continue;
      const pair = deck.id + ':' + id;
      const recent = shared && counts.get('v2:' + pair) === 1 ? mark(v2[pair]) : undefined;
      const unique = counts.get('v1:' + id) === 1;
      const personal = unique ? mark(mine[id]) : undefined;
      const fallback = shared && unique ? mark(local[id]) : undefined;
      const rating = recent ?? personal ?? fallback;
      if (!rating) continue;
      if (recent || !personal) this.legacyOwner = this.learnerId;
      // Old marks have no timestamp. Seed one observation and keep pending cards due immediately.
      const review = this.next(deck.id, id, rating, now);
      if (rating === Rating.Again) review.card.due = now.toISOString();
      this.reviews.set(key, review);
    }
    if (this.reviews.size !== before) this.save(this.reviews);
  }

  private save(reviews: Map<string, Review>) {
    const raw = JSON.stringify({ version: 1, legacyOwner: this.legacyOwner, reviews: [...reviews.values()] });
    // Avoid replacing a newer snapshot after a restore or a review in another tab.
    if (this.store.getItem(fsrsStorageKey) !== this.raw) throw new AppError('storage');
    this.store.setItem(fsrsStorageKey, raw);
    this.raw = raw;
  }

  private get(deckId: string, cardId: string) {
    return this.reviews.get(idOf(this.learnerId, deckId, cardId));
  }

  plan(deck: Deck, now = Date.now()) {
    const due: { id: string; time: number }[] = [];
    const fresh: string[] = [];
    let learned = 0, nextDue = Infinity;
    for (const { id } of deck.cards) {
      const review = this.get(deck.id, id);
      if (!review) { fresh.push(id); continue; }
      if (review.rating >= Rating.Good) learned++;
      const time = Date.parse(review.card.due);
      if (time <= now) due.push({ id, time });
      else nextDue = Math.min(nextDue, time);
    }
    due.sort((a, b) => a.time - b.time);
    return { order: [...due.map(item => item.id), ...fresh], due: due.length, fresh: fresh.length,
      learned, nextDue: Number.isFinite(nextDue) ? nextDue : null };
  }

  private input(deckId: string, cardId: string, now: Date) {
    const card = this.get(deckId, cardId)?.card;
    return card ? { ...card, due: new Date(card.due), last_review: new Date(card.last_review) } : createEmptyCard(now);
  }

  preview(deckId: string, cardId: string, now = new Date()) {
    return scheduler.repeat(this.input(deckId, cardId, now), now);
  }

  private next(deckId: string, cardId: string, rating: Grade, now: Date): Review {
    const { card } = scheduler.next(this.input(deckId, cardId, now), now, rating);
    return reviewSchema.parse({ learnerId: this.learnerId, deckId, cardId, rating,
      card: { ...card, due: card.due.toISOString(), last_review: card.last_review?.toISOString() } });
  }

  rate(deckId: string, cardId: string, rating: Grade, now = new Date()) {
    try {
      const key = idOf(this.learnerId, deckId, cardId);
      const review = this.next(deckId, cardId, rating, now);
      this.save(new Map(this.reviews).set(key, review));
      this.reviews.set(key, review);
    } catch { throw new AppError('storage'); }
  }
}
