import assert from 'node:assert/strict';
import test from 'node:test';
import {
 cartDuringFault,cartSignal,changeWaymark,confirmationFeedback,dialSteps,lampCalibration,
 platformIOTrials,serviceDuringOutage,
} from '../src/guide-platform-io.js';
import {newEntrances} from '../src/new-entrances.js';

test('sensor calibration separates observed shade and sun',()=>{
 assert.deepEqual(lampCalibration(20),{shaded:[false,false,false],bright:[false,false,false]});
 assert.deepEqual(lampCalibration(50),{shaded:[true,true,true],bright:[false,false,false]});
 assert.deepEqual(lampCalibration(80),{shaded:[true,true,true],bright:[true,true,true]});
});

test('the direction and center of an axis differ from a digital switch',()=>{
 assert.deepEqual(dialSteps('digital'),[1,1,0,0,0]);
 assert.deepEqual(dialSteps('raw'),[1,1,-1,-1,0]);
 assert.deepEqual(dialSteps('deadzone'),[0,1,0,-1,0]);
 assert.deepEqual(cartSignal('linked').at(-1),{motor:'停止',indicator:'停止位置'});
 assert.deepEqual(cartSignal('lampOnly').at(-1),{motor:'進む',indicator:'停止位置'});
 assert.deepEqual(cartSignal('blind').at(-1),{motor:'進む',indicator:'測定なし'});
});

test('a haptic confirmation follows a successful save and leaves a readable result',()=>{
 for(const saved of [false,true]){
  for(const vibration of [false,true]){
   assert.deepEqual(confirmationFeedback('both',{saved,vibration}),
    {status:saved?'地図を保存しました':'保存できませんでした',pulse:vibration&&saved});
  }
 }
 assert.equal(confirmationFeedback('onPress',{saved:false,vibration:true}).pulse,true);
 assert.deepEqual(confirmationFeedback('vibration',{saved:true,vibration:false}),{status:'',pulse:false});
});

test('editing requires both a valid session and authorization in the handling process',()=>{
 assert.deepEqual(changeWaymark({role:'係',session:true,method:'verified'}),{granted:true,route:'北口へ'});
 assert.deepEqual(changeWaymark({role:'旅人',session:true,method:'verified'}),{granted:false,route:'東口へ'});
 assert.deepEqual(changeWaymark({role:'係',session:false,method:'verified'}),{granted:false,route:'東口へ'});
 assert.equal(changeWaymark({role:'旅人',session:true,method:'display'}).granted,true);
});

test('a marked cache preserves reading without reporting unchecked conditions as current',()=>{
 const outage=serviceDuringOutage('mark');
 assert.deepEqual(outage.map(record=>record.writes),[true,false,false,true]);
 assert.deepEqual(outage.map(record=>record.route),['東口','東口','東口','東口']);
 assert.equal(outage[1].status,'時刻０の地図・通行状況は未確認');
 assert.equal(serviceDuringOutage('closed')[1].route,'なし');
 assert.equal(serviceDuringOutage('pretend')[1].status,'最新');
});

test('local fault handling stops on either stale commands or missing measurements',()=>{
 const moving=['走行','走行','走行','走行','走行','走行'];
 const stopping=['走行','走行','走行','停止','停止','停止'];
 for(const sensorLost of [false,true]){
  for(const linkLost of [false,true]){
   assert.deepEqual(cartDuringFault(true,{sensorLost,linkLost}),sensorLost||linkLost?stopping:moving);
   assert.deepEqual(cartDuringFault(false,{sensorLost,linkLost}),moving);
  }
 }
});

test('the reviewed seven decisions are required to complete the quest',()=>{
 const {scenarios}=newEntrances['guide-platform-io'];
 assert.equal(scenarios.length,7);
 for(const [index,[id,trial]] of Object.entries(platformIOTrials).entries()){
  assert.equal(scenarios[index].operationTrial,'spd-io-'+id);
  assert.deepEqual(scenarios[index].answer,[trial.answer]);
  assert.deepEqual([0,1,2].filter(option=>trial.run([option]).ok),[trial.answer]);
  assert.equal(trial.run([]).ok,false);
  assert.equal(trial.run([0,1]).ok,false);
 }
});
