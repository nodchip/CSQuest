import { parse } from 'acorn';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import {getWorkshopExperiment,workshopExperimentIds} from '../src/workshop-experiments.js';

function identifiers(node, result = new Set()) {
  if (!node || typeof node !== 'object') return result;
  if (node.type === 'Identifier') result.add(node.name);
  for (const [key, child] of Object.entries(node)) {
    if (!node.computed && (node.type === 'Property' && key === 'key' || node.type === 'MemberExpression' && key === 'property')) continue;
    identifiers(child, result);
  }
  return result;
}

const parseModule = source => parse(source, { ecmaVersion: 'latest', sourceType: 'module' });
const variableNamed = (ast, name) => ast.body.flatMap(node => node.type === 'VariableDeclaration' ? node.declarations : []).find(node => node.id.name === name);

const coreViews = new Set([
  'title', 'world', 'introduction', 'quest', 'openingDone', 'choices', 'forestEncounter', 'forestQuest', 'forestDone',
  'encounter', 'journeyQuest', 'journeyDone', 'travel', 'storyRegionAt', 'storyConversation', 'pendingHubConversation', 'travelUnlockScreen',
  'finaleNotice', 'newQuest', 'newResult', 'renderDedicatedQuest', 'renderRegisteredQuest',
]);

function deferredViews(functions) {
  const selected = new Map();
  function visit(node) {
    if (!node || typeof node !== 'object') return;
    const name = node.type === 'CallExpression' && node.callee.type === 'Identifier' && node.callee.name;
    if (name && functions.has(name) && !coreViews.has(name)) selected.set(name, functions.get(name));
    for (const child of Object.values(node)) visit(child);
  }
  visit(functions.get('renderView'));
  visit(functions.get('renderDedicatedQuest'));
  visit(functions.get('renderRegisteredQuest'));
  return selected;
}

async function experimentModules(source) {
  const ast = parseModule(source);
  const imports = new Map(ast.body.filter(node => node.type === 'ImportDeclaration')
    .flatMap(node => node.specifiers.map(specifier => [specifier.local.name, {node, specifier}])));
  const table = variableNamed(ast, 'experiments');
  const locations = new Map();
  const localProperties = [];
  for (const property of table.init.properties) {
    if (property.type === 'SpreadElement') {
      const {node, specifier} = imports.get(property.argument.name);
      const library = await import(pathToFileURL(resolve('src', node.source.value)).href);
      const name = specifier.imported.name;
      for (const [id, experiment] of Object.entries(library[name])) {
        if (getWorkshopExperiment(id) === experiment) {
          locations.set(id, `import {${name} as experimentGroup} from ${JSON.stringify(node.source.value)}; export const experiment=experimentGroup[${JSON.stringify(id)}];`);
        }
      }
    } else {
      const id = property.key.name ?? property.key.value;
      localProperties.push(property);
      locations.set(id, `import {localExperiments} from 'experiment:locals'; export const experiment=localExperiments[${JSON.stringify(id)}];`);
    }
  }
  const localDeclarations = ast.body.filter(node => node.type !== 'ImportDeclaration' && node.end < table.start
    && !node.declarations?.includes(table));
  const localReferences = identifiers([...localDeclarations, ...localProperties]);
  const localSource = [
    ...new Set([...imports].filter(([name]) => localReferences.has(name)).map(([, {node}]) => source.slice(node.start, node.end))),
    ...localDeclarations.map(node => source.slice(node.start, node.end)),
    `export const localExperiments={${localProperties.map(node => source.slice(node.start, node.end)).join(',\n')}};`,
  ].join('\n');
  if (workshopExperimentIds.some(id => !locations.has(id))) throw new Error('Missing workshop experiment package');
  return {locations, localSource};
}

export async function lessonBundles(appSource, entranceSource, quests, experimentSource) {
  const app = parseModule(appSource);
  const appPath = resolve('src/app.js');
  const trialTable = variableNamed(app, 'operationTrials')?.init;
  if (trialTable?.type !== 'ObjectExpression') throw new Error('The operation trial table must be an object literal');
  const trialNodes = new Map();
  for (const property of trialTable.properties) {
    const key = property.key?.name ?? property.key?.value;
    if (property.computed || typeof key !== 'string' || trialNodes.has(key)) throw new Error('Invalid operation trial key');
    trialNodes.set(key, property);
  }

  const imports = app.body.filter(node => node.type === 'ImportDeclaration');
  const functions = new Map(app.body.filter(node => node.type === 'FunctionDeclaration').map(node => [node.id.name, node]));
  const views = deferredViews(functions);
  views.set('readAdventureSave', functions.get('readAdventureSave'));
  const appBindings = new Set([
    ...functions.keys(),
    ...app.body.flatMap(node => node.type === 'VariableDeclaration' ? node.declarations.flatMap(({ id }) => [...identifiers(id)]) : []),
  ]);
  const retained = identifiers(app.body.filter(node => !imports.includes(node) && !views.has(node.id?.name) && !node.declarations?.some(entry => entry.init === trialTable)));
  const edits = [[trialTable.start, trialTable.end, '{}']];
  for (const node of imports) {
    if (node.specifiers.length && node.specifiers.every(({ local }) => !retained.has(local.name))) edits.push([node.start, node.end, '']);
  }
  const dependenciesFor = references => imports.filter(node => node.specifiers.some(({ local }) => references.has(local.name))).map(node => appSource.slice(node.start, node.end));
  const shared = new Set();
  const viewModules = new Map();
  for (const [name, node] of views) {
    const references = identifiers(node);
    const fromApp = [...references].filter(reference => reference !== name && appBindings.has(reference));
    for (const binding of fromApp) shared.add(binding);
    viewModules.set(name, [
      ...dependenciesFor(references),
      `import {${fromApp.join(',')}} from './app.js';`,
      `export ${appSource.slice(node.start, node.end)}`,
    ].join('\n'));
    const wrapper = name === 'readAdventureSave'
      ? "async function readAdventureSave(raw){const view=await loadAdventureView('readAdventureSave');return view.readAdventureSave(raw);}"
      : `function ${name}(...args){return renderDeferredView(${JSON.stringify(name)},args);}`;
    edits.push([node.start, node.end, wrapper]);
  }
  let core = appSource;
  for (const [start, end, replacement] of edits.sort((a, b) => b[0] - a[0])) core = core.slice(0, start) + replacement + core.slice(end);
  core += `\nexport {${[...shared].join(',')}};\n`;

  const catalog = {}, saveCatalog = {};
  const modules = new Map();
  const experiments = await experimentModules(experimentSource);
  const coveredTrials = new Set();
  for (const [id, quest] of Object.entries(quests)) {
    catalog[id] = {
      title: quest.title,
      region: quest.region,
    };
    saveCatalog[id] = {
      scenarios: quest.scenarios.map(({ choices, answer, alternateAnswers, mode }) => ({ choices: { length: choices.length }, answer, alternateAnswers, mode })),
    };
    const names = new Set(quest.scenarios.map(item => item.operationTrial).filter(Boolean));
    const trialNodesForQuest = [...names].map(key => {
      const node = trialNodes.get(key);
      if (!node) throw new Error(`Unregistered operation trial: ${id}/${key}`);
      coveredTrials.add(key);
      return node;
    });
    const references = identifiers(trialNodesForQuest);
    modules.set(id, [
      ...dependenciesFor(references),
      experiments.locations.get(id) ?? 'export const experiment=undefined;',
      `export const quest=${JSON.stringify(quest)};`,
      `export const operationTrials={${trialNodesForQuest.map(node => appSource.slice(node.start, node.end)).join(',\n')}};`,
    ].join('\n'));
  }
  if (coveredTrials.size !== trialNodes.size) throw new Error('An operation trial is missing from the lesson packages');

  const entranceAst = parseModule(entranceSource);
  const validators = ['checkNewEntrance', 'validNewEntranceDrafts'].map(name => {
    const node = entranceAst.body.find(node => node.type === 'ExportNamedDeclaration' && node.declaration?.id?.name === name);
    if (!node) throw new Error(`Missing lesson validator: ${name}`);
    return entranceSource.slice(node.start, node.end);
  });
  const lightCatalog = [
    `export const newEntrances=${JSON.stringify(catalog)};`,
    'export const newEntranceIds=Object.keys(newEntrances);',
    "export {loadNewEntrance} from './load-lesson-package.js';",
  ].join('\n');
  const saveSource = [
    "import {matchesEntranceAnswer} from './entrance-answers.js';",
    `export const entranceSaveCatalog=${JSON.stringify(saveCatalog)};`,
    ...validators.map(source => source.replaceAll('newEntrances[', 'entranceSaveCatalog[')),
  ].join('\n');

  return {
    entries: [
      ...[...modules.keys()].map(id => ({ in: `lesson:${id}`, out: `lessons/${id}` })),
      ...[...viewModules.keys()].map(name => ({ in: `view:${name}`, out: `views/${name}` })),
    ],
    plugin: {
      name: 'adventure-lessons',
      setup(build) {
        build.onLoad({ filter: /[\\/]src[\\/]app\.js$/ }, ({ path }) => path === appPath ? { contents: core, resolveDir: resolve('src') } : undefined);
        build.onResolve({ filter: /^lesson:/ }, ({ path }) => ({ path: path.slice('lesson:'.length), namespace: 'lesson' }));
        build.onLoad({ filter: /.*/, namespace: 'lesson' }, ({ path }) => ({ contents: modules.get(path), resolveDir: resolve('src') }));
        build.onResolve({ filter: /^view:/ }, ({ path }) => ({ path: path.slice('view:'.length), namespace: 'view' }));
        build.onLoad({ filter: /.*/, namespace: 'view' }, ({ path }) => ({ contents: viewModules.get(path), resolveDir: resolve('src') }));
        build.onResolve({ filter: /^experiment:locals$/ }, () => ({ path: 'locals', namespace: 'experiment' }));
        build.onLoad({ filter: /^locals$/, namespace: 'experiment' }, () => ({ contents: experiments.localSource, resolveDir: resolve('src') }));
        build.onResolve({ filter: /^\.\/new-entrances\.js(\?.*)?$/ }, () => ({ path: 'catalog', namespace: 'lesson-catalog' }));
        build.onLoad({ filter: /^catalog$/, namespace: 'lesson-catalog' }, () => ({ contents: lightCatalog, resolveDir: resolve('src') }));
        build.onResolve({ filter: /^\.\/new-entrance-validation\.js$/ }, () => ({ path: 'validation', namespace: 'lesson-catalog' }));
        build.onLoad({ filter: /^validation$/, namespace: 'lesson-catalog' }, () => ({ contents: saveSource, resolveDir: resolve('src') }));
        build.onResolve({ filter: /^\.\/.+\.js\?v=/ }, ({ path, resolveDir }) => ({ path: resolve(resolveDir, path.split('?')[0]) }));
      },
    },
  };
}
