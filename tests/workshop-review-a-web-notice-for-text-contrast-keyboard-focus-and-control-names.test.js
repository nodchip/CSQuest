import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {webStandardsNoticeReview} from '../src/workshop-review-a-web-notice-for-text-contrast-keyboard-focus-and-control-names.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=webStandardsNoticeReview;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["#949494 と白、約3.03:1","#333333 と白、約12.63:1","ここでは普通の大きさの文字を4.5:1以上とする"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["二つのボタンの名前が異なり、その機能の意味を伝えられる","Tab キーでボタンを順に選べて、押したあとに何が変わったか分かる","この部品と、この表示・操作。実サイト全体は別途点検が必要"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-review-a-web-notice-for-text-contrast-keyboard-focus-and-control-names';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-web')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-between-a-shared-software-service-and-an-installed-counter-tool"]),false);
 assert.equal(visible(["workshop-choose-a-semantic-document-structure-and-a-native-control-for-a-notice"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(webStandardsNoticeReview).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-review-a-web-notice-for-text-contrast-keyboard-focus-and-control-names";
 const trials=[[[["measure","run"],"対比 3.03対1"],[["dark","measure","run"],"対比 12.63対1"]],[[["inspect","run"],"札の名前 両方とも「開く」"],[["name","inspect","run"],"札の名前 時刻を開く、乗り場を開く"],[["tab","activate","run"],"開いたもの 時刻の札"],[["tab","activate","run"],"開いたもの 乗り場の札"]]];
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
