import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {modernIdeFacilitiesForReservationWork} from '../src/workshop-inspect-a-running-reservation-and-retest-after-an-ide-refactor.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=modernIdeFacilitiesForReservationWork;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["3","5","false"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["仕事を頼んだ場所・関連する試験を探す","名前や構造を直し、意味が変わっていないか確認","提案を読み、要件・権限とテストに照らし、変更を承認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-inspect-a-running-reservation-and-retest-after-an-ide-refactor';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-a-version-range-and-a-lockfile-before-updating-a-component"]),false);
 assert.equal(visible(["workshop-link-a-requirement-a-design-diagram-and-a-test-result"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(modernIdeFacilitiesForReservationWork).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-inspect-a-running-reservation-and-retest-after-an-ide-refactor";
 const trials=[[[["run"],"空き札3枚、申し込み5枚"],[["point:end","run"],"申し込みを断った"],[["request:two","point:pause","run"],"空き札3枚、申し込み2枚"],[["point:end","run"],"申し込みを受けた"]],[[["run"],"元の返事と同じ"],[["edit:clear","run"],"控えに書いた名前 空き札"],[["request:three","run"],"申し込みの結果 札を渡した"],[["edit:compare","request:five","run"],"札が足りないのに受け付けた"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
