import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {designAccessibleLanternGame} from '../src/workshop-give-a-lantern-game-visual-auditory-and-input-alternatives.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=designAccessibleLanternGame;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["形と状態名も付け、読み上げられる名前を持つ","鐘が鳴った時点に『左の扉から警告』と表示する","長押しや時間を広く取れる別の設定を用意する"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["警告と時点・方向が分かり、同じ用事を終えられる","どうなったか、どの操作を選ぶかを判断できる","代替操作と説明を見つけ、自分の速さで試せる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-give-a-lantern-game-visual-auditory-and-input-alternatives';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-permission-and-distribution-obligations-for-game-art-and-libraries"]),false);
 assert.equal(visible(["workshop-find-and-retest-usability-problems-in-an-original-lantern-game"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(designAccessibleLanternGame).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-give-a-lantern-game-visual-auditory-and-input-alternatives";
 const trials=[[[["mute","left","goRight","run"],"どちらが閉じるか分からず、旅人は待った"],[["label","goRight","run"],"警告：左の扉が閉じます。"],[["right","goLeft","run"],"閉じないほうの扉を通れた"]],[[["slow","repeat","tryPull","run"],"灯り 消えたまま"],[["fast","tryPull","run"],"灯りを点けられた"],[["slow","once","tryPull","run"],"灯り 点いた"]]];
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
