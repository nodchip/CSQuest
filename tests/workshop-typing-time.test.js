import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopTypingTimeTrials} from '../src/workshop-typing-time.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopTypingTimeTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1,0]);
 assert.deepEqual(trials.timing.run([1]).plot.rows.map(r=>r[2]),['実行前のコンパイルで型エラー','実行前のコンパイルで型エラー','最後の表示まで実行','実行中に TypeError']);
 assert.deepEqual(trials.repair.run([0]).plot.rows.map(r=>r.slice(2)),[['TypeError','いいえ'],['8','はい'],['「62」になる','いいえ']]);
 assert.match(trials.holes.run([1]).plot.rows[1][2],/NameError/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-typing-time';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='typed-lanterns')?.available.includes(id)??false;
 assert.equal(visible(["workshop-debug-repair"]),false);
 assert.equal(visible(["workshop-typed-lanterns"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(workshopTypingTimeTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-typing-time";
 const trials=[[[["run"],"動かす前に調べる"],[["bench:late","run"],"最後まで進み、8個の灯りを用意した"],[["route:right","run"],"いま使った指示で止まった"],[["bench:early","run"],"分かれ道の指示に不整合があり動かせない"]],[[["run"],"数と文字は一緒に足せない"],[["values:numeric","run"],"8個を用意できる"],[["values:text","run"],"文字の「62」"]],[[["run"],"備考の札は入らない"],[["card:number","run"],"数として足せる"],[["rack:marked","card:text","run"],"札の印で数か区別してから足す"],[["rack:mixed","run"],"使うときに何の札か確かめてから足す"]],[[["run"],"動く前に、仕事札が見つからないと分かった"],[["bench:late","run"],"札の要らない道なので最後まで動いた"],[["route:right","run"],"仕事を頼んだ所で札が見つからなかった"]],[[["run"],"数の札が使える"],[["check:run","run"],"必要な8個に足りなかった"],[["orders:eight","run"],"必要な8個を作れた"]]];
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
