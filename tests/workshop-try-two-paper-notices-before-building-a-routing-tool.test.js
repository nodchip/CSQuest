import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {rapidPaperRoutePrototype} from '../src/workshop-try-two-paper-notices-before-building-a-routing-tool.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=rapidPaperRoutePrototype;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["荷を持ったまま、入口でどちらへ回ればよいか判断したい","東門と西門の印があり、通行できる方が書いていない","『西門は閉鎖。東門へ』と記した案をすぐ並べられる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["紙に書き、旅人から行き先を聞く","札を置く順と位置を変える","模型の紙だけでは実際の処理を確認できない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-try-two-paper-notices-before-building-a-routing-tool';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-tests-for-paired-independent-and-small-count-research"]),false);
 assert.equal(visible(["workshop-keep-research-records-and-share-only-an-appropriate-summary"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(rapidPaperRoutePrototype).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-try-two-paper-notices-before-building-a-routing-tool";
 const trials=[[[["run"],"閉まっていて引き返した"],[["direction:east","run"],"案内の門を通れた"],[["board:direct","direction:west","run"],"西門は閉鎖。東門へ。"],[["direction:east","run"],"案内の門を通れた"]],[[["run"],"閉まっていて引き返した"],[["direction:east","run"],"案内の門を通れた"],[["day:east","run"],"東門は閉鎖。西門へ。"],[["direction:west","run"],"案内の門を通れた"]]];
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
