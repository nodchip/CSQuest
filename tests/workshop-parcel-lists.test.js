import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopParcelListsTrials} from '../src/workshop-parcel-lists.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopParcelListsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.different.run([1]).plot.rows[2],['E を空の列に合わせる','灯り、油、葦','末尾を閉じた']);
 assert.deepEqual(trials.examples.run([2]).plot.rows,[['灯り、油、葦','葦、油、灯り'],['空','空'],['灯り、灯り、葦','葦、灯り、灯り']]);
 assert.deepEqual(trials.solutions.run([1]).plot.rows.map(r=>r[2]),['灯り、灯り、葦、油','森：葦 ／ 橋：灯り、灯り、油','油、灯り、葦','空の列を返す','問い合わせが失敗']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-parcel-lists';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='logic-rules')?.available.includes(id)??false;
 assert.equal(visible(["workshop-rules-as-input"]),false);
 assert.equal(visible(["workshop-lantern-facts"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopParcelListsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-parcel-lists";
 const trials=[[[["close","join","run"],"葦のひもを足せない"],[["reset","join","close","run"],"ひもに通した札 灯り、油、葦"]],[[["tail","next","next","next","run"],"移した先の列 灯り、油、葦"],[["head","next","next","next","run"],"移した先の列 葦、油、灯り"]],[[["test","run"],"並べ直した結果 葦、油、灯り"],[["empty","test","run"],"並べ直した結果 なし"],[["duplicate","test","run"],"並べ直した結果 葦、灯り、灯り"]],[[["all","run"],"集めた結果 灯り、灯り、葦、油"],[["group","run"],"橋 灯り、灯り、油"],[["distinct","run"],"集めた結果 油、灯り、葦"],[["gate","all","run"],"集めた結果 なし"],[["group","run"],"荷物がないので組ができない"]]];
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
