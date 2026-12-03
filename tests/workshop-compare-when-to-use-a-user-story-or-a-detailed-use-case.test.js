import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {userStoryOrUseCaseTradeoff} from '../src/workshop-compare-when-to-use-a-user-story-or-a-detailed-use-case.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=userStoryOrUseCaseTradeoff;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["順序・例外が一行で伝わるとは限らない","更新に手間がかかり、使う理由が別途必要な場合","書き方に関係なく必要"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["別の便を選び直すか、申し込みをやめる","電話の申し込みと同じ残席から調べる","断った後に座席数が変わらないか確かめる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-when-to-use-a-user-story-or-a-detailed-use-case';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-requirements')?.available.includes(id)??false;
 assert.equal(visible(["workshop-inspect-a-running-reservation-and-retest-after-an-ide-refactor"]),false);
 assert.equal(visible(["workshop-turn-a-ferry-pass-user-story-into-a-verifiable-functional-requirement"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(userStoryOrUseCaseTradeoff).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-when-to-use-a-user-story-or-a-detailed-use-case";
 const trials=[[[["run"],"この札から始められる"],[["ask:steps","run"],"別の札も見ないと決められない"],[["note:steps","run"],"別の便を選び直す順が分かる"],[["ask:checked","note:checked","run"],"試した後の残席と、見せる便を確認できる"]],[[["run"],"古い空きで満員の便に進んでしまった"],[["ledger:fresh","run"],"次の便を見られた"],[["action:leave","run"],"申し込みはここで終わった"]]];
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
