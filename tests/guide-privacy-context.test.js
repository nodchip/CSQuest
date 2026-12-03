import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {guidePrivacyContextTrials} from '../src/guide-privacy-context.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('三つの理由、二地区の希望、二種類の法文書を区別する',()=>{
 assert.equal(guidePrivacyContextTrials.meanings.run([1,2,0]).ok,true);
 assert.equal(guidePrivacyContextTrials.meanings.run([0,2,1]).ok,false);
 assert.equal(guidePrivacyContextTrials.cultures.run([1]).ok,false);
 assert.deepEqual(guidePrivacyContextTrials.charter.run([2]).plot.rows.map(row=>row[0]),[
  'EU 基本権憲章 7 条','EU 基本権憲章 8 条','自由権規約 17 条','自由権規約 21 条',
 ]);
 assert.equal(guidePrivacyContextTrials.assembly.run([0]).ok,true);
 assert.equal(guidePrivacyContextTrials.assembly.run([1]).ok,false);
});

test('案内の調べ方と根拠を確かめた後に開き、六場面の判断を照合する',()=>{
 const id='guide-privacy-context';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['guide-study-plan']),false);
 assert.equal(visible(['guide-study-plan','guide-notice-arguments']),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guidePrivacyContextTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],[0,1],[1,0,2],[1,1,2]])assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice));
 });
});

test('trial results determine advancement',()=>{
 const id="guide-privacy-context";
 const trials=[[[["run"],"頼まれたことを守れた"],[["person:choose","help:choose","run"],"頼まれたことを守れた"],[["person:purpose","help:purpose","run"],"頼まれたことを守れた"]],[[["policy:need","run"],"頼んだ手助けに必要な滞在先だった"],[["role:care","run"],"頼んだ手助けに必要な滞在先だった"],[["role:board","policy:all","run"],"頼んでいない掲示へ滞在先が広がった"],[["policy:need","run"],"本人が頼んでいない掲示には渡さない"]],[[["run"],"通りかかった旅人も掲示を見られた"],[["plan:ask","run"],"手助けをする係だけが知った"],[["place:hill","run"],"必要な道具を持つ当番につながった"]],[[["run"],"家での話を聞かれないようにする"],[["scene:record","run"],"今回の頼みの返事が決まらない"],[["book:record","run"],"本人と照らして名簿を直し"]],[[["run"],"広場に来たことが残る"],[["record:count","run"],"名前を名乗らずに入れた"],[["queue:full","run"],"外で待つ人 2人"]],[[["visitor:help","run"],"入口にいる旅人にも事情が聞こえた"],[["choice:desk","run"],"事情は手当ての係にだけ話せた"],[["visitor:join","run"],"相談せずに集まりに参加した"]]];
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
