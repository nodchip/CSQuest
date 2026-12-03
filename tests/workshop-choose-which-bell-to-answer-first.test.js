import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {bellToAnswerFirst} from '../src/workshop-choose-which-bell-to-answer-first.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=bellToAnswerFirst;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,1,2]);
 assert.deepEqual(trials.circuit.run([trials.circuit.answer].flat()).plot.rows.map(r=>r[2]),["受信したという通知","有効で優先度の高い通知","受信したバイトそのもの","バイトを集めた知らせ"]);
 assert.deepEqual(trials.vector.run([trials.vector.answer].flat()).plot.rows.map(r=>r[2]),["0x08000201","0x08000241"]);
 assert.deepEqual(trials.priority.run([trials.priority.answer].flat()).plot.rows.map(r=>r[3]),["IRQ3を先に処理","割込みが許されていればIRQ4を先に進める","IRQ3を終えて元の作業へ","この例では受付再開後にIRQ4を先に処理"]);
 assert.deepEqual(trials.respond.run([trials.respond.answer].flat()).plot.rows.map(r=>r[2]),["どの割込みか、何が読み出せるか","バッファの空き、フラグを処理する方法","別の通知の応答を長く遅らせない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-which-bell-to-answer-first';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='connect-the-workshops-devices-without-losing-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-pass-each-parcel-once-through-the-hatch"]),false);
 assert.equal(visible(["workshop-read-the-status-before-taking-the-parcel"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(bellToAnswerFirst).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-which-bell-to-answer-first";
 const trials=[[[["run"],"窓から持ち帰った札 取っていない"],[["check:slip","run"],"窓から持ち帰った札 青の荷札"],[["check:both","run"],"荷が来た、窓から持ち帰った札 青の荷札"]],[[["run"],"見た札の位置 3番目"],[["offset:slots","run"],"見た札の位置 19番目"],[["bell:fire","run"],"向かう場所 134,218,304番"],[["offset:only","run"],"見た札の位置 4番目"]],[[["water","first","fire","guess","second","finish","finish","run"],"終わった順 火鐘、水鐘"],[["reset","stop","water","fire","run"],"待っている鐘 水鐘、火鐘"],[["open","guess","second","finish","first","finish","run"],"終わった順 火鐘、水鐘"]],[[["run"],"準備ができていないので置けない"],[["work:all","run"],"窓口が空くまで 6刻"],[["work:later","run"],"窓口が空くまで 2刻、普通の仕事に戻ってから使う時間 4刻"]]];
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
