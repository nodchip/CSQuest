import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {euclidVariableDecrease} from '../src/workshop-shorten-the-next-measuring-question-by-using-the-remainder.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=euclidVariableDecrease;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.remainder.run([trials.remainder.answer].flat()).plot.rows.map(r=>r[3]),["28","14","0"]);
 assert.deepEqual(trials.preserve.run([trials.preserve.answer].flat()).plot.rows.map(r=>r[1]),["112−42×2の28も区切れる","42×2＋28の112も区切れる"]);
 assert.deepEqual(trials.stop.run([trials.stop.answer].flat()).plot.rows.map(r=>r[1]),["14","割り切れたので終了","二本とも区切れる一番長い長さ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-shorten-the-next-measuring-question-by-using-the-remainder';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-a-strategy-that-fits-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-every-cargo-combination-that-fits-the-cart"]),false);
 assert.equal(visible(["workshop-leave-one-fewer-tag-or-half-the-shelf-after-each-step"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(euclidVariableDecrease).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-shorten-the-next-measuring-question-by-using-the-remainder";
 const trials=[[[["run"],"次に調べる二本 42と28"],[["steps:2","run"],"次に調べる二本 28と14"],[["steps:3","run"],"もう余らない"],[["pair:second","steps:1","run"],"残った長さ 15"]],[[["run"],"両方とも余らずに切れたか はい"],[["pick:14","run"],"両方とも余らずに切れたか はい"],[["pick:28","run"],"両方とも余らずに切れたか いいえ"]],[[["run"],"最後に残る切り幅 14"],[["pair:second","run"],"最後に残る切り幅 5"]]];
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
