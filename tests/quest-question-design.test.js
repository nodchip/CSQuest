import test from 'node:test';
import assert from 'node:assert/strict';
import {newEntrances} from '../src/new-entrances.js';
import {climaxSteps} from '../src/story-climax.js';
import {getWorkshopExperiment} from '../src/workshop-experiments.js';
import {fourQuests} from '../src/four-regions.js';
import {levels,runScenarios} from '../src/engine.js';
import {forgeStationQuests,forgeStationReplay} from '../src/forge-station.js';
import {towerGateQuests,towerGateReplay} from '../src/tower-gate.js';
import {flowerTracePrograms,runFlowers} from '../src/endgame-workshop.js';
import {lambdaJourneyReason,replayLambdaJourney} from '../src/endgame-lambda-journey.js';
import {replaySharingJourney,sharingJourneyReason} from '../src/endgame-sharing-journey.js';
import {closureJourneyReason} from '../src/endgame-closure-journey.js';
import {replayStreamJourney,streamJourneyReason} from '../src/endgame-stream-journey.js';
import {fibLanternReason,replayFibLantern} from '../src/endgame-fib-lantern.js';
import {debugDecisionReason,replayDebug} from '../src/endgame-debug.js';
import {invariantDecisionReason,replayInvariant} from '../src/endgame-invariant.js';
import {instructionCases} from '../src/endgame-instructions.js';
import {replayScrollTokens,scrollTokenReason} from '../src/endgame-scroll-tokens.js';
import {boxCollectionReason,replayBoxCollection} from '../src/endgame-box-collection.js';
import {scopeLightDecisionReason,scopeLightProgramQuestions,scopeLightScenes} from '../src/endgame-scope-light.js';
import {refactorDecisionReason,replayRefactor} from '../src/endgame-refactor.js';
import {branchCases,typeBranchReason,typeCases,tryTypeCards} from '../src/endgame-types.js';
import {functionalDecisionReason,replayFunctional} from '../src/endgame-functional.js';
import {herbCombinationReason,replayHerbCombinations} from '../src/endgame-herb-combinations.js';
import {samplingBiasReason,replaySamplingBias} from '../src/endgame-sampling-bias.js';
import {intervalSampleReason,replayIntervalSamples} from '../src/endgame-interval-samples.js';
import {recursionAttemptReason,recursionSceneReason,replayRecursion} from '../src/endgame-recursion.js';
import {replayWorkshopTrial} from '../src/replay-workshop-trial.js';
import {changingConditions,measurement,playEvents} from '../src/workshop-measurements.js';
import {experimentReviewReason,flowerAttemptReason,pathReview,trialReviewReason} from '../src/quest-question-review.js';
import {looksLikeHeading} from '../scripts/question-design-checks.mjs';
import {reviewEveryExperiment} from '../scripts/experiment-question-audit.mjs';
import {legacyQuestionViews} from '../scripts/learning-bundles.mjs';

test('専用画面の棚卸しは、画面内の正答確認と直接開くダイアログを見分ける',()=>{
 const views=legacyQuestionViews(`
  function renderDedicatedQuest(place){
   switch(place){case 'instructions': return openInstructions(); case 'trial': return openTrial();}
  }
  function openInstructions(){ addInlineCompletionReview('理由', status); }
  function openTrial(){
   const dialog=app.querySelector('#success-dialog');
   showAdventureModal(dialog);
  }
 `);
 const instructions=views.get('instructions');
 assert.ok(instructions.reviewLines.length);
 assert.deepEqual(instructions.autoDialogLines,[]);
 const trial=views.get('trial');
 assert.ok(trial.autoDialogLines.length);
 assert.ok(trial.rendererLine<trial.autoDialogLines[0]);
});

test('巻物の式は、選んだ札によって残る受け口と答えを説明する',()=>{
 const attempts=[['simple',[]],['capture',[]],['capture',['choose:0']]];
 for(const [kind,history] of attempts){
  const {index,step}=replayLambdaJourney(kind,history);
  const reasons=step.choices.map((choice,i)=>{
   const reason=lambdaJourneyReason(kind,index,`choose:${i}`);
   assert.ok(reason.length>20);
   assert.notEqual(reason,choice);
   return reason;
  });
  assert.equal(new Set(reasons).size,step.choices.length);
 }
 assert.match(lambdaJourneyReason('capture',1,'choose:1'),/外から持ってきた y/u);
 assert.match(lambdaJourneyReason('compare',0,'answer:capture'),/別の札を入れたとき/u);
});

test('足し算の操作は、時点と計算回数に応じて結果を説明する',()=>{
 for(const kind of ['value','name','need']){
  const {trial}=replaySharingJourney(kind,['start','use']);
  assert.match(sharingJourneyReason(kind,trial,'return'),/あと1回/u);
  const done=replaySharingJourney(kind,['start','use','use','return']).trial;
  assert.match(sharingJourneyReason(kind,done,'return'),/6/u);
  assert.equal(done.calculations,kind==='name'?2:1);
 }
});

test('灯の列の理由は、有限の列と尽きない列で作った数を説明する',()=>{
 const eager=replayStreamJourney('eager',['prepare','take','take']);
 const lazy=replayStreamJourney('lazy',['take','take']);
 const actions=['eager:prepare','lazy:take','lazy:take','lazy:take'];
 assert.match(streamJourneyReason('eager',eager),/使わない灯が2個/u);
 assert.match(streamJourneyReason('lazy',lazy),/生成も2個/u);
 assert.match(streamJourneyReason('infinite',replayStreamJourney('infinite',actions)),/作ったのは3個/u);
 assert.match(streamJourneyReason('infinite',replayStreamJourney('infinite',[...actions,'answer:prefix'])),/最初の取り出しに進めません/u);
});

test('封印の理由は、選んだ封印が控えた倍率を使う',()=>{
 assert.match(closureJourneyReason('first','create:old:3'),/必要な倍率は2/u);
 assert.match(closureJourneyReason('first','answer:old:12'),/4×2/u);
 assert.match(closureJourneyReason('first','answer:old:8'),/4×2で8/u);
 assert.match(closureJourneyReason('second','answer:recent:3'),/9と3/u);
 assert.match(closureJourneyReason('compare','answer:shared'),/最初の封印まで12/u);
});

test('灯の計算は、今の問いと記録に応じて別の手順を示す',()=>{
 const initial=replayFibLantern('memo',[]);
 assert.match(fibLanternReason('memo',initial,'do:reuse'),/F\(5\).*記録にありません/u);
 assert.match(fibLanternReason('memo',initial,'do:base'),/F\(4\).*F\(3\)/u);
 const compare=replayFibLantern('compare',['answer:reuse']);
 assert.match(fibLanternReason('compare',compare),/15回から6回.*答えはどちらも5/u);
});

test('入れ子の依頼は、数え残した札と終わらない呼び出しを説明する',()=>{
 const sum=replayRecursion('sum',['base','next']);
 assert.match(recursionAttemptReason('sum',sum,'base'),/まだ札が2枚/u);
 const tree=replayRecursion('tree',[]);
 assert.match(recursionAttemptReason('tree',tree,'combine'),/子がまだ2つ/u);
 const repair=replayRecursion('repair',[]);
 assert.match(recursionAttemptReason('repair',repair,'check'),/次も空のまま/u);
 assert.match(recursionSceneReason('repair',{scene:3}),/空の列で1.*途中に0/u);
});

test('赤い札の数え方は、残り枚数と証明で説明する順を根拠にする',()=>{
 const trace=replayInvariant('trace',['step']);
 assert.match(invariantDecisionReason('trace',trace,'check'),/まだ2枚/u);
 const proof=replayInvariant('proof',[]);
 assert.match(invariantDecisionReason('proof',proof,'card:2'),/すべてめくり終えた.*最初の0枚/u);
 const compare=replayInvariant('compare',['step-wrong','step-correct','step-wrong','step-correct','step-correct','check']);
 assert.match(invariantDecisionReason('compare',compare),/2枚.*1枚/u);
});

test('点検の説明は、最初の食い違いと新しい反例を示す',()=>{
 const trace=replayDebug('trace',['step','step','step']);
 assert.match(debugDecisionReason('trace',trace,'mark'),/最初の食い違い.*2枚目/u);
 const repair=['rule:赤','test:0','test:1','test:2','review'];
 assert.match(debugDecisionReason('repair',replayDebug('repair',repair),'review'),/0になり、三つの試験/u);
 const probe=replayDebug('repair',[...repair,'probe:2']);
 assert.match(debugDecisionReason('repair',probe,'conclude:all'),/赤が2枚.*1枚と数え/u);
});

test('指示書の設問は、書いた名前や説明ごとに結果を説明する',()=>{
 for(const task of Object.values(instructionCases).flat()){
  const feedback=task.choices.filter(([id])=>id!==task.correct).map(([id])=>task.feedback[id]);
  assert.equal(new Set(feedback).size,2);
  assert.ok(feedback.every(reason=>reason.length>20));
  assert.ok(task.explanation.length>20);
 }
});

test('巻物を読むときは、切った文字と選んだ種類を説明する',()=>{
 const short=replayScrollTokens('joined',['joined:length:2','joined:type:keyword']);
 assert.match(scrollTokenReason('joined',short,'joined:commit'),/「if」で切る.*「x」が別/u);
 const type=replayScrollTokens('joined',['joined:length:3','joined:type:keyword']);
 assert.match(scrollTokenReason('joined',type,'joined:commit'),/「ifx」を予約語.*名前として/u);
});

test('箱の片づけは、根からつながる箱と回収の残りを伝える',()=>{
 const mark=replayBoxCollection('chain',['toggle:A','toggle:B','toggle:C']);
 assert.match(boxCollectionReason('chain',mark,'check'),/箱Dには根から/u);
 const sweep=replayBoxCollection('chain',['toggle:A','toggle:B','toggle:C','toggle:D','check']);
 assert.match(boxCollectionReason('chain',sweep,'sweep:B'),/箱Bは根から/u);
 assert.match(boxCollectionReason('chain',sweep,'finish'),/箱Eがまだ残って/u);
});

test('同じ名前の箱を探す理由は、呼ぶ部屋と宣言した場所を区別する',()=>{
 const room=scopeLightScenes.lexical[1];
 assert.match(scopeLightDecisionReason(room,null,'box:room'),/手順を置いた工房/u);
 assert.match(scopeLightDecisionReason(scopeLightScenes.dynamic[1],null,'box:room'),/その部屋から探し/u);
 const lineC=scopeLightProgramQuestions[2];
 assert.match(scopeLightDecisionReason(null,lineC,'output:undefined'),/名前そのものが見つかりません/u);
 assert.match(scopeLightDecisionReason(null,lineC,'output:reference-error'),/ReferenceError/u);
});

test('仕分け機の見直しは、同じ入力での出力と以前の呼び方を根拠にする',()=>{
 const tried=choice=>[choice,'try:0','try:1','try:2'];
 const drop=replayRefactor('structure',tried('select:drop'));
 assert.match(refactorDecisionReason('structure',drop),/「赤・青」.*「赤」が戻る/u);
 const rename=replayRefactor('migration',tried('select:rename'));
 assert.match(refactorDecisionReason('migration',rename),/以前の名前「仕分け」/u);
 const alias=replayRefactor('migration',[...tried('select:alias'),'check']);
 assert.match(refactorDecisionReason('migration',alias),/「整理」.*「仕分け」.*青・赤/u);
});

test('水門の試行では札の種類、値と検査する道をそれぞれ説明する',()=>{
 const wrongType=tryTypeCards(typeCases.tools[0],['yes','n1']);
 assert.match(wrongType.reason,/一つ目の口.*門へ送る合図/u);
 const wrongValue=tryTypeCards(typeCases.record[0],['n0','no']);
 assert.match(wrongValue.reason,/水位は0.*今回残すのは水位2/u);
 assert.match(typeBranchReason(branchCases[0]),/もう一方も調べます/u);
 assert.match(typeBranchReason(branchCases[1]),/「はい」の道の札だけ.*答えは3/u);
});

test('数札の操作は、順を変えたときに残る余分な札を示す',()=>{
 const wrong=replayFunctional('pipeline',['op:inc','op:filter','op:sum']);
 assert.match(functionalDecisionReason('pipeline',wrong,'check',false),/元は1だった札も2/u);
 const correct=replayFunctional('pipeline',['op:filter','op:inc','op:sum']);
 assert.match(functionalDecisionReason('pipeline',correct,'check',true),/3、2.*4、3.*合計は7/u);
});

test('薬草の組を数える理由は、同じ組と二つの分け方を区別する',()=>{
 assert.match(herbCombinationReason('sort',replayHerbCombinations('sort',[]),'sort:0:with'),/ABにあるのはAとB/u);
 const listed=replayHerbCombinations('list',[...Array.from({length:6},(_,i)=>`pair:${i}`),'answer:6']);
 assert.match(herbCombinationReason('list',listed),/AB・AC・AD・BC・BD・CDの6通り/u);
});

test('選び方の理由は、一組の値と全ての組の平均を区別する',()=>{
 const near=replaySamplingBias('near',['pick:0']);
 assert.match(samplingBiasReason('near',near,'answer:4'),/畑全体の平均/u);
 assert.match(samplingBiasReason('compare',replaySamplingBias('compare',['answer:method'])),/2と6の組を一つずつ.*平均は4/u);
});

test('母平均との比較は両端を含み、一回の標本と16通りを分けて説明する',()=>{
 const outside=replayIntervalSamples('outside',['sample']);
 assert.match(intervalSampleReason('outside',outside,'answer:inside'),/上の端は3.5.*4.5.*区間の外/u);
 const probes=Array.from({length:16},(_,i)=>`probe:${Math.floor(i/4)}:${i%4}`);
 const coverage=replayIntervalSamples('coverage',[...probes,'answer:10']);
 assert.equal(coverage.covered,10);
 assert.match(intervalSampleReason('coverage',coverage),/3通り、4通り、3通り.*16通り中10通り/u);
});

test('設問を繰り返すだけのヒントを与えない',()=>{
 for(const [id,quest] of Object.entries(newEntrances)){
  for(const [stage,scene] of quest.scenarios.entries()){
   assert.notEqual(scene.hint?.trim(),scene.prompt.trim(),`${id} 場面${stage+1}`);
  }
 }
});

test('プレイヤーが見る短い設問には問いか操作の指示がある',()=>{
 assert.equal(looksLikeHeading('知らせが道具へ届くまで'),true);
 assert.equal(looksLikeHeading('村名と束数の二枚をどこに渡すか試す'),true);
 assert.equal(looksLikeHeading('荷の重さが4のとき、針はどこを指しますか。'),false);
 for(const [id,quest] of Object.entries(newEntrances)){
  const experiment=getWorkshopExperiment(id);
  for(const [stage,scene] of quest.scenarios.entries()){
   const [shownPrompt]=[experiment?.prompts[stage]??scene.prompt].flat();
   assert.equal(looksLikeHeading(shownPrompt),false,`${id} 場面${stage+1} ${shownPrompt}`);
  }
 }
});

test('集いの各場面は正答理由と誤答ごとの困りごとを伝える',()=>{
 for(const [index,stage] of climaxSteps.entries()){
  assert.ok(stage.reason,`場面${index+1}`);
  const explanations=new Set();
  for(const [value,label] of stage.choices){
   if(value===stage.answer){assert.notEqual(stage.reason,label);continue;}
   const feedback=stage.choiceFeedback[value];
   assert.ok(feedback,`場面${index+1} ${value}`);
   assert.notEqual(feedback,stage.hint);
   explanations.add(feedback);
  }
  assert.equal(explanations.size,stage.choices.length-1);
 }
});

test('選択だけで進む設問は正解の根拠と誤答別の説明を持つ',()=>{
 for(const [id,quest] of Object.entries(newEntrances)){
  for(const [stage,scene] of quest.scenarios.entries()){
   if(scene.operationTrial||getWorkshopExperiment(id)?.prompts[stage])continue;
   const place=`${id} 場面${stage+1}`;
   assert.ok(scene.reason,`${place} に正答理由がない`);
   assert.notEqual(scene.reason,scene.prompt,place);
   const valid=new Set([scene.answer,...(scene.alternateAnswers??[])].flat());
   const seen=new Set();
   for(const [index,choice] of scene.choices.entries()){
    if(valid.has(index)){assert.notEqual(scene.reason,choice,place);continue;}
    const message=scene.choiceFeedback?.[index]??quest.choiceFeedback?.[stage]?.[index];
    assert.ok(message,`${place} 選択肢${index+1} に説明がない`);
    assert.notEqual(message,choice,place);
    assert.notEqual(message,scene.hint,place);
    assert.ok(!seen.has(message),`${place} に同じ誤答理由がある`);
    seen.add(message);
   }
  }
 }
});

test('港の掲示板は全6場面で前提と正誤の理由を示す',()=>{
 const {scenarios}=newEntrances['harbor-board-tools'];
 assert.equal(scenarios.length,6);
 for(const [stage,scene] of scenarios.entries()){
  const place=`港の掲示板 場面${stage+1}`;
  assert.ok(scene.conditions?.length,place);
  assert.match(scene.prompt,/(?:[？?]|ください。)/u,place);
  assert.notEqual(scene.prompt,scene.hint,place);
  assert.ok(scene.reason,place);
  for(const [index,choice] of scene.choices.entries()){
   if(scene.answer.includes(index)){
    assert.notEqual(scene.reason,choice,place);
   }else{
    assert.ok(scene.choiceFeedback?.[index],`${place} 選択肢${index+1}`);
    assert.notEqual(scene.choiceFeedback[index],choice,place);
   }
  }
 }
 assert.match(scenarios[0].conditions.join(' '),/1234\.5 kg.*1\.234,50 kg.*合計.*ほかの地域/u);
 assert.match(scenarios[0].choiceFeedback[1],/2469 kg.*2470 kg/u);
});

test('全地域の選択・試行・実験には、設問や選択肢と異なる正答理由がある',()=>{
 const normalize=text=>text?.trim().replace(/[。．]$/u,'').replace(/\s+/gu,' ');
 for(const [id,quest] of Object.entries(newEntrances)){
  const experiment=getWorkshopExperiment(id);
  for(const [stage,scene] of quest.scenarios.entries()){
   const place=`${id} 場面${stage+1}`;
   assert.ok(scene.reason?.trim(),`${place} に正答理由がない`);
   const shownPrompt=[experiment?.prompts[stage]??scene.prompt].flat();
   const choices=scene.choices.map((choice,i)=>quest.choiceLabels?.[stage]?.[i]??choice);
   const repeated=[scene.prompt,scene.hint,...shownPrompt,...choices].some(text=>normalize(text)===normalize(scene.reason));
   assert.ok(!repeated,`${place} の正答理由が設問・ヒント・選択肢と同じ`);
  }
 }
});

test('精読した各地域の試行は、各案が成り立つ条件を説明する',()=>{
 const reviewed=['forge-task-contexts','forge-memory-layout','forge-realtime-energy','forge-realtime-recovery','garden-viewing-geometry',
  'forge-smp-scheduling','forge-scheduler-policies','forge-virtual-workbenches','forge-memory-processing',
  'forge-link-and-load','archive-gate-states','observatory-feature-basis','observatory-learning-curves',
  'forge-memory-maintenance','forge-memory-recovery','valley-lock-orders','mountain-route-evidence',
  'archive-common-work','archive-heap-work','garden-sampling-studio','harbor-scaling-tides',
  'archive-bounded-scroll','guide-study-findings','garden-media-choices','guide-bridge-briefing',
  'workshop-pure-lists','forge-cooperative-queues','archive-regex-work','mountain-spanning-work',
  'valley-ledger-keys','archive-search-policy','garden-display-controls','guide-platform-workbench',
  'archive-pattern-work','archive-list-scrolls','guide-notice-arguments','guide-relay-team',
  'valley-ledger-pages','valley-er-model','valley-remote-queries','valley-cloud-ledgers',
  'garden-tile-proofs','garden-exhibit-sources','guide-technical-manual','guide-release-quality',
  'garden-vision-access','garden-frame-works','garden-subspace-paths','garden-color-perception',
  'garden-path-graphs','garden-nullspace-lights','observatory-learned-features','observatory-soft-clusters',
  'valley-database-pipeline','valley-query-operators','valley-query-plans',
  'observatory-iris-fieldwork','observatory-lamp-regression','observatory-prepare-records','observatory-model-search',
  'observatory-cluster-map','observatory-som-grid','observatory-tree-votes','observatory-decision-tree',
  'archive-pumping','archive-halting-review','archive-nested-work','archive-models','archive-reductions'];
 let scenarios=0;
 for(const id of reviewed){
  const quest=newEntrances[id];
  for(const [stage,scene] of quest.scenarios.entries()){
   scenarios++;
   const place=`${id} 場面${stage+1}`;
   assert.ok(scene.operationTrial,place);
   assert.ok(scene.reason?.trim(),place);
   if(scene.mode==='sequence')assert.equal(scene.orderFeedback?.length,scene.answer.length,place);
   const seen=new Set([scene.reason,scene.prompt,scene.hint,...scene.choices]);
   const acceptableChoices=new Set([scene.answer,...(scene.alternateAnswers??[])].flat());
   for(const index of scene.choices.keys()){
    if(acceptableChoices.has(index))continue;
    const message=scene.choiceFeedback?.[index];
    assert.ok(message?.trim(),`${place} 選択肢${index+1}`);
    assert.ok(!seen.has(message),`${place} 説明が重複しています`);
    seen.add(message);
   }
  }
 }
 assert.equal(scenarios,422);
});

test('花の分類方法を決める前に、同じ検証例での結果を読める',()=>{
 const {scenarios}=newEntrances['observatory-iris-fieldwork'];
 assert.match(scenarios[2].conditions[0],/20件.*長さだけは18件.*幅だけは19件.*元の目盛は19件.*目盛をそろえる方法は20件/u);
 assert.match(scenarios[3].conditions[0],/1件なら20件.*3件なら19件.*5件なら19件.*59件なら18件/u);
 assert.match(scenarios[4].conditions[0],/予測したのは11件.*本当にヴァージニカ.*全部で10件/u);
});

test('確認候補だった場面は、選んだ札か順番に応じた理由を持つ',()=>{
 const reviewed={
  'workshop-build-counter':5,'valley-recover-reading':7,'valley-ledger-io':4,
  'archive-copy-tape':4,'archive-mirror-rules':4,'archive-state-elimination':4,
  'archive-distribution-work':4,'archive-run-sorting':4,'archive-sort-work':3,
  'valley-document-model':6,'valley-map-reduce':1,'valley-parallel-queries':6,
  'harbor-work-span':3,'garden-bend-path':3,'garden-mirror-directions':6,
  'observatory-pattern-summary':3,'observatory-pulse-rates':1,
  'garden-infinite-patterns':5,'garden-trellis-recurrences':6,'garden-feast-counts':6,
  'guide-community-notices':2,'guide-ethical-lenses':5,'guide-travel-data':2,
  'guide-mentored-work':5,'guide-notice-review':1,'tower-internet-networks':3,
  'tower-routing-choices':5,'guide-web-counter':5,'guide-technology-values':2,
  'guide-river-observations':5,'archive-calculation-instruments':5,'guide-rights-exhibit':2,
  'guide-source-review':1,'guide-release-safeguards':1,'valley-record-lifecycle':1,
  'valley-agreed-ledgers':3,'valley-analysis-pilot':1,'workshop-analysis-limits':3,
  'workshop-safe-transform':5,'workshop-type-equations':4,'workshop-attribute-trees':3,
  'workshop-starting-tools':1,'workshop-recompiling-tools':1,'workshop-four-trays':2,
 };
 for(const [id,number] of Object.entries(reviewed)){
  const place=`${id} 場面${number}`,scene=newEntrances[id].scenarios[number-1];
  assert.ok(scene.reason?.trim(),place);
  assert.notEqual(scene.reason,scene.hint,place);
  if(scene.mode==='sequence'){
   assert.equal(scene.orderFeedback?.length,scene.answer.length,place);
   assert.equal(new Set(scene.orderFeedback).size,scene.answer.length,place);
  }
  for(const index of scene.choices.keys()){
   if(scene.answer.includes(index))continue;
   assert.ok(scene.choiceFeedback?.[index]?.trim(),`${place} 選択肢${index+1}`);
  }
 }
});

test('四つの土地の専用設問には根拠があり、誤った札と順序を説明する',()=>{
 for(const [id,{scenarios}] of Object.entries(fourQuests)){
  for(const [index,scene] of scenarios.entries()){
   const place=`${id} 場面${index+1}`;
   assert.notEqual(scene.prompt,scene.hint,place);
   assert.ok(!looksLikeHeading(scene.prompt),place);
   assert.ok(scene.reason?.trim(),place);
   assert.notEqual(scene.reason,scene.hint,place);
   if(scene.mode==='sequence')assert.equal(scene.orderFeedback?.length,scene.answer.length,place);
   if(id==='garden-logic')continue;
   for(const [i,choice] of scene.choices.entries()){
    if(scene.answer.includes(i)){
     assert.notEqual(scene.reason,choice,place);
    }else{
     assert.ok(scene.choiceFeedback?.[i]?.trim(),`${place} 選択肢${i+1}`);
     assert.notEqual(scene.choiceFeedback[i],choice,place);
    }
   }
  }
 }
});

test('実験の確認では到達条件を満たしたときの測定結果を比較する',()=>{
 const joint=changingConditions([measurement('腕の動き出しを比べよう。',
  [['load','荷',{'2':'軽い荷','4':'重い荷'}],['push','力',{'2':'弱い力','4':'強い力'}]],
  ({load,push})=>[['加速',Number(push)/Number(load)]],[{load:2,push:4},{load:4,push:4}])]);
 const result=replayWorkshopTrial(joint,0,['run','push:4','run','load:4','run','push:2']);
 assert.equal(result.done,true);
 assert.equal(experimentReviewReason(result),'力を「強い力」にそろえると、荷が「軽い荷」のとき加速は「2」、荷が「重い荷」のときは「1」でした。');
});

test('条件を一つだけ変えた観察を選び、結果が同じ場合も伝える',()=>{
 const lamp=changingConditions([measurement('灯りの色を比べよう。',
  [['color','油',{'red':'赤','blue':'青'}],['wind','風',{'still':'なし','moving':'あり'}]],
  ({wind})=>[['炎の高さ',wind==='still'?3:2]],[{color:'red',wind:'still'},{color:'blue',wind:'still'},{color:'red',wind:'moving'}])]);
 const result=replayWorkshopTrial(lamp,0,['run','color:blue','run','color:red','wind:moving','run']);
 assert.equal(experimentReviewReason(result),'油を「赤」にそろえると、風が「なし」のとき炎の高さは「3」、風が「あり」のときは「2」でした。');
 const both=changingConditions([measurement('灯りの色を比べよう。',
  [['color','油',{'red':'赤','blue':'青'}]],()=>[['炎の高さ',3]],[{color:'red'},{color:'blue'}])]);
 assert.match(experimentReviewReason(replayWorkshopTrial(both,0,['run','color:blue','run'])),/どちら|ときも.*「3」/u);
});

test('すべての実験場面で操作を記録して、最後に観察結果や理由を読める',()=>{
 const rows=reviewEveryExperiment();
 assert.ok(rows.length>0);
 const incomplete=rows.filter(({done,reason,prompt})=>!done||!reason.trim()||reason.trim()===prompt.trim());
 assert.deepEqual(incomplete,[]);
});

test('回転、関節、荷物を測る各場面は結果が変わる理由を説明する',()=>{
 const reviewed={
  'workshop-adjust-a-joint-for-inertia-and-speed':[/重さを2から4.*加速は2から1/u,/反対向き.*通り過ぎる/u,/2を超える力.*距離に比例/u],
  'workshop-choose-a-rotation-for-a-lantern-between-two-key-poses':[/軸.*出発の向きが違い/u,/計20°.*計340°/u],
  'workshop-accelerate-a-repeated-small-rotation-and-check-its-numerical-drift':[/64回から1回.*丸めた値/u,/伸び縮み.*向きのずれ/u],
  'workshop-place-a-two-joint-arm-and-hold-a-fragile-jar':[/腕が右に2本.*手先/u,/ひじが.*棚に当た/u,/力5.*滑り.*力9.*割れ/u],
  'workshop-judge-when-round-cargo-touches-and-predict-its-rebound':[/半径2より内側/u,/合計が3.*触れ/u,/同じ速度1.*速度の差は2/u],
  'workshop-track-a-cart-in-two-frames-and-remove-background-motion':[/差の合計が0/u,/柵は地面に固定.*右へ2/u,/似た模様がない.*位置は未確認/u],
 };
 for(const [id,expected] of Object.entries(reviewed)){
  const {scenarios}=newEntrances[id];
  assert.equal(scenarios.length,expected.length,id);
  for(const [index,scene] of scenarios.entries())assert.match(scene.reason,expected[index],`${id} 場面${index+1}`);
 }
});

test('塔と谷の実験は、条件を変えて結果が変わる理由を場面ごとに示す',()=>{
 const reviewed={
  'tower-wired-wireless':[/届け先の印/u,/余白18ます/u,/元の印と異なる/u,/方向ごとに通り道/u,/残りは2刻/u,/相手が静か/u,/送り手だけでは区別/u,/今いる場所まで合図/u],
  'tower-campus-lan':[/青の組の口/u,/口1だけ/u,/出口は札の番号/u,/Aを起点に/u,/B経由でA/u,/最初|まず学び舎の箱/u,/二本とも同じ塔/u,/四刻で8通/u,/毎刻18通/u],
  'tower-mobile-handoff':[/3目盛り/u,/今いる区域を記/u,/北1と北2は同じ区域/u,/帳面の登録は北/u,/返事は北へ/u,/谷の奥では/u,/5刻から2刻/u,/9番に取り直す/u],
  'tower-programmable-relay':[/毎刻3通/u,/三刻で9通/u,/村に使える控え/u,/控えにない99番/u,/普段は4通/u,/書庫への札は中継塔に残/u,/書庫への出口が分かりません/u,/200番を付ける/u,/学び舎100番/u,/到達だけでは見つからない/u],
  'valley-program-query':[/束数を村名として/u,/5と2を足した7束/u,/途中で途切れた場合/u,/四束以上では5束/u,/B村にも印/u,/札がない日/u],
  'valley-transaction-rules':[/途中で失敗/u,/確定していない一束/u,/途中では値が変わらず/u,/S4が加わっても/u,/二人とも休憩/u],
  'valley-ledger-normalization':[/申込がなくても/u,/セージと一致する行/u,/村番号だけでは/u,/村名へ二段階/u,/元にない配達/u,/村までは決まりません/u,/二冊を合わせて/u],
  'valley-index-tuning':[/返したい品名/u,/開く頁は0/u,/合計18頁/u,/8から12へ4頁/u,/目次なしの合計16頁/u,/合計44行/u,/三か所を一緒に/u],
 };
 for(const [id,expected] of Object.entries(reviewed)){
  const {scenarios}=newEntrances[id];
  assert.equal(scenarios.length,expected.length,id);
  for(const [index,scene] of scenarios.entries())assert.match(scene.reason,expected[index],`${id} 場面${index+1}`);
 }
});

test('実行した条件の結果は、その後に設定を変えても確認できる',()=>{
 const events=playEvents([{
  prompt:'灯りが点く条件を見つけよう。',
  controls:{light:'点ける',dark:'消す'},
  start:()=>({lit:false}),
  send:(_,action)=>({lit:action==='light',note:'条件を変えました。'}),
  read:({lit})=>[['場所','東門'],['灯り',lit?'点いた':'消えた']],
  checks:{'灯りが消えている':({lit})=>!lit,'灯りが点く':({lit})=>lit},
 }]);
 const result=replayWorkshopTrial(events,0,['run','light','run','dark']);
 assert.equal(result.done,true);
 assert.match(experimentReviewReason(result),/灯りが点く.*点いた/u);
 assert.doesNotMatch(experimentReviewReason(result),/場所/u);
});

test('操作試行の確認は問いや正解選択肢をそのまま表示しない',()=>{
 const scenario={prompt:'どの道を選べば水が届きますか？',choices:['東へ進む'],answer:[0],hint:'東へ進む'};
 assert.equal(trialReviewReason(scenario,['東の溝が低く、そこから畑へ水が流れました。']), '東の溝が低く、そこから畑へ水が流れました。');
});

test('操作試行の説明には、一般的なヒントより実行結果にある理由を使う',()=>{
 const scene={prompt:'どの棚へ札を置くと乾きますか？',choices:['外の棚へ置く'],answer:[0],hint:'置く場所を確かめましょう。'};
 assert.equal(trialReviewReason(scene,[
  '外の棚へ置く。',
  '外の棚。',
  '風が通るので、水がたまらず札が乾きました。',
 ],['外の棚']),'風が通るので、水がたまらず札が乾きました。');
});

test('ノノの説明は、道ごとの向きと実際に進んだ距離を使う',()=>{
 const level=levels.find(level=>level.id==='two-paths');
 const success=pathReview(runScenarios(level,['forward','ifWall','forward']),'灯り');
 assert.match(success,/曲がり道.*壁があるので右を向きました.*右へ1マス、続いて下へ1マス/u);
 assert.match(success,/まっすぐな道.*壁がないので、そのまま.*右へ2マス/u);
 const failure=pathReview(runScenarios(level,['forward','forward']),'灯り');
 assert.match(failure,/曲がり道.*壁に向かって進もうとして/u);
 assert.doesNotMatch(failure,/まっすぐな道/u);
});

test('中継塔、関所、鍛冶街と駅の操作は、実際に足りない条件を説明する',()=>{
 for(const [id,quest] of Object.entries({...towerGateQuests,...forgeStationQuests}))assert.ok(quest.reason?.trim(),id);
 assert.throws(()=>towerGateReplay('tower-forward',['A:east']),/知らせA.*風の港町.*西の中継所/u);
 assert.throws(()=>towerGateReplay('tower-packets',['2']),/2番.*1番.*抜けます/u);
 assert.throws(()=>towerGateReplay('tower-retry',['send','send']),/まだ届く途中/u);
 assert.throws(()=>towerGateReplay('gate-integrity',['spot:0','restore']),/東の橋.*控えでも同じ/u);
 assert.throws(()=>forgeStationReplay('forge-bits',['toggle:0','check']),/4です。目標の5より1足りません/u);
 assert.throws(()=>forgeStationReplay('forge-cpu',['fetch','execute']),/何をするかはまだ読み解いていません/u);
 assert.throws(()=>forgeStationReplay('forge-cache',['cache','cache']),/注文はB.*棚にあるのはA/u);
 assert.throws(()=>forgeStationReplay('station-fcfs',['A']),/荷物A.*9時20分.*荷物B.*9時/u);
 assert.throws(()=>forgeStationReplay('station-lock',['take:A','take:B']),/Aが使っています.*Bは返されてから/u);
 assert.throws(()=>forgeStationReplay('station-memory',['slot:0','slot:2','place']),/間にすき間/u);
});

test('花札の仕分けは、未確認の札と二度数えた札を区別する',()=>{
 const mixed=['blue','red','blue'];
 const all=flowerAttemptReason(runFlowers(flowerTracePrograms.all,mixed),mixed);
 assert.match(all,/青い札は2枚.*知らせた2が一致/u);
 const unfinished=flowerAttemptReason(runFlowers(flowerTracePrograms.first,mixed),mixed);
 assert.match(unfinished,/知らせた数は1.*青い札が1枚残っています/u);
 const repeated=flowerAttemptReason(runFlowers(['take','blue','blue','report'],['blue']),['blue']);
 assert.match(repeated,/知らせた数は2.*同じ青い札をもう一度/u);
});
