import test from 'node:test';
import assert from 'node:assert/strict';
import {lanternVoiceEvents} from '../src/workshop-confirm-a-voice-event-when-two-lantern-names-sound-alike.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=lanternVoiceEvents;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.sequence.run([trials.sequence.answer].flat()).plot.rows.map(r=>r[2]),["取り消すボタン","候補を表示、選択は確定しない","近い候補と名前の確認"]);
 assert.deepEqual(trials.error.run([trials.error.answer].flat()).plot.rows.map(r=>r[2]),["名前の一覧とボタン","やり直しや一覧を選ぶ","いまの受け付けと識別番号を照合"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-confirm-a-voice-event-when-two-lantern-names-sound-alike';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-interaction')?.available.includes(id)??false;
 assert.equal(visible(["workshop-move-a-game-piece-to-the-flag-with-buttons-or-arrow-keys"]),false);
 assert.equal(visible(["workshop-turn-a-map-card-with-a-touch-gesture-without-blocking-page-scroll"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(lanternVoiceEvents).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
