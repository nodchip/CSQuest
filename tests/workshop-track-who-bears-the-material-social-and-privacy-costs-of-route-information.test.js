import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {trackRouteInformationDownstreamEffects} from '../src/workshop-track-who-bears-the-material-social-and-privacy-costs-of-route-information.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=trackRouteInformationDownstreamEffects;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["共通の設備と通信に電力・素材を使用","案内を一度に変えられる。通信がない地区へは届かない","照合できる記録と受け手、選択、保存を確認"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["紙が必要になり、管理に行く担当が増える","誰が道を調べたかを残さなくても知りたい情報は届く","同じ方式を採用すると、小さな設備や保守の費用が重なるかもしれない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-track-who-bears-the-material-social-and-privacy-costs-of-route-information';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-sep')?.available.includes(id)??false;
 assert.equal(visible(["workshop-design-a-reservation-system-with-visible-ownership-and-community-impact"]),false);
 assert.equal(visible(["workshop-co-design-an-accessible-detour-with-people-using-different-tools"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(trackRouteInformationDownstreamEffects).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-track-who-bears-the-material-social-and-privacy-costs-of-route-information";
 const trials=[[[["run"],"いまの案内が届いた"],[["link:no","run"],"前にとっておいた案内だけ読める"],[["place:central","run"],"案内は届かなかった"],[["paper:board","run"],"確かめた時刻と道を紙で読める"]],[[["run"],"誰がどの道を調べたか分かる"],[["records:minimum","run"],"歩いた道はない"],[["village:sparse","run"],"紙を替えに行く係の時間"]]];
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
