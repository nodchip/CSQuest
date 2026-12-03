import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { parse } from 'acorn';
import { gatheringQuest, questDefinitions } from '../src/quest-registry.js';
import { newEntrances } from '../src/new-entrances.js';
import { replayWorkshopExperiment, workshopExperimentIds } from '../src/workshop-experiments.js';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const syntax = source => parse(source, { ecmaVersion: 'latest', sourceType: 'module' });
const key = node => node?.name ?? node?.value;
const property = (object, name) => object?.properties?.find(p => key(p.key) === name)?.value;

function* nodes(value) {
  if (!value || typeof value !== 'object') return;
  if (value.type) yield value;
  for (const child of Object.values(value)) {
    if (Array.isArray(child)) {
      for (const item of child) yield* nodes(item);
    } else {
      yield* nodes(child);
    }
  }
}

// Only count the generated workshop pattern when the quest actually calls it.
// The marker excludes unrelated helpers also named step().
const fixedStep = /return\s*\{\s*ok\s*:\s*selected\[0\]\s*===\s*answer\s*,\s*lines\s*:\s*\[\s*feedback\[selected\[0\]\]\s*\]\s*,\s*plot\s*\}/;
const workshopFiles = readdirSync(new URL('src/', root)).filter(file => /^workshop-.*\.js$/.test(file));
const fixedFiles = new Set();
const fixedBindings = new Map();
for (const file of workshopFiles) {
  const source = read('src/' + file);
  if (!fixedStep.test(source)) continue;
  const bindings = new Set();
  for (const node of nodes(syntax(source))) {
    if (node.type !== 'VariableDeclarator' || node.init?.type !== 'ObjectExpression') continue;
    for (const item of node.init.properties) {
      const call = item.value;
      if (call?.type === 'CallExpression' && call.callee.name === 'step' && call.arguments.length === 4) {
        bindings.add(node.id.name + '.' + key(item.key));
      }
    }
  }
  if (bindings.size) {
    fixedFiles.add(file);
    fixedBindings.set(file, bindings);
  }
}

const app = syntax(read('src/app.js'));
const imports = new Map();
for (const statement of app.body.filter(node => node.type === 'ImportDeclaration')) {
  const file = statement.source.value.split('?')[0].split('/').at(-1);
  for (const specifier of statement.specifiers) {
    imports.set(specifier.local.name, { file, name: key(specifier.imported) });
  }
}

const trialBindings = new Map();
for (const node of nodes(app)) {
  if (node.type !== 'Property' || node.value?.type !== 'ObjectExpression') continue;
  const run = property(node.value, 'run');
  if (!property(node.value, 'button') || run?.type !== 'MemberExpression' || key(run.property) !== 'run') continue;
  const member = run.object;
  if (member.type !== 'MemberExpression') continue;
  const binding = imports.get(member.object.name);
  if (binding) trialBindings.set(key(node.key), {
    ...binding,
    scene: key(member.property),
    label: property(node.value, 'label')?.value,
    success: property(node.value, 'success')?.value,
  });
}

const techAreas = {
  AL: '探索・アルゴリズム', AI: '探索・推定・制御', AR: '回路・メモリ・計算装置',
  DM: 'データ・データベース', FPL: '計算・言語・手順', GIT: '描画・画像',
  MSF: '数値・数理', NC: '通信', OS: '実行順・資源・メモリ', PDC: '並行・並列・分散',
  SDF: '構築・実行・検証', SF: '計算装置・システム', SPD: '構築・制御',
};
const areasByQuest = new Map();
for (const line of read('docs/adventure-curriculum-assessment.csv').split(/\r?\n/).slice(1)) {
  // Both identifier columns contain only plain IDs, even when later cells contain commas or quotes.
  const ids = line.match(/^([A-Z]+)-[^,]*,([a-z0-9-]+),/);
  if (!ids || !questDefinitions.has(ids[2])) continue;
  if (!areasByQuest.has(ids[2])) areasByQuest.set(ids[2], new Set());
  areasByQuest.get(ids[2]).add(ids[1]);
}

const modern = /CC\s*(?:BY|0)\b(?:[-‐–][A-Z]+)*|Hundt|ロボット|有給インターン|JavaScript|TypeScript|Python|GitHub|PostgreSQL|MongoDB|Snowflake|Cambridge Analytica|ブダペスト条約|欧州連合|米国司法省|米国最高裁|米国著作権局|ベルモント・レポート|ベルヌ条約|スマートフォン|iモード|コンピューター|プリム法|参照渡し|値渡し|シミュレーション|\b(?:SQL|HTTPS?|URL|TCP|UDP|IPv[46]|JSON|HTML|CSS|IEEE|NIST|ISO|WCAG|GDPR|EU|FTC|HIPAA|Git|OpenGL|Facebook|Netflix|Docker|Kubernetes|React|Node\.js|Linux|CERN|NCSA|ARPANET|Mosaic|Amazon|Google|Microsoft|Oracle|Apple|Web|FUTEX_WAIT|FUTEX_WAKE|EAGAIN|POSIX|REST|CFAA|TRIPS|WIPO|ReDigi|UsedSoft|ASCII|Unicode|Android(?: Studio)?|iOS|Kotlin|Swift|Xcode|Lua|SDK|CSV|API|MIT|GET|POST|OAuth|PyTorch|Rust|UUID|Java|ACM)\b|(?:らの研究|らの論文|年の論文)/gu;
const absolute = /必ず|すべて|全て|どんな場合でも|常に|一切|だけで十分|確認しなくてよい|無視する|調べなくてよい|必要はない/u;
const technicalTerms = /Transformer|電子計算機|アクチュエーター|アナログ|デッドゾーン|モーター|ログイン|可用性|暗号化|ビルド|バッファ|データベース|メモリ|クラウド|ネットワーク|サーバー|アルゴリズム|CPU|GPU|FAT12|SHA-256|ML-KEM|TLS|UTXO|ChaCha20|AES-GCM|Ed25519|X25519|ノンス|トークン|キャッシュ|ライセンス|GPL|OSI|x86-64/gu;
const subjectTerms = /[∀∃ελ]|U\+[A-F0-9]{4,6}|C#|C\+\+|アドレス|\b(?:ENIAC|UNIVAC|FORTRAN|TRADIC|OS\/360|System\/360|HDMI|VGA|USB-C|DisplayPort|EDID|Gbit|BGPsec|RPKI|RISC-V|x86|WebAssembly|CS8602|OAuth|MD5|AES|RSA|HMAC|DAG|DNS|LSN|REDO|UNDO|WAL|ARIA|TLA\+|Z3|NaN|OpenSSL)\b|トランジスター|エイリアシング|量子化|標本化|正規形|ドメイン|ラスタ化|コンパイラ|インターフェース|フリーミアム|フェイルオーバー|アクセス制御|アクセス権|オープンソース|プログラム|ウェブサイト|リンク切れ/gu;
const length = text => [...text.replace(/\s/gu, '')].length;
const worldReferences = /\b(?:ITU|ILO|WannaCry|Twitter)\b|米国|英国|欧州|国連|[0-9]{4}年|研究者ら|学術誌|国際条約/gu;
const modernTerms = values => [...new Set(values.filter(text => typeof text === 'string')
  .flatMap(text => [...text.matchAll(modern), ...text.matchAll(technicalTerms), ...text.matchAll(subjectTerms), ...text.matchAll(worldReferences)].map(match => match[0])))];
function referenceTexts(value) {
  if (typeof value === 'string') return [value];
  if (!value || typeof value !== 'object') return [];
  return Object.values(value).flatMap(referenceTexts);
}

function feedbackTexts(node) {
  if (!node || typeof node !== 'object') return [];
  if (node.type === 'Literal') return typeof node.value === 'string' ? [node.value] : [];
  if (node.type === 'TemplateElement') return [node.value.cooked];
  if (node.type === 'ConditionalExpression') return [...feedbackTexts(node.consequent), ...feedbackTexts(node.alternate)];
  if (node.type === 'BinaryExpression' && node.operator !== '+') return [];
  return Object.values(node).flatMap(child => Array.isArray(child) ? child.flatMap(feedbackTexts) : feedbackTexts(child));
}

const trialTextsByFile = new Map();
function trialFeedback(file, name, scene) {
  if (!trialTextsByFile.has(file)) {
    const feedback = new Map();
    for (const node of nodes(syntax(read('src/' + file)))) {
      if (node.type !== 'VariableDeclarator' || node.init?.type !== 'ObjectExpression') continue;
      for (const member of node.init.properties) {
        const call = member.value;
        if (call?.type !== 'CallExpression' || !['step', 'trial', 'order', 'single'].includes(call.callee.name)) continue;
        const text = call.arguments.slice(2).flatMap(feedbackTexts);
        feedback.set(node.id.name + '.' + key(member.key), text);
      }
    }
    trialTextsByFile.set(file, feedback);
  }
  return trialTextsByFile.get(file).get(name + '.' + scene) ?? [];
}

const operationReferences = new Map();
const importedTrials = new Map();
for (const [id, { file, name, scene }] of trialBindings) {
  if (!importedTrials.has(file)) importedTrials.set(file, await import(new URL('src/' + file, root)));
  operationReferences.set(id, [
    ...referenceTexts(importedTrials.get(file)[name]?.[scene]?.reference),
    ...trialFeedback(file, name, scene),
  ]);
}

const records = [];
const experimentQuests = new Set(workshopExperimentIds);
for (const definition of [...questDefinitions.values(), gatheringQuest]) {
  const { id, region, activity, title } = definition;
  const quest = newEntrances[id];
  const scenes = quest?.scenarios ?? [];
  const experiments = experimentQuests.has(id) ? scenes.map((_, stage) => replayWorkshopExperiment(id, stage, [])) : [];
  const staticScenes = [];
  const longestAnswer = [];
  const absoluteDistractors = [];
  for (const [index, scene] of scenes.entries()) {
    if (experiments[index]) continue;
    if (scene.mode === 'sequence' || scene.choices.length !== 3 || scene.answer.length !== 1) continue;
    const binding = trialBindings.get(scene.operationTrial);
    if (binding && fixedBindings.get(binding.file)?.has(binding.name + '.' + binding.scene)) {
      staticScenes.push(index + 1);
    }
    const options = scene.choices.map((text, i) => quest.choiceLabels?.[index]?.[i] ?? text);
    const answer = scene.answer[0];
    const wrong = options.filter((_, i) => i !== answer);
    const longestWrong = Math.max(...wrong.map(length));
    if (length(options[answer]) >= Math.max(longestWrong + 8, longestWrong * 1.3)) {
      longestAnswer.push(index + 1);
    }
    if (!absolute.test(options[answer]) && wrong.every(text => absolute.test(text))) {
      absoluteDistractors.push(index + 1);
    }
  }
  const areas = [...(areasByQuest.get(id) ?? [])].sort();
  const experimentTopics = staticScenes.length ? areas.filter(area => techAreas[area]).map(area => techAreas[area]) : [];
  const speech = modernTerms([quest?.intro, quest?.dialogue]);
  const adventureTerms = modernTerms([
    title, quest?.title, quest?.goal, quest?.briefing, quest?.endingAlt, quest?.resultTitle, quest?.resultThanks,
    ...scenes.flatMap((scene, i) => {
      const experiment = experiments[i];
      return experiment ? [experiment.prompt, ...Object.values(experiment.controls)] : [
        quest.scenarioPrompts?.[i] ?? scene.prompt,
        scene.hint,
        ...scene.choices.map((choice, j) => quest.choiceLabels?.[i]?.[j] ?? choice),
        ...Object.values(quest.choiceFeedback?.[i] ?? {}),
        trialBindings.get(scene.operationTrial)?.label,
        trialBindings.get(scene.operationTrial)?.success,
        ...(operationReferences.get(scene.operationTrial) ?? []),
      ];
    }),
  ]);
  records.push({
    id, region, activity, title, person: quest?.person ?? '',
    scenes: scenes.length, staticScenes, areas, experimentTopics,
    duplicateEnding: Boolean(quest?.intro && quest.intro === quest.endingAlt),
    longestAnswer, absoluteDistractors, speech, adventureTerms,
  });
}

const measure = predicate => records.filter(predicate).length;
const report = {
  registeredQuests: records.length,
  scenarioQuests: measure(row => row.scenes > 0),
  workshopOperationExperiments: workshopExperimentIds.length,
  workshopFiles: workshopFiles.length,
  workshopFilesWithFixedStep: fixedFiles.size,
  staticQuests: measure(row => row.staticScenes.length),
  entirelyStaticQuests: measure(row => row.scenes && row.scenes === row.staticScenes.length),
  staticScenes: records.reduce((total, row) => total + row.staticScenes.length, 0),
  experimentalCandidates: measure(row => row.experimentTopics.length),
  staticWithoutCurriculumMapping: measure(row => row.staticScenes.length && !row.areas.length),
  duplicateEndings: measure(row => row.duplicateEnding),
  longestAnswerCandidates: measure(row => row.longestAnswer.length),
  absoluteDistractorCandidates: measure(row => row.absoluteDistractors.length),
  eitherDistractorSignal: measure(row => row.longestAnswer.length || row.absoluteDistractors.length),
  modernSpeechCandidates: measure(row => row.speech.length),
  modernSpeechInLiraWorkshop: measure(row => row.speech.length && row.region === 'workshop' && row.person === 'lira'),
  modernAdventureCandidates: measure(row => row.speech.length || row.adventureTerms.length),
  modernAdventureInLiraWorkshop: measure(row => (row.speech.length || row.adventureTerms.length) && row.region === 'workshop' && row.person === 'lira'),
  liraWorkshopQuests: measure(row => row.region === 'workshop' && row.person === 'lira'),
};

if (process.argv.includes('--csv')) {
  const keys = Object.keys(records[0]);
  const cell = value => '"' + String(Array.isArray(value) ? value.join(';') : value).replaceAll('"', '""') + '"';
  const csv = [keys.join(','), ...records.map(row => keys.map(k => cell(row[k])).join(','))].join('\n') + '\n';
  writeFileSync(new URL('docs/quest-experience-baseline.csv', root), csv);
}
if (process.argv.includes('--jsonl')) {
  for (const record of records) console.log(JSON.stringify(record));
} else {
  console.log(JSON.stringify(report, null, 2));
}
