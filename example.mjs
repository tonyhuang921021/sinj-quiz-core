import {
  getQuestionAnswerLabel, isQuestionAnswerCorrect, getQuizSessionNavigationIntent,
  getRequestedResumeStatus, isMeaningfullyMoreCompleteProgress
} from "quiz-core";

const policy = { answer: "X", acceptedAnswers: ["X", "Z"], answerCreditType: "multiple_accepted" };
const intent = getQuizSessionNavigationIntent(new URLSearchParams("resume=1&sessionId=draft-1"));
console.log({
  accepts: getQuestionAnswerLabel(policy),
  correct: isQuestionAnswerCorrect(policy, "Z"),
  resume: getRequestedResumeStatus({ intent, session: { id: "draft-1" }, reusable: true }),
  preferCandidate: isMeaningfullyMoreCompleteProgress(8, 4)
});
