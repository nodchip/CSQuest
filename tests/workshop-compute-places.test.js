import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopComputePlacesTrials} from '../src/workshop-compute-places.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopComputePlacesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1,0]);
 assert.deepEqual(trials.elastic.run([0]).plot.rows.map(r=>r[2]),['2','3','1']);
 assert.deepEqual(trials.costs.run([2]).plot.rows.map(r=>r[4]),['12','10','13']);
 assert.deepEqual(trials.quantum.run([1]).plot.rows.map(r=>r.slice(1)),[['50%','50%'],['100%','0%'],['0%','100%']]);
 assert.match(trials.local.run([0]).plot.rows[1][2],/共有を待機/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compute-places';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='parallel-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-archive-api"]),false);
 assert.equal(visible(["workshop-packet-load"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(workshopComputePlacesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compute-places";
 const trials=[[[["job:road","run"],"必要な仕事ができない"],[["job:counter","run"],"仕事を引き受けられるか 引き受けられる"],[["job:compute","station:studios","run"],"仕事を引き受けられるか 引き受けられる"],[["job:phase","station:mirror","run"],"仕事を引き受けられるか 引き受けられる"],[["job:road","station:lantern","run"],"仕事を引き受けられるか 引き受けられる"]],[[["run"],"待っている仕事 1件"],[["staff:two","run"],"待っている仕事 0件"],[["load:seven","staff:three","run"],"待っている仕事 0件"],[["load:two","run"],"戻せる係 2人"],[["staff:one","run"],"戻せる係 0人"]],[[["run"],"全体が終わる時点 12刻目"],[["people:two","run"],"全体が終わる時点 10刻目"],[["place:far","run"],"全体が終わる時点 13刻目"]],[[["run"],"丸の印 50%、角の印 50%"],[["way:again","run"],"丸の印 100%、角の印 0%"],[["way:turn","run"],"丸の印 0%、角の印 100%"]],[[["link:outage","run"],"点灯した回数 1回"],[["rule:nearby","run"],"まだ知らせていない回数 2回"],[["link:restored","run"],"知らせた回数 3回、まだ知らせていない回数 0回"]]];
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
