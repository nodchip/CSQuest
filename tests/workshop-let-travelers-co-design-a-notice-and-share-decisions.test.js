import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {coDesignACommunityRouteNotice} from '../src/workshop-let-travelers-co-design-a-notice-and-share-decisions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=coDesignACommunityRouteNotice;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["問題と設計は過去に決定","参加方法、材料、決定の根拠を共有","課題、案、改善をすべて単独で決める"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["朝の閉鎖が事前に分かるようにしたい","一度の変更で別の掲示にも反映したい","閉鎖の予定と急な変更を区別したい"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-let-travelers-co-design-a-notice-and-share-decisions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-adapt-the-same-map-notice-to-wide-and-narrow-layouts"]),false);
 assert.equal(visible(["workshop-keep-a-pending-notice-distinct-from-a-synced-route-update"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(coDesignACommunityRouteNotice).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-let-travelers-co-design-a-notice-and-share-decisions";
 const trials=[[[["run"],"札の好みを伝える"],[["stage:listen","run"],"案は既に決まっている"],[["stage:first","run"],"試したい案を一緒に決める"],[["record:keep","run"],"提案と直す箇所を結びつけて読める"]],[[["run"],"朝に読める掲示を出す"],[["who:keeper","run"],"元の帳面を一緒に見られる"],[["who:neighbor","run"],"予定と急な変更の札を分ける"]]];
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
