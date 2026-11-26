import test from 'node:test';
import assert from 'node:assert/strict';
import {runGuideNoticeTrial,runGuideCorrectionTrial} from '../src/guide-release-trial.js';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';

test('all notice decisions must align reuse permission and acknowledgement',()=>{
 for(let mask=0;mask<64;mask++){
  const cards=Array.from({length:6},(_,i)=>i).filter(i=>mask&(1<<i));
  assert.equal(runGuideNoticeTrial(cards).ok,mask===45,mask);
 }
 assert.match(runGuideNoticeTrial([1,2,3,5]).lines[0],/再配布できません/);
 assert.match(runGuideNoticeTrial([0,2,3,4,5]).lines[2],/他者の貢献を隠します/);
 assert.match(runGuideNoticeTrial([0,2,5]).lines[1],/許諾表示はなし/);
});

test('correction must be contained, verified and delivered to both affected copies',()=>{
 assert.equal(runGuideCorrectionTrial([0,1,2,3]).ok,true);
 assert.match(runGuideCorrectionTrial([0,1,2,4]).lines.at(-1),/窓口の旧版が残りました/);
 assert.equal(runGuideCorrectionTrial([0,1,2,4]).ok,false);
 assert.match(runGuideCorrectionTrial([0,1,3,2]).lines[2],/先に済ませる作業/);
 assert.equal(runGuideCorrectionTrial([0,1,3,2]).ok,false);
 assert.equal(runGuideCorrectionTrial([0,1,2,3,4]).ok,false);
});

test('the guide menu exposes the quest with readable grouping and saves partial choices',()=>{
 const id='guide-release-duty',answers=[[0],[1],[0,2,3,5],[1],[2],[2],[0,1,2,3],[1]];
 const group=lateRegionQuestGroups('guide',[],false).find(group=>group.available.includes(id));
 assert.equal(group?.title,'案内の公開と訂正');
 for(const [index,answer] of answers.entries())assert.equal(checkNewEntrance(id,index,answer),true,index);
 assert.equal(checkNewEntrance(id,2,[1,2,3,5]),false);
 assert.equal(checkNewEntrance(id,6,[0,1,3,2]),false);
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,6)},{[id]:[0,1]}),true);
});
