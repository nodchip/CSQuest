import {openingLevel,run} from './engine.js';

export function hasCompletedOpening(adventure) {
  if (typeof adventure.openingComplete === 'boolean') return adventure.openingComplete;
  const {program} = adventure;
  if (Array.isArray(program) && Array.isArray(adventure.completed) && adventure.completed.length) return true;
  if (adventure.executed !== true) return false;
  return program === undefined || Array.isArray(program) && program.length <= openingLevel.max &&
    program.every(command => openingLevel.available.includes(command)) && run(openingLevel,program).success;
}

export function collectCompletedQuests(adventure, known) {
  const completed = new Set();
  if (hasCompletedOpening(adventure)) completed.add('workshop-opening');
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
