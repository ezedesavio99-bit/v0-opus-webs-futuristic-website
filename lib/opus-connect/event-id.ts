/** Deterministic, so the same action is never counted twice by the database or by Meta. */
export const eventId = (sessionId: string, type: string, detail: string) =>
  [sessionId, type, detail].filter(Boolean).join(".")
