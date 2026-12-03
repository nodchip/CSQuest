import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {correctnessAndDesignQualityAtScale} from '../src/workshop-distinguish-correct-behavior-from-design-smells-in-a-growing-system.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=correctnessAndDesignQualityAtScale;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["同じ規則だけを試しやすい","上限変更で一つの受付だけ古い規則になるかもしれない","更新や移行を一緒に試す必要"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["条件、データと終了結果、例外","契約、変更の互換性、監視、故障、担当","別の利用者や既存の保存、検査の根拠"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-distinguish-correct-behavior-from-design-smells-in-a-growing-system';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-send-gate-closure-events-to-independent-subscribers"]),false);
 assert.equal(visible(["workshop-recognize-six-architecture-styles-from-the-way-components-communicate"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(correctnessAndDesignQualityAtScale).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-distinguish-correct-behavior-from-design-smells-in-a-growing-system";
 const trials=[[[["run"],"西の窓口 受け付けた"],[["edit:partial","run"],"東の窓口 一席までと伝えた"],[["edit:shared","run"],"西の窓口 一席までと伝えた"],[["seats:one","run"],"広場の台 受け付けた"]],[[["run"],"東の窓口の通常の返事だけ分かった"],[["plan:multi","run"],"同じ人数でも窓口で返事が違うと分かった"]]];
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
