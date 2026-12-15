// A missing list and an empty list both mean “use the primary answer”.
function credits({ answer, answerCreditType: kind, acceptedAnswers: alternatives }) {
  switch (kind) {
    case "all_credit":
      return null;
    case "multiple_answers":
    case "multiple_accepted":
      if (alternatives?.length) return new Set(alternatives);
      break;
  }
  return new Set([answer]);
}

export function getQuestionAnswerLabel(rule) {
  const keys = credits(rule);
  return keys === null ? "一律給分" : Array.from(keys).join("、");
}

export function isQuestionAnswerCorrect(rule, choice) {
  const keys = credits(rule);
  return keys === null || keys.has(choice);
}
