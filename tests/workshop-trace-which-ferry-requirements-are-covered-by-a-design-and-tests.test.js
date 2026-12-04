import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {traceRequirementsToFerryDesignAndTests} from '../src/workshop-trace-which-ferry-requirements-are-covered-by-a-design-and-tests.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=traceRequirementsToFerryDesignAndTests;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["空き2で1席、残り1を確認","実行した記録がない","通知する・しない両方の試験なし"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["満員のとき、拒否して残席が変わらないことを確認","希望の設定がない・あり・変更でどうなるかを決める","変えた要件と関係する試験・結果の版を結び直す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-trace-which-ferry-requirements-are-covered-by-a-design-and-tests';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-class-entity-and-sequence-diagrams-for-a-ferry-reservation"]),false);
 assert.equal(visible(["workshop-choose-data-structures-and-a-storage-index-for-a-trip-api"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(traceRequirementsToFerryDesignAndTests).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-trace-which-ferry-requirements-are-covered-by-a-design-and-tests";
 const trials=[[[["run"],"試した控え 読める"],[["rule:full","run"],"その約束を確かめる控えがない"],[["rule:notice","run"],"まだ決まっていない"]],[[["run"],"新しい窓口の控えはない"],[["edition:new","run"],"そろった約束 空きのある舟の席を取る"],[["runSet:complete","run"],"知らせを希望した人にだけ送る"]]];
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
