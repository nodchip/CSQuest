import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {auditAiAssistedReporting} from '../src/workshop-trace-an-assisted-news-draft-to-evidence-and-assign-editorial-accountability.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=auditAiAssistedReporting;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["西09:35、東は調整中","西09:35、東09:50","元の資料と照らし、確認できない時刻を保留する"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["使ってよい資料、引用や帰属、機密を入れない範囲","どこで補助したか、どの記述をどの原本で確認・変更したか","公開する人、利用表示の基準、訂正や問い合わせを担当する人"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-trace-an-assisted-news-draft-to-evidence-and-assign-editorial-accountability';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-interactive')?.available.includes(id)??false;
 assert.equal(visible(["workshop-inventory-robot-camera-observations-and-delete-data-without-a-defined-purpose"]),false);
 assert.equal(visible(["workshop-design-a-voluntary-rehabilitation-robot-session-with-a-reachable-stop-control"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(auditAiAssistedReporting).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-trace-an-assisted-news-draft-to-evidence-and-assign-editorial-accountability";
 const trials=[[[["west","run"],"西の見直し 原本と同じ09:35"],[["east","run"],"東の見直し 09:50の裏付けがない"],[["revise","run"],"出す知らせ 西09:35、東は調整中"]],[[["publish","run"],"掲示の返事 根拠と確認の記録がそろうまで保留"],[["source","review","disclose","desk","publish","run"],"掲示の返事 係が確認し、広場に掲示した"],[["correct","run"],"訂正の頼み 港の書記が原本と照合する"]]];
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
