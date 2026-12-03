import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {guideCredentialsTrials} from '../src/guide-credentials-codes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideCredentialsTrials;
 assert.deepEqual(trials.kinds.run([3,1,0,2,4]).plot.rows.map(row=>row[0]),['講習の修了証','職業上の認定','免許','学位','教育課程の認定']);
 assert.equal(trials.appointment.run([0]).ok,false);
 assert.equal(trials.appointment.run([1]).ok,true);
 assert.equal(trials.rules.run([1,2,0]).plot.rows.length,3);
 assert.match(trials.scope.run([2]).lines[0],/責任が衝突/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-credentials-codes';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-28')?.available.includes(id)??false;
 assert.equal(visible(["guide-safety-dissent","guide-work-conditions"]),false);
 assert.equal(visible(["guide-safety-dissent","guide-work-conditions","guide-mentored-work"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideCredentialsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="guide-credentials-codes";
 const trials=[[[["run"],"講習を最後まで受けた"],[["record:guild","run"],"腕や経験を確かめた"],[["record:permit","run"],"その町で図面に名を書ける"],[["record:degree","run"],"学校の課程を終えた"],[["record:program","run"],"学校の課程が基準に合った"]],[[["run"],"この町で図面に名を書ける"],[["worker:repair","run"],"名を書く許しが確認できない"],[["work:notices","run"],"今の札の修理を確かめられた"],[["worker:course","run"],"修理できるかはこの証から分からない"]],[[["run"],"頼んだ仕事ができた"],[["task:detour","run"],"直す仕事を確かめられなかった"],[["evidence:repair","run"],"頼んだ仕事ができた"]],[[["run"],"町の人に与える影響"],[["book:makers","run"],"公開を決める人"],[["book:learned","run"],"選ばれにくい人への影響"]],[[["run"],"現地のことはまだ分からない"],[["evidence:logs","run"],"担当と期限はまだ分からない"],[["evidence:both","run"],"当日中に点検する約束"]],[[["run"],"一緒に使う試験をまだしていない"],[["checks:travelers","run"],"誰が止めるかまだ決めていない"],[["checks:full","run"],"窓口の係が止めて、別の案内を伝えられる"]]];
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
