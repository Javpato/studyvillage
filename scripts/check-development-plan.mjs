import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {z} from 'zod';

const label = z.string().trim().min(1);
const path = label.refine(p => !/[\\:*?\[\]{}\x00-\x1f]/.test(p)
  && p.split('/').every(part => part && part !== '.' && part !== '..' && part !== '.git'),
  'Use a repository-relative literal file or directory without a trailing slash');
const task = z.strictObject({
  id: z.string().regex(/^[a-z][a-z0-9-]*$/), objective: label, owner: label,
  priority: z.number().int().positive(), depends: z.array(label),
  paths: z.array(path).min(1), acceptance: z.array(label).min(1),
  status: z.enum(['planned','ready','active','review','blocked','verified']),
  evidence: label.optional(), reviewer: label.optional(), reason: label.optional()
});

export function checkPlan(input) {
  const tasks = z.array(task).min(1).parse(input);
  const index = new Map(tasks.map(t => [t.id,t]));
  if (index.size !== tasks.length) throw Error('Duplicate task id');
  const seen = new Set(), stack = new Set(), claims = new Map();
  function visit(t) {
    if (stack.has(t.id)) throw Error('Dependency cycle at '+t.id);
    if (seen.has(t.id)) return;
    stack.add(t.id);
    for (const id of t.depends) {
      if (!index.has(id)) throw Error(t.id+' references unknown task '+id);
      visit(index.get(id));
    }
    stack.delete(t.id);
    seen.add(t.id);
  }
  tasks.forEach(visit);
  const eligible = [];
  for (const t of tasks) {
    const ready = t.depends.every(id => index.get(id).status === 'verified');
    if (!ready && !['planned','blocked'].includes(t.status)) throw Error(t.id+' has unfinished dependencies');
    if (ready && ['planned','ready'].includes(t.status)) eligible.push(t);
    if (t.status === 'blocked' && !t.reason) throw Error(t.id+' needs a blocker reason');
    if (t.status === 'verified' && (!t.evidence || !t.reviewer || t.owner.toLowerCase() === t.reviewer.toLowerCase()))
      throw Error(t.id+' needs evidence and independent reviewer');
    if (['active','review'].includes(t.status)) for (const entry of t.paths) {
      const current = entry.toLowerCase()+'/';
      for (const [other,id] of claims)
        if (id !== t.id && (current.startsWith(other) || other.startsWith(current)))
          throw Error('Overlapping paths for '+id+' and '+t.id+' at '+entry);
      claims.set(current,t.id);
    }
  }
  return eligible.sort((a,b) => a.priority-b.priority || a.id.localeCompare(b.id));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const tasks = JSON.parse(readFileSync(new URL('../docs/tasks.json',import.meta.url),'utf8'));
  const ready = checkPlan(tasks);
  console.log('Eligible tasks by priority (check ownership before starting)');
  for (const t of ready) console.log(t.id, t.owner, t.objective);
  for (const t of tasks.filter(t=>['active','review','blocked'].includes(t.status)))
    console.log(t.status, t.id, t.owner, t.reason ?? '');
}
