export function lessons(rows) {
  return rows.map(([id, title, group, subtitle, summary, explanation, example, scenario, flash, docs, related, path]) => ({
    id, title, group, subtitle, symbol: "◇", summary, explanation, example,
    question: scenario[0], options: scenario[1], answer: scenario[2], rationale: scenario[3],
    flash: flash[0], recall: flash[1], source: "https://docs.aws.amazon.com/" + docs, related, path
  }));
}
