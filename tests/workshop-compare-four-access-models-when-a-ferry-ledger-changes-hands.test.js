import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {compareFerryAccessModels} from '../src/workshop-compare-four-access-models-when-a-ferry-ledger-changes-hands.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=compareFerryAccessModels;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["持ち主が期限付きで読む権限を渡せる","中央の区分規則が所有者の共有の判断にも優先","運行係の役を持つ者に日程の更新を許す","依頼者と名簿の地区、時刻、操作が条件に一致する場合に許す"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["名簿と利用者に対する１照会","所属と役割の権限で２照会","頼んだ人の地区、対象の地区、時刻の３件を調べる。手元の控えは使わない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-four-access-models-when-a-ferry-ledger-changes-hands';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-foundations')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-a-private-ferry-counter-that-meets-the-wait-time-limit"]),false);
 assert.equal(visible(["workshop-combine-an-ai-alert-with-a-second-signal-and-compare-errors"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(compareFerryAccessModels).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-four-access-models-when-a-ferry-ledger-changes-hands";
 const trials=[[[["run"],"その人が帳面を開けるか 開ける"],[["user:prior","run"],"その人が帳面を開けるか 開けない"],[["policy:central","user:holder","run"],"その人が帳面を開けるか 開けない"],[["user:audit","run"],"その人が帳面を開けるか 開ける"],[["policy:job","user:holder","run"],"その人が帳面を開けるか 開ける"],[["policy:checks","user:audit","run"],"その人が帳面を開けるか 開ける"]],[[["run"],"開いた回数 1回"],[["policy:job","run"],"開いた回数 2回"],[["policy:checks","run"],"開いた回数 3回"]]];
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
