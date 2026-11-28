import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopKeepAnOldToolWorkingInANewShopTrials} from '../src/workshop-keep-an-old-tool-working-in-a-new-shop.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopKeepAnOldToolWorkingInANewShopTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.uses.run([trials.uses.answer].flat()).plot.rows.map(r=>r[0]),["秘密の記録","多数の通信","音の再生","並列で行う記録の更新","別の機械に分けた仕事"]);
 assert.deepEqual(trials.responses.run([trials.responses.answer].flat()).plot.rows.map(r=>r[1]),["照合なし：秘密を読めた","4口を確認","4刻：再生後に1個到着、残り1個、音切れ1回","乙が１を書く"]);
 assert.deepEqual(trials.responses.run([trials.responses.answer].flat()).plot.rows.map(r=>r[2]),["所有者を照合：別人なので拒否","準備済みの1口を確認","4刻：再生後に1個到着、残り2個、音切れ0回","乙が２を書き鍵を返す"]);
 assert.deepEqual(trials.distributed.run([trials.distributed.answer].flat()).plot.rows.map(r=>r[1]),["1","1"]);
 assert.deepEqual(trials.distributed.run([trials.distributed.answer].flat()).plot.rows.map(r=>r[2]),["なし","あり"]);
 assert.deepEqual(trials.evolution.run([trials.evolution.answer].flat()).plot.rows.map(r=>r[1]),["使える","窓口なし","使える"]);
 assert.deepEqual(trials.evolution.run([trials.evolution.answer].flat()).plot.rows.map(r=>r[2]),["約束の範囲を保てない","窓口なし","検査で拒否"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-an-old-tool-working-in-a-new-shop';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='tools-under-one-operating-system')?.available.includes(id)??false;
 assert.equal(visible(["workshop-the-same-system-in-different-places"]),false);
 assert.equal(visible(["workshop-choose-a-plan-for-each-machine"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopKeepAnOldToolWorkingInANewShopTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
