import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mobileLocationAndDataApi} from '../src/workshop-choose-a-stop-using-location-permission-accuracy-and-a-ferry-data-api.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=mobileLocationAndDataApi;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["手動で港を選ぶ","一つに決めず、広い地区で候補を表示","許可があり、近さが120m以内なら候補を一つ提案する"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["その港の時刻を受け取る","港の番号が分かれば、時刻の問い合わせには必要ない","保存した案内の時点と、最新を読めないことを示す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-a-stop-using-location-permission-accuracy-and-a-ferry-data-api';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-mobile')?.available.includes(id)??false;
 assert.equal(visible(["workshop-adapt-a-mobile-schedule-to-window-width-text-size-and-changing-device-use"]),false);
 assert.equal(visible(["workshop-balance-a-mobile-sensor-upload-budget-against-a-notification-deadline"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(mobileLocationAndDataApi).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-a-stop-using-location-permission-accuracy-and-a-ferry-data-api";
 const trials=[[[["look","run"],"案内 名前で港を選べる"],[["approx","look","run"],"案内 東の港、西の港を候補にする"],[["precise","look","run"],"案内 東の港を提案する"],[["far","look","run"],"案内 近隣の港から選ぶ"]],[[["east","fetch","run"],"読む時刻 東の港 09:10、今朝の知らせ"],[["west","fetch","run"],"読む時刻 西の港 09:35、今朝の知らせ"],[["cut","fetch","run"],"読む時刻 西の港 08:50、昨日の写し"]]];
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
