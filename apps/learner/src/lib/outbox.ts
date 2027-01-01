import { ApiError, apiPost } from "./api";

/** An answer saved on this device until the server confirms it. */
export type PendingAttempt = {
  attemptId: string;
  userId: string;
  exerciseId: string;
  courseId: string;
  lessonId: string;
  exerciseType: string;
  conceptIds: string[];
  correct: boolean;
  /** When the learner answered, not when the request was finally sent. */
  clientCreatedAt: string;
};

// One storage key per answer, so two open tabs can't overwrite each other.
// The user id is in the key so one account never sends another's answers.
const keyPrefix = (userId: string) => `vernora.outbox.${userId}.`;
const keyOf = (attempt: PendingAttempt) =>
  keyPrefix(attempt.userId) + attempt.attemptId;

export function saveAttempt(attempt: PendingAttempt) {
  localStorage.setItem(keyOf(attempt), JSON.stringify(attempt));
}

/** Oldest first: the server schedules reviews from the order answers arrive. */
export function pendingAttempts(userId: string): PendingAttempt[] {
  return Object.keys(localStorage)
    .filter((key) => key.startsWith(keyPrefix(userId)))
    .map((key) => JSON.parse(localStorage.getItem(key)!) as PendingAttempt)
    .sort((a, b) => a.clientCreatedAt.localeCompare(b.clientCreatedAt));
}

let sending = false;

/** Sends saved answers one by one. Returns how many the server accepted. */
export async function flushOutbox(
  userId: string,
  accessToken: string,
): Promise<number> {
  if (sending) return 0;
  sending = true;
  let sent = 0;
  try {
    // Re-read every time, to pick up answers saved while we were sending.
    let next: PendingAttempt | undefined;
    while ((next = pendingAttempts(userId)[0])) {
      const { userId: _owner, exerciseId, ...body } = next;
      try {
        await apiPost(`/v1/exercises/${exerciseId}/attempts`, body, accessToken);
        sent++;
      } catch (error) {
        const invalid = error instanceof ApiError && error.status === 400;
        // Offline, server down or expired login: keep it and try again later.
        if (!invalid) break;
        // The server will never accept this one, so don't block the rest.
        console.error("Dropping an invalid attempt", next, error);
      }
      // Only reached once the server has given a final answer.
      localStorage.removeItem(keyOf(next));
    }
  } finally {
    sending = false;
  }
  return sent;
}