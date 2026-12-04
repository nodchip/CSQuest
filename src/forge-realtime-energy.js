import {energyScheduleTrace,energySpeeds} from './energy-schedule.js';
import {createInversionTrial,inversionNext,inversionStep} from './inversion.js';
import {latencySummary} from './latency-deadline.js';
import {periodicNext} from './periodic-timing.js';
import {realTimeModes,realTimeTrace} from './realtime-schedule.js';
import {responseNext,responseStep,responseTrial} from './response-bound.js';

export const realtimeKindCards=[
 '警告灯は毎回期限を守る。映像はたまの遅れを許し、検索は平均の待ち時間を短くする',
 '警告灯はたまの遅れを許す。映像は毎回期限を守り、検索は平均の待ち時間を短くする',
 '警告灯、映像、検索は、どれも平均の待ち時間が短ければよい',
];
export const realtimeEvidenceCards=[
 '平均２刻の方法は最も速く、毎回３刻以内です',
 '３刻ずつだった方法は、今後どんな負荷でも３刻以内と保証できます',
 '平均２刻の方法は１回超過し、３刻ずつの方法は観察した４回では超過しません',
];
export const realtimePolicyCards=['周期の短い A をいつも優先する','今待っている仕事のうち期限の早いものを優先する','どの仕事も時刻６になるまで手を付けない'];
export const realtimeAdmissionCards=['期限が近い仕事を先にして、両方を引き受ける','12刻では14刻分の作業を終えられない。作業を減らしてから引き受ける','最初のBの仕事を1刻遅らせて、両方を引き受ける'];
export const realtimeDriftCards=['作業を終えるたびに３刻休む','最初の実行から、次の仕事が届くまで何もしない','時刻０を基準に、０、３、６刻の位置で始める'];
export const realtimeResponseCards=['通常が２刻なら応答は４刻、通常が３刻なら６刻を超える','通常の仕事が２刻でも３刻でも、応答はその仕事の長さと同じ','急ぎの仕事は最初の１回だけ数え、通常が３刻でも５刻で終わる'];
export const realtimeLockCards=['中くらいの仕事をさらに優先する','鍵を持つ仕事に、鍵を待つ急ぎの仕事の優先度を一時的に渡す','急ぎの仕事の順位を下げ、鍵が空くまで他の仕事をすべて先にする'];
export const forgeSpeedCards=['１刻に１単位ずつ進める','１刻に２単位ずつ進める','１刻に３単位ずつ進める'];

const oneCard={ok:false,lines:['試す札を１枚選びましょう。']};
export function forgeRealtimeSchedules(){
 return realTimeModes.map(mode=>{
  const history=[];
  let trace=realTimeTrace(mode,history);
  while(trace.next!==null){
   history.push(trace.next);
   trace=realTimeTrace(mode,history);
  }
  return trace;
 });
}

export function forgeWorkDemand(){
 const window=12;
 const requirements=[[4,2],[6,4]].map(([period,work])=>window/period*work);
 return {window,requirements,total:requirements.reduce((sum,work)=>sum+work,0)};
}

export function forgePeriodicStarts(){
 return ['relative','absolute','overrun'].map(mode=>{
  const times=[];
  while(times.length<3)times.push(periodicNext(mode,times));
  return times;
 });
}

export function forgeResponseBounds(){
 return ['c','d'].map(scene=>{
  const trial=responseTrial(scene);
  while(trial.phase==='working'){
   trial.guess=responseNext(scene,trial).total;
   responseStep(scene,trial);
  }
  return trial;
 });
}

export function forgePriorityDelay(){
 return ['plain','inherit'].map(mode=>{
  let state=createInversionTrial(mode);
  while(inversionNext(state))state=inversionStep(state,inversionNext(state));
  return state;
 });
}

export function runForgeRealtimeKind(choice){
 if(choice.length!==1)return oneCard;
 return {ok:choice[0]===0,lines:[
  'ハードリアルタイム。警告灯は、許された負荷の範囲で毎回期限に間に合うことが必要です。',
  'ソフトリアルタイム。映像は、遅れがあると途切れるなど品質が落ちます。たまの遅れは許容します。',
  '低遅延を目指す検索。待ち時間を平均で短くしたい仕事で、毎回の作業に期限を設定していません。',
 ]};
}

export function runForgeRealtimeEvidence(choice){
 if(choice.length!==1)return oneCard;
 const quick=latencySummary('quick',4),steady=latencySummary('steady',4);
 return {ok:choice[0]===2,lines:[
  '速い方の記録 '+quick.times.join('・')+' 刻。平均 '+quick.average+' 刻、期限超過 '+quick.missed+' 回。',
  'そろった方の記録 '+steady.times.join('・')+' 刻。平均 '+steady.average+' 刻、期限超過 '+steady.missed+' 回。',
  '少ない観察から分かるのは、記録された結果です。すべての仕事の期限を保証するには、負荷と最も長く待つ場合も調べます。',
 ]};
}

export function runForgeRealtimePolicy(choice){
 if(choice.length!==1)return oneCard;
 const [fixed,deadline]=forgeRealtimeSchedules();
 const miss=fixed.misses[0];
 return {ok:choice[0]===1,lines:[
  '周期の短い仕事を優先する順番 '+fixed.steps.join('').toUpperCase()+'。',
  'この順番では時刻 '+miss.deadline+' に B が '+miss.remaining+' 刻残ります。',
  '期限の早い仕事を優先する順番 '+deadline.steps.join('').toUpperCase()+
   '。12刻の間の期限超過 '+deadline.misses.length+' 回。',
  '実行できる仕事の中で、到着順にかかわらず一番早く期限を迎える仕事を選べます。',
 ]};
}

export function runForgeAdmission(choice){
 if(choice.length!==1)return oneCard;
 const {window,requirements,total}=forgeWorkDemand();
 return {ok:choice[0]===1,lines:[
  '12刻に A が '+requirements[0]+' 刻、B が '+requirements[1]+' 刻必要です。',
  'AとBの作業を終えるには合計で'+total+'刻かかります。炉1つで使えるのは'+window+'刻です。',
  '同じ炉で両方を引き受ける前に、必要な仕事を減らすか、依頼の周期を変えて間を空けます。',
 ]};
}

export function runForgeDrift(choice){
 if(choice.length!==1)return oneCard;
 const [relative,absolute,overrun]=forgePeriodicStarts();
 return {ok:choice[0]===2,lines:[
  '毎回終わってから３刻待つと、開始は '+relative.join('・')+'。',
  '基準時刻を使うと、開始は '+absolute.join('・')+'。',
  '最初の仕事が４刻かかる場合、基準時刻を使っても開始は '+overrun.join('・')+'。先の仕事が続いていると予定の時刻から遅れます。',
 ]};
}

export function runForgeResponseBound(choice){
 if(choice.length!==1)return oneCard;
 const [short,long]=forgeResponseBounds();
 return {ok:choice[0]===0,lines:[
  '通常の仕事が２刻なら、見積もりは '+short.values.join(' → ')+' 刻。',
  '通常の仕事が３刻なら、見積もりは '+long.values.join(' → ')+' 刻となり、期限６を超えます。',
  '調べたい応答時間の内側に来る急ぎの仕事の回数を数え、急ぎの仕事に取られる時間を足します。',
  '時刻４ちょうどに終わるときは、時刻４に届く次の急ぎの仕事を数えません。終わるのが時刻４より後なら、次の急ぎの仕事も待ちます。',
 ]};
}

export function runForgePriorityDelay(choice){
 if(choice.length!==1)return oneCard;
 const [plain,inherited]=forgePriorityDelay();
 return {ok:choice[0]===1,lines:[
  '固定の優先度では、途中で中くらいの仕事が先に進み、急ぎの仕事は時刻 '+plain.highFinished+' に終わります。',
  '一時的に優先度を渡すと、鍵を持つ仕事が先に終わり、急ぎの仕事は時刻 '+inherited.highFinished+' に終わります。',
  '遅れには、実際に計算する時間、先に CPU を使う仕事を待つ時間、鍵や装置を待つ時間などが含まれます。',
 ]};
}

export function runForgeEnergy(choice,base,deadline){
 if(choice.length!==1)return oneCard;
 const options=energySpeeds.map(speed=>({speed,...energyScheduleTrace(base,deadline,speed)}));
 const selected=options[choice[0]],least=Math.min(...options.filter(result=>result.meets).map(result=>result.energy));
 return {ok:selected.meets && selected.energy===least,lines:[
  ...options.map(result=>'速さ '+result.speed+'。時刻 '+result.finish+' に終了、消費 '+result.energy+'。'+
   (result.meets?'期限内。':'期限を超過。')),
  '期限を守る中で最も少ない消費は '+least+' です。各刻で使う電力に１刻を掛け、待機中の分も足します。',
  '速さを上げると作業中に大きな電力が必要ですが、早く終わって、電力の小さな待機に移れる場合があります。',
 ]};
}
