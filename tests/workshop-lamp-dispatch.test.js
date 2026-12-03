import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopLampDispatchTrials} from '../src/workshop-lamp-dispatch.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopLampDispatchTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,1,0,2,0]);
 assert.deepEqual(trials.overload.run([1]).plot.rows.map(r=>r[3]),['inspect:moon','inspect:lamp','moon']);
 assert.deepEqual(trials.numbers.run([2]).plot.rows.map(r=>r[2]),['変換なしの int','long','暗黙の int → long','一方が全体で優れず曖昧']);
 assert.equal(trials.compare.run([0]).plot.rows.length,4);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-lamp-dispatch';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='reusable-pouches')?.available.includes(id)??false;
 assert.equal(visible(["workshop-typing-time"]),false);
 assert.equal(visible(["workshop-shared-pouch"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(workshopLampDispatchTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-lamp-dispatch";
 const trials=[[[["run"],"札の書き方 普通の灯り、台に残った灯り 月の灯り"],[["visitor:fireFire","run"],"札の書き方 月の灯り"]],[[["run"],"開いた点検帳 普通の灯りの帳面"],[["visitor:fireFire","run"],"開いた点検帳 月の灯りの帳面"]],[[["run"],"鳴った合図 普通の灯りの音"],[["lamp:fire","run"],"札を見て開いた点検帳 普通の灯りの帳面、鳴った合図 月の灯りの音"]],[[["run"],"普通の桁をそのまま受け取る道具"],[["case:wide","run"],"大きな桁をそのまま受け取る道具"],[["case:only","run"],"大きな桁に写して受け取る道具"],[["case:pair","run"],"一つに決められない"]],[[["run"],"返った札 数 2"],[["task:copyText","run"],"返った札 言葉 月"],[["task:light","run"],"受け取った灯り 月の灯り"],[["task:inspect","run"],"開いた点検帳 月の灯りの帳面"],[["task:measure","run"],"写した数 2"]]];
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
