import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopTestOneLedgerSettingTrials} from '../src/workshop-test-one-ledger-setting.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopTestOneLedgerSettingTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,[0,2,1],2,0]);
 assert.deepEqual(trials.tests.run([trials.tests.answer].flat()).plot.rows.map(r=>r[1]),["検索用の索引を自動で作る設定で、二表を合わせる時間は変わるか","アプリは同じSQLを発行し、出た行数と合計を確認","同じSQLiteで自動索引の設定だけを切り替える","二つの大きさで、各設定を交互の順で複数回実行"]);
 assert.deepEqual(trials.prepare.run([trials.prepare.answer].flat()).plot.rows.map(r=>r[0]),["アプリ","データベース","OSと保存装置","対象外の時間"]);
 assert.deepEqual(trials.trace.run([trials.trace.answer].flat()).plot.rows.map(r=>r[1]),["1.94 ms","95.15 ms"]);
 assert.deepEqual(trials.trace.run([trials.trace.answer].flat()).plot.rows.map(r=>r[2]),["0.13 ms","1.04 ms"]);
 assert.deepEqual(trials.trace.run([trials.trace.answer].flat()).plot.rows.map(r=>r[3]),["320 / 1595","2300 / 11494"]);
 assert.deepEqual(trials.explain.run([trials.explain.answer].flat()).plot.rows.map(r=>r[1]),["両方の表をスキャン","片方を走査し、他方はBloomフィルターと自動索引を使う","まだこの実験の対象外"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-test-one-ledger-setting';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='trust-the-workshop-copy')?.available.includes(id)??false;
 assert.equal(visible(["workshop-track-the-slow-path"]),false);
 assert.equal(visible(["workshop-listen-for-the-busy-step"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopTestOneLedgerSettingTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-test-one-ledger-setting";
 const trials=[[[["run"],"照合した注文 4件"],[["index:on","run"],"調べた控え 4枚"]],[[["read","run"],"まだ照合する帳面がそろっていない"],[["prepare","switch","read","run"],"照合した注文 4件"]],[[["run"],"調べた控え 16枚"],[["index:on","run"],"札を立てた枚数 4枚"],[["size:long","run"],"調べた控え 12枚"],[["index:off","run"],"調べた控え 144枚"]],[[["run"],"調べた控え 4枚"],[["guard:skip","run"],"調べた控え 2枚"]]];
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
