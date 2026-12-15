import test from "node:test";
import assert from "node:assert/strict";
import {
  getQuestionAnswerLabel as label, isQuestionAnswerCorrect as score,
  getQuizSessionNavigationIntent as parse, getRequestedResumeStatus as status,
  isMeaningfullyMoreCompleteProgress as ahead
} from "quiz-core";

const single = Object.freeze({ answer: "X", answerCreditType: "standard" });
const many = Object.freeze({
  answer: "X", answerCreditType: "multiple_accepted",
  acceptedAnswers: Object.freeze(["X", "Z", "Z"])
});
test("standard scoring accepts only the selected key", () => {
  assert.equal(label(single), "X");
  assert.equal(score(single, "X"), true);
  assert.equal(score(single, "Y"), false);
});
test("all credit accepts every valid selection", () => {
  const item = { ...single, answerCreditType: "all_credit" };
  for (const key of ["X", "Y", "Z"]) assert.equal(score(item, key), true);
  assert.equal(label(item), "一律給分");
});
for (const kind of ["multiple_answers", "multiple_accepted"]) {
  test(kind + " accepts alternatives, preserves order and deduplicates labels", () => {
    const item = Object.freeze({ ...many, answerCreditType: kind });
    assert.equal(score(item, "Z"), true);
    assert.equal(score(item, "Y"), false);
    assert.equal(label(item), "X、Z");
    assert.deepEqual(item.acceptedAnswers, ["X", "Z", "Z"]);
  });
}
test("missing and empty alternative lists fall back to the answer", () => {
  for (const acceptedAnswers of [undefined, []]) {
    const item = { ...many, acceptedAnswers };
    assert.equal(label(item), "X");
    assert.equal(score(item, "X"), true);
    assert.equal(score(item, "Z"), false);
  }
});
const query = (value) => parse(new URLSearchParams(value));
const intent = query("resume=1&sessionId=demo");
const session = { id: "user-fixture:demo" };
test("new takes priority over resume", () => {
  const fresh = query("new=1&resume=1&sessionId=demo");
  assert.deepEqual(fresh, { forceNew: true, resumeRequested: false, resumeSessionId: undefined });
  assert.equal(status({ intent: fresh, session, reusable: true }), "not-requested");
});
test("no launch parameters leave the current work alone", () => {
  assert.equal(status({ intent: parse(), reusable: false }), "not-requested");
});
test("missing session cannot be resumed", () => {
  assert.equal(status({ intent, reusable: true }), "missing");
});
test("different session ID takes priority over unusable", () => {
  assert.equal(status({ intent, session: { id: "other" }, reusable: false }), "mismatch");
});
test("matching ID requires permission to reuse", () => {
  assert.equal(status({ intent, session, reusable: false }), "unusable");
  assert.equal(status({ intent, session, reusable: true }), "ready");
});
test("whitespace and a namespace are normalized", () => {
  assert.equal(query("resume=1&sessionId=%20user-fixture%3Ademo%20").resumeSessionId, "demo");
});
test("resume without an ID accepts an available reusable session", () => {
  assert.equal(status({ intent: query("resume=1"), session, reusable: true }), "ready");
});
test("progress must advance by at least three attempts", () => {
  assert.equal(ahead(0, 0), false);
  assert.equal(ahead(2, 0), false);
  assert.equal(ahead(3, 0), true);
  assert.equal(ahead(10, 8), false);
});
test("a short candidate must also double the current progress", () => {
  assert.equal(ahead(9, 5), false);
  assert.equal(ahead(8, 4), true);
});
test("from ten attempts the three-attempt lead suffices", () => {
  assert.equal(ahead(10, 7), true);
  assert.equal(ahead(10, 12), false);
});
