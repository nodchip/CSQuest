import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {breachNotificationPolicy} from '../src/workshop-choose-an-incident-notification-policy-with-separate-authority-and-user-notices.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=breachNotificationPolicy;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["通知が必要な条件に当たる。認知から、可能なら72時間以内。遅れたら理由を示す","高いリスクがあり、例外なし。不当に遅滞せず通知","初めにそろわなければ、分かった情報を段階に分けて提供できる場合がある"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["どんな漏えいか、問い合わせ先、考えられる影響、取った対応を分かる形で伝える","事実、判断の条件、行った対応、通知や続報の時刻を記録","漏えいした名簿そのものは通知に添えない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-an-incident-notification-policy-with-separate-authority-and-user-notices';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-governance')?.available.includes(id)??false;
 assert.equal(visible(["workshop-reduce-data-exposure-in-program-logs-and-database-exports"]),false);
 assert.equal(visible(["workshop-restore-a-harbor-backup-and-check-its-recovery-and-retention-limits"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(breachNotificationPolicy).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-an-incident-notification-policy-with-separate-authority-and-user-notices";
 const trials=[[[["run"],"まだ知らせは届いていない"],[["plan:send","run"],"早く知らせを受け、相談を始められた"],[["moment:day","run"],"続報を待つ"],[["moment:late","plan:full","run"],"遅れた理由も伝える"]],[[["run"],"相談先が分からない"],[["letter:list","run"],"別の旅人の名前も読める"],[["letter:clear","run"],"知らせには名簿を添えていない"]]];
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
