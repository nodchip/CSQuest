import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopGuardTheToolsAndTheirMapsTrials} from '../src/workshop-guard-the-tools-and-their-maps.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopGuardTheToolsAndTheirMapsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.addresses.run([trials.addresses.answer].flat()).plot.rows.map(r=>r[2]),["許可","拒否","拒否","条件付きで許可"]);
 assert.deepEqual(trials.device.run([trials.device.answer].flat()).plot.rows.map(r=>r[3]),["可","可","拒否","拒否"]);
 assert.deepEqual(trials.throughput.run([trials.throughput.answer].flat()).plot.rows.map(r=>r[2]),["12刻","10刻"]);
 assert.deepEqual(trials.transfer.run([trials.transfer.answer].flat()).plot.rows.map(r=>r[1]),["分離","保護","スループット"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-guard-the-tools-and-their-maps';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='inside-the-operating-system')?.available.includes(id)??false;
 assert.equal(visible(["workshop-ask-the-system-through-its-interface"]),false);
 assert.equal(visible(["workshop-a-clock-that-returns-the-bench"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopGuardTheToolsAndTheirMapsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-guard-the-tools-and-their-maps";
 const trials=[[[["run"],"返事 自分の台帳を読めた"],[["task:other","run"],"返事 隣の台帳を開けない"],[["task:direct","run"],"返事 道具への直接の指図は通らない"],[["task:desk","run"],"返事 窓口が頼みを受け付けた"]],[[["run"],"他の係の頼み 通った、道具の範囲外 通った"],[["gate:checked","run"],"他の係の頼み 止めた、道具の範囲外 通った"],[["gate:open","map:limited","run"],"他の係の頼み 通った、道具の範囲外 止めた"],[["gate:checked","run"],"他の係の頼み 止めた、道具の範囲外 止めた"]],[[["run"],"三件が終わる時刻 4、8、12刻"],[["work:overlap","run"],"三件が終わる時刻 4、7、10刻"]],[[["run"],"荷が進めるか 棚の分担を決めるまで保留"],[["store:split","run"],"荷が進めるか 照合係に札を渡すまで保留"],[["stamp:assigned","run"],"荷が進めるか 三件を確認して進めた"]]];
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
