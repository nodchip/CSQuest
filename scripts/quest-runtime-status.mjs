import {readFileSync} from 'node:fs';
import {parse} from 'acorn';
import {allQuestGroups, gatheringQuest, questAtView, questDefinitions} from '../src/quest-registry.js';

const verification = readFileSync(new URL('../docs/curriculum-verification.csv', import.meta.url), 'utf8');
const evidenceIds = new Set(verification.trim().split(/\r?\n/).slice(1)
  .flatMap(row => row.split(',', 2)[1].split(';').map(id => id.trim())));
const missingEvidenceIds = [...evidenceIds].filter(id => !questDefinitions.has(id));

const reached = new Set();
let previousSize;
do {
  previousSize = reached.size;
  const groups = allQuestGroups({completed: [...reached], executed: true}, true);
  for (const region of Object.values(groups)) {
    for (const group of region) for (const id of group.available) reached.add(id);
  }
} while (reached.size !== previousSize);

const implementations = {};
let sharedStart = 0;
for (const {activity, view} of questDefinitions.values()) {
  const count = implementations[activity] ??= {registered: 0, sharedStart: 0};
  count.registered++;
  if (view) {
    count.sharedStart++;
    sharedStart++;
  }
}
const unreachable = [...questDefinitions.keys()].filter(id => !reached.has(id));
const missingDefinitions = [...reached].filter(id => !questDefinitions.has(id));
const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
const syntax = parse(app, {ecmaVersion: 'latest', sourceType: 'module'});
const functions = new Map(syntax.body.filter(node => node.type === 'FunctionDeclaration')
  .map(node => [node.id.name, node]));

function* callsIn(node) {
  if (!node?.type) return;
  if (node.type === 'CallExpression' && node.callee.type === 'Identifier') yield node;
  for (const member of Object.values(node)) {
    if (Array.isArray(member)) for (const child of member) yield* callsIn(child);
    else yield* callsIn(member);
  }
}

const renderers = new Set(['renderRegisteredQuest', 'renderDedicatedQuest']);
const rendererByView = new Map();
for (const name of renderers) {
  const routeSwitch = functions.get(name).body.body.find(statement => statement.type === 'SwitchStatement');
  let renderActivity;
  for (const entry of [...routeSwitch.cases].reverse()) {
    if (entry.consequent.length) renderActivity = callsIn(entry).next().value?.callee.name;
    if (entry.test) rendererByView.set(entry.test.value, renderActivity);
  }
}
const missingViews = [...questDefinitions.values(), gatheringQuest].filter(definition => {
  const saved = definition.activeField ? {[definition.activeField]: definition.id} : {};
  return !rendererByView.get(definition.view) || questAtView(definition.view, saved) !== definition;
}).map(({id}) => id);
const presentation = {activities: 0, successDialogs: 0, inlineEndings: 0, separateEndings: 0};
const missingPresentation = [];
for (const name of new Set(rendererByView.values())) {
  const calls = [...callsIn(functions.get(name))];
  const uses = helper => calls.some(call => call.callee.name === helper);
  const activity = uses('questActivityLayout');
  const ending = uses('questResultLayout');
  const dialogs = calls.filter(call => call.callee.name === 'questSuccessDialog');
  if (activity) presentation.activities++;
  if (dialogs.length) presentation.successDialogs++;
  if (uses('finishInlineQuest')) presentation.inlineEndings++;
  if (ending) presentation.separateEndings++;
  const missingLesson = dialogs.some(dialog => {
    const hasLesson = dialog.arguments[0].properties.some(property => property.key.name === 'lesson');
    return !hasLesson && ![...callsIn(dialog)].some(call => call.callee.name === 'questLearning');
  });
  if ((!activity && !ending) || (activity && !dialogs.length) || missingLesson) missingPresentation.push(name);
}
console.log(JSON.stringify({
  regionalQuests: questDefinitions.size, sharedStart, storyQuest: gatheringQuest.id,
  implementations, presentation, curriculumEvidenceQuests: evidenceIds.size,
  unreachable, missingDefinitions, missingEvidenceIds, missingViews, missingPresentation,
}, null, 2));
if ([unreachable, missingDefinitions, missingEvidenceIds, missingViews, missingPresentation]
  .some(missing => missing.length)) process.exitCode = 1;
