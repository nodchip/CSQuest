export function collectCompletedQuests(adventure, known) {
  const completed = new Set();
  if (adventure.executed === true) completed.add('workshop-opening');
  for (const id of Array.isArray(adventure.completed) ? adventure.completed : []) {
    if (known.has(id)) completed.add(id);
  }
  if (adventure.storyClimaxComplete === true) completed.add('world-finale');
  return completed;
}

export function summarizeQuestCollection(completed, regionalTotal) {
  const done = completed.size;
  const total = regionalTotal + 1;
  const complete = done === total;
  const percent = Math.floor(done * 1000 / total) / 10;
  return {done,total,complete,percent};
}
