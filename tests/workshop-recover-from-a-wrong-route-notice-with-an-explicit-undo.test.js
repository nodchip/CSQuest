import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {recoverAnErroneousRouteNotice} from '../src/workshop-recover-from-a-wrong-route-notice-with-an-explicit-undo.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=recoverAnErroneousRouteNotice;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["位置と名前を知らせ、選び直せる","公開前に内容を確認し、別の案内へ戻れる","変更を取り消すか訂正を配り、何が起きたかを残す"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["現在の状態と自分の操作を示す","未送信か、確認できていないかを知らせる","安全に同じ操作をできる条件を示す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-recover-from-a-wrong-route-notice-with-an-explicit-undo';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-voice-and-touch-privacy-at-a-busy-route-counter"]),false);
 assert.equal(visible(["workshop-design-a-controller-and-redundant-feedback-for-a-guide-device"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(recoverAnErroneousRouteNotice).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-recover-from-a-wrong-route-notice-with-an-explicit-undo";
 const trials=[[[["east","run"],"いま直している札 東門"],[["publish","seen","run"],"旅人が読んだ案内 東門"],[["undo","run"],"広場に出ている札 先の案内"],[["west","deliver","run"],"旅人が読んだ案内 西門"]],[[["run"],"未送信の札を初めて送り出せる"],[["event:lost","run"],"届いたか分からない"],[["next:read","run"],"手元の下書きを見比べられる"],[["event:conflict","run"],"広場に別の新しい札がある"]]];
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
