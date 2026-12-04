import test from 'node:test';
import assert from 'node:assert/strict';
import {runWorkshopBuildTrial,runWorkshopDebuggerTrial} from '../src/workshop-build-trial.js';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';

function plans(cards){
 return [[],...cards.flatMap(card=>plans(cards.filter(other=>other!==card)).map(plan=>[card,...plan]))];
}

test('every testable arrangement agrees with the graded build, debug and repair steps',()=>{
 const trialPlans=[
  [1,4,order=>runWorkshopBuildTrial('build',order)],
  [3,5,runWorkshopDebuggerTrial],
  [4,4,order=>runWorkshopBuildTrial('repair',order)],
 ];
 for(const [scene,size,run] of trialPlans){
  for(const order of plans(Array.from({length:size},(_,i)=>i))){
   assert.equal(run(order).ok,checkNewEntrance('workshop-build-counter',scene,order),`${scene}: ${order}`);
  }
 }
});

test('the build diagnostic and wrong behavior are independent, and edits require a new artifact',()=>{
 const build=runWorkshopBuildTrial('build',[0,1,2,3]);
 assert.match(build.lines[0],/組み立てが止まりました。2番/);
 assert.match(build.lines[2],/道具を組み上げました/);
 assert.match(build.lines[3],/道具は3枚と答えました。赤い札は2枚です/);
 assert.match(runWorkshopBuildTrial('build',[3]).lines[0],/動かせる道具がありません/);
 const stale=runWorkshopBuildTrial('repair',[0,2,1,3]);
 assert.match(stale.lines[1],/道具は3枚と答えました。赤い札は2枚です/);
 assert.equal(stale.ok,false);
 assert.deepEqual(runWorkshopBuildTrial('repair',[0,1,2,3]).lines.slice(-2),['赤・青・赤の札で試しました。道具は2枚と答えました。赤い札の枚数と同じです。','札を入れずに試しました。道具は0枚と答えました。赤い札の枚数と同じです。']);
});

test('the breakpoint exposes the exact transition and different partial steps can be resumed',()=>{
 const {ok,lines}=runWorkshopDebuggerTrial([1,2,3,4]);
 assert.equal(ok,true);
 assert.match(lines[1],/2枚目.*道具は1枚と数えています。ここまでに赤い札は1枚/);
 assert.match(lines[2],/2枚目の青.*道具は2枚と数えました。ここまでに赤い札は1枚/);
 assert.equal(runWorkshopDebuggerTrial([0,2,3,4]).ok,false);
 const id='workshop-build-counter';
 assert.equal(validNewEntranceDrafts({[id]:[[0],[0,1,2,3],[1]]},{[id]:[1,2]}),true);
});
