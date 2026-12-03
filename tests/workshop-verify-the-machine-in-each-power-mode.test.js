import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyPowerModes} from '../src/workshop-verify-the-machine-in-each-power-mode.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=verifyPowerModes;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.defaults.run([trials.defaults.answer].flat()).plot.rows.map(r=>r[3]),["二つとも範囲内","画面が範囲外","本体が範囲外"]);
 assert.deepEqual(trials.energy.run([trials.energy.answer].flat()).plot.rows.map(r=>r[3]),["55 W","8 W","2.5 W","0.3 W","171.6 Wh"]);
 assert.deepEqual(trials.claim.run([trials.claim.answer].flat()).plot.rows.map(r=>r[1]),["同じ設定、入力、電力計と測定範囲","版、製品の種類、機能ごとの条件、試験方法","対象の規格に沿った適合の記録と認められた第三者の認証","部材、修理、使い方や廃棄の追加資料"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-verify-the-machine-in-each-power-mode';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='keep-the-workshops-machines-usable-over-time')?.available.includes(id)??false;
 assert.equal(visible(["workshop-weigh-the-parts-the-guild-takes-back"]),false);
 assert.equal(visible(["workshop-count-all-the-power-used-by-the-computing-hall"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(verifyPowerModes).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-verify-the-machine-in-each-power-mode";
 const trials=[[[["run"],"灯りの約束 守った、台の約束 守った"],[["option:b","run"],"灯りの約束 過ぎた"],[["option:c","run"],"台の約束 過ぎた"]],[[["run"],"一日で使う力 132.6"],[["option:b","run"],"一日で使う力 171.6"],[["work:busy","run"],"一日で使う力 215.6"],[["option:a","run"],"一日で使う力 220.6"]],[[["run"],"休む時刻の二つの条件"],[["evidence:consumption","run"],"この使い方での一日分"],[["evidence:whole","run"],"記録に入れた期間での環境への影響"]]];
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
