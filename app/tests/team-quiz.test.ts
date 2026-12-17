import { describe, expect, it } from 'vitest';
import { StudyQuiz, type QuizAction, type QuizView } from '../../packages/core/src/minigames/study-quiz';
import { SharedRoom } from '../../packages/runtime/src/session/shared-room';
import type { AppMessage } from '../../packages/core/src/protocol/types';
import { teamsReady } from '../src/ui/team-quiz';

const quiz = { id: 'quiz', title: 'Teams', updatedAt: 1, questions: ['a','b'].map(id =>
  ({ id, text: id + '?', choices: ['yes','no'], correctChoice: 0, explanation: '' })) };

function setup() {
  let host = 'a';
  const game = new StudyQuiz(() => host, () => 0);
  game.setQuiz(quiz);
  const act = (action: QuizAction, actor = host, now = 0) => game.apply(actor, action, now);
  const view = () => game.viewFor(host, 0);
  const scores = () => view().teams.map(t => t.score);
  const answer = (actor: string, choice = 0, now = 0) =>
    act({ kind: 'answer', choice, questionId: view().question!.id }, actor, now);
  for (const name of ['a','b','c']) act({ kind: 'join', name }, name);
  act({ kind: 'setTeams', count: 2 });
  return { game, act, view, scores, answer, transfer: () => { host = 'b'; } };
}

describe('team quiz', () => {
  it('averages unequal rosters per question, counting wrong and missed answers as zero', () => {
    const { act, answer, scores, game, view } = setup();
    act({ kind: 'start', seconds: 5, settings: { scoring: 'accuracy', streakBonus: true } });
    answer('a'); answer('a'); answer('b'); answer('c', 1);
    expect(scores()).toEqual([500, 1000]);
    expect(view().players.find(p => p.id === 'a')?.score).toBe(1000);
    act({ kind: 'next' });
    answer('a'); answer('b');
    expect(game.tick(5000)).toBe(true);
    expect(scores()).toEqual([1050, 2100]);
    act({ kind: 'next' });
    expect(view().phase).toBe('end');
    act({ kind: 'start', seconds: 0, settings: { scoring: 'none' } });
    answer('a'); answer('b'); answer('c');
    expect(scores()).toEqual([0, 0]);
  });

  it('freezes eligibility through leave, prune and late join, then recalculates', () => {
    const { act, answer, view, scores, game } = setup();
    act({ kind: 'start', seconds: 10 });
    answer('a', 0, 5000);
    act({ kind: 'leave' }, 'a');
    game.prune(new Set(['b','c']));
    act({ kind: 'join', name: 'd' }, 'd');
    answer('d');
    expect(view().players.find(p => p.id === 'd')?.score).toBe(0);
    game.prune(new Set(['b','d']));
    answer('b');
    expect(scores()).toEqual([375, 1000]);
    act({ kind: 'next' });
    answer('d'); answer('b');
    expect(scores()).toEqual([1375, 2000]);
  });

  it('keeps fractional means until display and resets on cancellation', () => {
    const { game, act, scores, answer, view } = setup();
    act({ kind: 'assignTeam', playerId: 'b', teamId: 1 });
    act({ kind: 'join', name: 'd' }, 'd');
    act({ kind: 'start', seconds: 0 });
    for (let i = 0; i < 2; i++) {
      answer('a'); answer('b', 1); answer('c', 1); answer('d');
      act({ kind: 'next' });
    }
    expect(scores()).toEqual([667, 2000]);
    game.cancel();
    expect(scores()).toEqual([]);
    expect(view().players.every(p => !p.teamId && !p.score)).toBe(true);
  });

  it('validates organizer, assignments, empty teams and stale close requests', () => {
    const { act, view, transfer } = setup();
    transfer();
    for (const count of [-1, 1, 2.5, 9]) expect(() => act({ kind: 'setTeams', count })).toThrow();
    expect(() => act({ kind: 'shuffleTeams' }, 'a')).toThrow();
    expect(() => act({ kind: 'assignTeam', playerId: 'a', teamId: 3 })).toThrow();
    act({ kind: 'assignTeam', playerId: 'b', teamId: 1 });
    expect(teamsReady(view())).toBe(false);
    expect(() => act({ kind: 'start', seconds: 0 })).toThrow();
    act({ kind: 'shuffleTeams' });
    expect(teamsReady(view())).toBe(true);
    act({ kind: 'start', seconds: 0 });
    const close = { kind: 'closeQuestion', questionId: view().question!.id } as const;
    expect(() => act(close, 'a')).toThrow();
    expect(() => act({ kind: 'setTeams', count: 0 })).toThrow();
    expect(view().solution).toBeNull();
    act(close);
    act({ kind: 'next' });
    expect(() => act(close)).toThrow();
    expect(view().phase).toBe('question');
  });

  it('publishes authoritative team assignments and scores over SharedRoom', () => {
    const listeners = new Map<string, (message: AppMessage) => void>();
    const room = (selfId: string) => new SharedRoom<QuizAction, QuizView, StudyQuiz>('study', {
      onApp(listener) { listeners.set(selfId, listener); return () => listeners.delete(selfId); },
      sendApp(channel, to, data) {
        if (!to || to === selfId) return false;
        listeners.get(to)?.({ channel, from: selfId, data });
        return true;
      },
    }, () => ({ selfId, hostId: 'a' }), () => new StudyQuiz('a'));
    const host = room('a'), guest = room('b');
    try {
      host.command('study.setQuiz', quiz);
      host.act({ kind: 'join', name: 'a' });
      guest.act({ kind: 'join', name: 'b' });
      host.act({ kind: 'setTeams', count: 2 });
      guest.act({ kind: 'setTeams', count: 0 });
      expect(host.current()!.teams).toHaveLength(2);
      expect(guest.current()!.players.map(p => p.teamId)).toEqual([1, 2]);
      host.act({ kind: 'start', seconds: 0 });
      const questionId = guest.current()!.question!.id;
      guest.act({ kind: 'answer', questionId, choice: 0 });
      host.act({ kind: 'closeQuestion', questionId });
      expect(guest.current()!.teams).toEqual([{ id: 1, score: 0 }, { id: 2, score: 1000 }]);
      expect(host.current()!.teams).toEqual(guest.current()!.teams);
    } finally { guest.dispose(); host.dispose(); }
  });
});
