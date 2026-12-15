// Ignore one optional namespace only after the caller has established ownership.
function localId(value) {
  const split = value.indexOf(":");
  return value.startsWith("user-") && split > 5 ? value.slice(split + 1) : value;
}

export function getQuizSessionNavigationIntent(params) {
  const start = params?.get("new") === "1";
  const resume = start ? false : params?.get("resume") === "1";
  const key = resume ? params.get("sessionId")?.trim() : undefined;
  return {
    forceNew: start,
    resumeRequested: resume,
    resumeSessionId: key ? localId(key) : undefined
  };
}

export function getRequestedResumeStatus({ intent, reusable, session }) {
  if (!intent.resumeRequested) return "not-requested";
  if (session == null) return "missing";
  const target = intent.resumeSessionId;
  if (target && target !== localId(session.id)) return "mismatch";
  return reusable ? "ready" : "unusable";
}
