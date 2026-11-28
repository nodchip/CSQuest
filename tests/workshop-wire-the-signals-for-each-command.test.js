import test from 'node:test';
import assert from 'node:assert/strict';
import {signalsForEachCommand} from '../src/workshop-wire-the-signals-for-each-command.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=signalsForEachCommand;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,1]);
 assert.deepEqual(trials.decode.run([trials.decode.answer].flat()).plot.rows.map(r=>r[3]),["42","43","57","49","60"]);
 assert.deepEqual(trials.loadStore.run([trials.loadStore.answer].flat()).plot.rows.map(r=>r[3]),["棚の値9をレジスタへ","レジスタにあった4を棚へ","計算結果5をレジスタへ"]);
 assert.deepEqual(trials.branch.run([trials.branch.answer].flat()).plot.rows.map(r=>r[2]),["順番に次の位置へ","順番に次の位置へ","指定した分岐先へ"]);
 assert.deepEqual(trials.invalid.run([trials.invalid.answer].flat()).plot.rows.map(r=>r[2]),["決めた場所に対してだけ出す","どこにも出さない","使う計算機では停止や例外などを別に決める"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-wire-the-signals-for-each-command';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-the-path-that-runs-the-workshops-machine')?.available.includes(id)??false;
 assert.equal(visible(["workshop-let-the-carrier-move-the-crates"]),false);
 assert.equal(visible(["workshop-compare-one-long-step-with-two-short-ones"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(signalsForEachCommand).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
