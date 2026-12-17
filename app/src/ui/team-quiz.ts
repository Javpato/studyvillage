import { MAX_QUIZ_TEAMS, type QuizAction, type QuizView } from '../../../packages/core/src/minigames/study-quiz';
import { getLanguage, t } from '../i18n';

const labels = {
  es: { teams: 'Equipos', team: 'Equipo', shuffle: 'Repartir al azar', empty: 'Cada equipo necesita al menos una persona.', close: 'Cerrar pregunta', rule: 'Cada pregunta aporta la media de puntos de quienes podían responder al inicio. No responder vale cero.' },
  en: { teams: 'Teams', team: 'Team', shuffle: 'Shuffle teams', empty: 'Each team needs at least one player.', close: 'Close question', rule: 'Each question adds the average points of teammates eligible at its start. Missed answers count as zero.' },
  fr: { teams: 'Équipes', team: 'Équipe', shuffle: 'Répartir au hasard', empty: 'Chaque équipe doit avoir au moins une personne.', close: 'Clore la question', rule: 'Chaque question rapporte la moyenne des points des membres pouvant répondre au départ. Une absence de réponse vaut zéro.' },
};

export function teamsReady(view: QuizView): boolean {
  return (view.teams ?? []).every(team => view.players.some(p => p.teamId === team.id));
}

function control(label: string, values: number[], current: number, format: (n: number) => string, change: (n: number) => void) {
  const field = document.createElement('label');
  const select = document.createElement('select');
  for (const n of values) select.add(new Option(format(n), String(n)));
  select.value = String(current);
  select.onchange = () => change(Number(select.value));
  field.append(label, select);
  return field;
}

function button(label: string, click: () => void) {
  const element = document.createElement('button');
  element.type = 'button';
  element.textContent = label;
  element.onclick = click;
  return element;
}

/** Call once per group view. All edits go through the room authority. */
export function renderTeamQuiz(parent: HTMLElement, view: QuizView, canLead: boolean, send: (action: QuizAction) => void): void {
  const words = labels[getLanguage()];
  const teams = view.teams ?? [];
  const lobby = view.phase === 'lobby';
  const teamName = (id: number) => words.team + ' ' + id;
  if (canLead && view.phase === 'question' && view.question) {
    const questionId = view.question.id;
    parent.append(button(words.close, () => send({ kind: 'closeQuestion', questionId })));
  }
  if (!teams.length && !(canLead && lobby)) return;

  const panel = document.createElement('section');
  panel.className = 'sv-study-card';
  parent.append(panel);
  if (canLead && lobby) {
    const counts = [0, ...Array.from({ length: MAX_QUIZ_TEAMS - 1 }, (_, i) => i + 2)];
    panel.append(control(words.teams, counts, teams.length, n => n ? String(n) : t('Individual'),
      count => send({ kind: 'setTeams', count })));
    if (!teams.length) return;
    panel.append(button(words.shuffle, () => send({ kind: 'shuffleTeams' })));
    for (const player of view.players) {
      panel.append(control(player.name, teams.map(team => team.id), player.teamId!, teamName,
        teamId => send({ kind: 'assignTeam', playerId: player.id, teamId })));
    }
    if (!teamsReady(view)) {
      const warning = document.createElement('p');
      warning.textContent = words.empty;
      panel.append(warning);
    }
    panel.append(words.rule);
    return;
  }

  const showScores = (view.phase === 'results' || view.phase === 'end') &&
    view.settings.showLeaderboard && view.settings.scoring !== 'none';
  const list = document.createElement(showScores ? 'ol' : 'ul');
  list.className = 'sv-quiz-scores';
  const ordered = showScores ? [...teams].sort((a, b) => b.score - a.score) : teams;
  for (const team of ordered) {
    const row = document.createElement('li');
    const name = teamName(team.id);
    const members = view.players.filter(p => p.teamId === team.id).map(p => p.name).sort();
    row.textContent = showScores ? t('{p0} · {p1} puntos', { p0: name, p1: team.score }) : name;
    if (members.length) row.append(' — ' + members.join(', '));
    list.append(row);
  }
  panel.append(list);
  if (lobby || showScores) panel.append(words.rule);
}
