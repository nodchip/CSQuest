import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopBriefSignalsTrials} from '../src/workshop-brief-signals.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopBriefSignalsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.compare.run([1]).plot.rows,[['短い点灯','消灯 → 消灯','1：点灯 → 2：消灯','通知のみ'],['続く点灯','消灯 → 点灯','1：点灯','両方']]);
 assert.deepEqual(trials.use.run([0]).plot.rows.map(r=>r[0]),['画面','携帯端末','ロボット','受付']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-brief-signals';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='event-signals')?.available.includes(id)??false;
 assert.equal(visible(["workshop-shared-mailbox"]),false);
 assert.equal(visible(["workshop-shared-mailbox","workshop-starting-tools"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopBriefSignalsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-brief-signals";
 const trials=[[[["run"],"見回りの控え 消灯 → 消灯"],[["light:long","run"],"見回りの控え 消灯 → 点灯"]],[[["site:map","run"],"この道具はその合図を待っていない"],[["site:board","run"],"掲示板が開いた"],[["site:map","signal:unfold","run"],"地図が開いた"],[["site:cart","signal:obstacle","run"],"荷車が止まった"],[["site:desk","signal:request","run"],"案内の返事が届いた"]],[[["run"],"聞き始めてから届いた知らせ 1刻目に点灯、2刻目に消灯"],[["when:late","run"],"聞き始めてから届いた知らせ 2刻目に消灯、あとから見られる帳面 なし"],[["record:on","run"],"あとから見られる帳面 1刻目に点灯、2刻目に消灯"]]];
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
