import test from 'node:test';
import assert from 'node:assert/strict';
import {signStudyTrials,summarizeSignTrials} from '../src/guide-sign-study.js';
import {checkNewEntrance,newEntrances} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';

const id='guide-sign-study';

test('成功時間の境界と助けの有無を分け、開始者全員を分母に残す',()=>{
 assert.deepEqual(summarizeSignTrials([['alone',120],['alone',121],['assisted',60],['assisted',121],['unfinished',120]]),{
  attempts:5,independent:1,assisted:1,unfinished:3,times:[120],
 });
 const report=signStudyTrials.count.run([1]).lines.join('\n');
 assert.match(report,/案Ａは、開始4人.*助けなしで到着2人.*助けありで到着1人.*時間切れ1人/);
 assert.match(report,/案Ｂは、開始4人.*助けなしで到着3人.*助けありで到着1人.*時間切れ0人/);
 assert.match(report,/Ａが２／４、Ｂが３／４/);
 assert.match(report,/40・65秒、Ｂが33・47・55秒/);
});

test('誘導と学習効果を識別し、観察と発言から範囲を限った結論を出す',()=>{
 assert.match(signStudyTrials.task.run([1]).lines[0],/押す札を先に教えた/);
 assert.match(signStudyTrials.plan.run([0]).lines[0],/最初の試行で覚えた道や操作/);
 assert.match(signStudyTrials.plan.run([1]).lines[0],/違いが重なります/);
 assert.match(signStudyTrials.observe.run([1]).lines[0],/誘導/);
 assert.match(signStudyTrials.observe.run([0]).lines[1],/時間を測る回と分けます/);
 assert.match(signStudyTrials.interpret.run([0]).lines[0],/どの旅人や状況でも再現するとは言えません/);
 assert.match(signStudyTrials.interpret.run([2]).lines[0],/普段使う案内や操作方法が違う人/);
});

test('各段階の試行結果と進行判定が一致し、案内所から開ける',()=>{
 const quest=newEntrances[id];
 assert.equal(quest.scenarios.length,6);
 for(const [index,trial] of Object.values(signStudyTrials).entries()){
  assert.match(quest.scenarios[index].operationTrial,/^hci-sign-/);
  for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1]]){
   assert.equal(trial.run(selection).ok,checkNewEntrance(id,index,selection));
  }
 }
 const groups=lateRegionQuestGroups('guide',[],false);
 const group=groups.find(({quests})=>quests.includes(id));
 assert.deepEqual(group.quests,[id,'guide-study-findings']);
 assert.ok(group.available.includes(id));
 assert.equal(groups.flatMap(({quests})=>quests).filter(quest=>quest===id).length,1);
});
