import { AiError, type AiFeature, type AiErrorCode } from './contracts';

export interface JobKey { feature: AiFeature; person?: string; id?: string }
interface Job extends JobKey {
  run: (controller: AbortController) => Promise<unknown>;
  resolve: (value: unknown) => void;
  reject: (error: unknown) => void;
  cancelled: boolean;
}
export function background(feature: AiFeature): boolean {
  return feature === 'flashcards' || feature === 'quizzes' || feature === 'sprites';
}

/** One inference at a time. Only an interrupted attempt is replayed, after abort settles. */
export class AiJobs {
  private queue: Job[] = [];
  private active?: { job: Job; controller: AbortController; interrupted: boolean };
  private listeners = new Set<() => void>();
  private interruptions = 0;
  private last?: { feature: AiFeature; result: AiErrorCode | 'ok'; elapsedMs: number };

  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }
  private emit() { for (const listener of this.listeners) listener(); }
  diagnostics() {
    return {
      active: this.active?.job.feature,
      live: this.queue.filter(j => !background(j.feature)).length,
      background: this.queue.filter(j => background(j.feature)).length,
      interruptions: this.interruptions,
      last: this.last && { ...this.last },
    };
  }
  schedule<T>(key: JobKey, run: (controller: AbortController) => Promise<T>, admitted?: () => void): Promise<T> {
    const jobs = this.active ? [...this.queue, this.active.job] : this.queue;
    const low = background(key.feature);
    // Reserve capacity for a live request even with a full background backlog.
    if (jobs.length >= (low ? 7 : 8) || (key.person !== undefined &&
      jobs.some(j => j.person === key.person && background(j.feature) === low))) {
      return Promise.reject(new AiError('ai-busy'));
    }
    return new Promise<T>((resolve, reject) => {
      admitted?.();
      this.queue.push({ ...key, run, resolve: value => resolve(value as T), reject, cancelled: false });
      const current = this.active;
      if (!low && current && background(current.job.feature) && !current.controller.signal.aborted) {
        current.interrupted = true;
        this.interruptions++;
        current.controller.abort();
      }
      if (current) this.emit();
      else void this.pump();
    });
  }
  cancel(matches: (job: JobKey) => boolean) {
    this.queue = this.queue.filter(job => {
      if (!matches(job)) return true;
      job.reject(new AiError('cancelled'));
      return false;
    });
    if (this.active && matches(this.active.job)) {
      this.active.job.cancelled = true;
      this.active.controller.abort();
    }
    this.emit();
  }
  private async pump(): Promise<void> {
    const index = this.queue.findIndex(j => !background(j.feature));
    const [job] = this.queue.splice(Math.max(0, index), 1);
    if (!job) { this.emit(); return; }
    const attempt = { job, controller: new AbortController(), interrupted: false };
    this.active = attempt;
    const start = Date.now();
    this.emit();
    let result: AiErrorCode | 'ok' = 'ok';
    try {
      if (attempt.controller.signal.aborted) throw new AiError('cancelled');
      const value = await job.run(attempt.controller);
      if (attempt.controller.signal.aborted) throw new AiError('cancelled');
      job.resolve(value);
    } catch (error) {
      if (attempt.interrupted && !job.cancelled) this.queue.unshift(job);
      else {
        const failure = attempt.controller.signal.aborted ? new AiError('cancelled')
          : error instanceof AiError ? error : new AiError('ai-response');
        result = failure.code;
        job.reject(failure);
      }
    } finally {
      if (!attempt.interrupted || job.cancelled)
        this.last = { feature: job.feature, result, elapsedMs: Date.now() - start };
      this.active = undefined;
      void this.pump();
    }
  }
}
