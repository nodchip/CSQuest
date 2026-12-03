import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopChooseWhichCheckToPayForTrials} from '../src/workshop-choose-which-check-to-pay-for.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopChooseWhichCheckToPayForTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.space.run([trials.space.answer].flat()).plot.rows.map(r=>r[1]),["1ビット","3ビット","4ビット"]);
 assert.deepEqual(trials.space.run([trials.space.answer].flat()).plot.rows.map(r=>r[2]),["25%","75%","100%"]);
 assert.deepEqual(trials.rules.run([trials.rules.answer].flat()).plot.rows.map(r=>r[2]),["位置は分からない","この例では訂正しない","一箇所なら位置を直す"]);
 assert.deepEqual(trials.measured.run([trials.measured.answer].flat()).plot.rows.map(r=>r[1]),["0.338 ms","0.892 ms","0.852 ms"]);
 assert.deepEqual(trials.measured.run([trials.measured.answer].flat()).plot.rows.map(r=>r[2]),["0.122 ms","0.402 ms","0.783 ms"]);
 assert.deepEqual(trials.measured.run([trials.measured.answer].flat()).plot.rows.map(r=>r[3]),["—","—","0.913 ms"]);
 assert.deepEqual(trials.choice.run([trials.choice.answer].flat()).plot.rows.map(r=>r[1]),["全体の確認ビット","この例のCRC","この例のSECDED"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-which-check-to-pay-for';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='keep-the-workshop-running')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-a-spare-ledger"]),false);
 assert.equal(visible(["workshop-record-before-moving-the-shelf"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopChooseWhichCheckToPayForTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-which-check-to-pay-for";
 const trials=[[[["run"],"増えた印 1個"],[["scheme:crc","run"],"増えた印 3個"],[["scheme:extended","run"],"増えた印 4個"]],[[["run"],"変わった印を知らせる"],[["damage:pair","run"],"検査では分からない"],[["scheme:extended","run"],"変わった印を知らせる"],[["damage:single","run"],"一つをその場で直せる"]],[[["run"],"送り直し 8拍"],[["scheme:extended","run"],"送り直し 0拍"]],[[["run"],"札に書ける"],[["job:remote","run"],"その場では直せない"],[["scheme:extended","run"],"札に書け、その場で直せる"]]];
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
