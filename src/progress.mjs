// Small samples require a twofold lead as well as three extra attempts.
export function isMeaningfullyMoreCompleteProgress(candidate, current) {
  const lead = candidate - current;
  return lead >= 3 && (candidate >= 10 || candidate >= current * 2);
}
