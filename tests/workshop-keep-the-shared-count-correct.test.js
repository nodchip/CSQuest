import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {sharedCountCorrect} from '../src/workshop-keep-the-shared-count-correct.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=sharedCountCorrect;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.shared.run([trials.shared.answer].flat()).plot.rows.map(r=>r[2]),["今の命令で使う値や結果","共有メモリの値の一部など","完成した伝票、共通の合計","命令の位置など"]);
 assert.deepEqual(trials.order.run([trials.order.answer].flat()).plot.rows.map(r=>r[3]),["5","6"]);
 assert.deepEqual(trials.measure.run([trials.measure.answer].flat()).plot.rows.map(r=>r[2]),["同じプロセス、異なるスレッドID","合計10,000","参加したスレッド2"]);
 assert.deepEqual(trials.mix.run([trials.mix.answer].flat()).plot.rows.map(r=>r[1]),["命令を取得し、解読し、実行する","不可分の加算と完了待ち","一つの命令で複数の値に同じ操作をするSIMD"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-the-shared-count-correct';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='see-how-the-workshop-runs-its-instructions')?.available.includes(id)??false;
 assert.equal(visible(["workshop-follow-an-instruction-through-the-bench"]),false);
 assert.equal(visible(["workshop-sort-the-orders-by-how-they-run"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(sharedCountCorrect).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-the-shared-count-correct";
 const trials=[[[["read:east","run"],"東の係の札 4、東の係の仕事 読み終わった、西の係の札 まだない"],[["reset","read:west","run"],"西の係の札 4"]],[[["read:east","read:west","write:east","write:west","run"],"棚の帳面 5"],[["reset","add:west","add:east","run"],"棚の帳面 6"]],[[["run"],"帳面に残った印 5,000"],[["ready:west","run"],"終わった知らせ 西の係"],[["ready:both","run"],"帳面に残った印 10,000"]],[[["read:both","run"],"係の一方が書いた数が消えた"],[["write:each","read:first","run"],"控えの確認 次の係を待つ"],[["read:both","run"],"仕上がりと帳面がそろった"]]];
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
