import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {animationMediumChoices} from '../src/workshop-choose-how-to-make-a-stage-picture-a-moving-sign-and-a-puppet-film.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=animationMediumChoices;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.dimensions.run([trials.dimensions.answer].flat()).plot.rows.map(r=>r[2]),["横からの輪郭は別に描く","見る位置に合わせて画面へ写す"]);
 assert.deepEqual(trials.sign.run([trials.sign.answer].flat()).plot.rows.map(r=>r[2]),["地図で受け取り所を探す","出発時刻を読む","内容の邪魔をしない"]);
 assert.deepEqual(trials.stop.run([trials.stop.answer].flat()).plot.rows.map(r=>r[2]),["同じ動きで1秒"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-how-to-make-a-stage-picture-a-moving-sign-and-a-puppet-film';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-animation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-a-still-lantern-display-that-can-be-read-in-light-and-dark"]),false);
 assert.equal(visible(["workshop-read-the-bud-spirits-poses-and-stage-a-clear-jump"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(animationMediumChoices).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-how-to-make-a-stage-picture-a-moving-sign-and-a-puppet-film";
 const trials=[[[["run"],"見える幅 8"],[["side:side","run"],"別の絵を用意する"],[["type:shape","run"],"見える幅 4"]],[[["run"],"星の印だけ"],[["beat:second","run"],"時刻と星の印"],[["beat:third","run"],"ひとつ前と違う"],[["board:stay","run"],"前と同じ欄にある"]],[[["run"],"長さ 0.5秒"],[["hold:twice","run"],"長さ 1秒"],[["hold:three","run"],"長さ 1.5秒"]]];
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
