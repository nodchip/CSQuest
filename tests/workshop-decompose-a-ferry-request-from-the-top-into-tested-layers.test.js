import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {topDownLayeredFerryService} from '../src/workshop-decompose-a-ferry-request-from-the-top-into-tested-layers.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=topDownLayeredFerryService;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["受付へ申し込む","倉庫で調べ、確認後に新しい受付を記録","読み戻しと保存の規則を担当"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["前から後まで役割を分ける層構造","読み出すデータと配置を中心に検討","イベントを受ける構成を検討"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-decompose-a-ferry-request-from-the-top-into-tested-layers';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-separate-a-public-reservation-operation-from-its-storage-details"]),false);
 assert.equal(visible(["workshop-trace-dependencies-and-keep-related-reservation-work-together"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(topDownLayeredFerryService).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-decompose-a-ferry-request-from-the-top-into-tested-layers";
 const trials=[[[["run"],"満員なのに受け付けの札が出た"],[["route:through","run"],"断り、別の便を案内した"],[["space:open","run"],"一席を受け付けた"]],[[["run"],"申し込みが控えの場所に届いた"],[["task:count","plan:record","run"],"同じ様式で人数を出せた"],[["task:notice","plan:events","run"],"地図の係と広場の係が別々に受け取った"]]];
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
