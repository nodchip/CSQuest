import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const deadline=8;
const output=['output','灯りに色が出るまで',{1:'1ミリ秒',3:'3ミリ秒',4:'4ミリ秒'}];
const queue=['queue','ほかの仕事の札',{0:'待たずに読める',2:'2ミリ秒待つ'}];
function timeline(row){
  return [['札を待つ',Number(row.queue)],['札を読む',2],['色を決める',3],['灯りを変える',Number(row.output)]];
}
const total=row=>timeline(row).reduce((time,[,length])=>time+length,0);
const response=measurement('工房の荷車に停止を知らせる灯りを試します。合図を出してから8ミリ秒以内に色が変わるのが約束です。ほかの札で待つ時間や、灯りが変わるまでの時間を変えてね。',
  [output,queue],
  row=>[...timeline(row).map(([name,time])=>[name,time+'ミリ秒']),['合図から色が変わるまで',total(row)+'ミリ秒'],
    ['停止の知らせ',total(row)<=deadline?'約束の時刻までに出た':'約束の時刻を過ぎた']],
  [{output:1,queue:0},{output:3,queue:0},{output:4,queue:0},{output:3,queue:2}],
  row=>picture('合図から色が変わるまでの時間と、約束の時刻',ctx=>{
    let time=0;
    const x=t=>30+t*24;
    for(const [i,[name,length]] of timeline(row).entries()){
      if(!length)continue;
      ctx.fillStyle=['#8e805e','#4b7161','#78947b','#a9694b'][i];
      ctx.fillRect(x(time),51,x(length)-x(0)-2,42);
      ctx.fillStyle='#fff';
      ctx.fillText(name,x(time)+3,77,length*24-7);
      time+=length;
    }
    ctx.strokeStyle='#29483c';
    ctx.beginPath();ctx.moveTo(x(8),36);ctx.lineTo(x(8),122);ctx.stroke();
    ctx.fillStyle='#29483c';
    ctx.fillText('約束の8ミリ秒',x(8)-43,29);
    ctx.fillText('色が変わった時刻 '+time+'ミリ秒',72,149);
  }));
const delays={quiet:[0,0,0,0],busy:[0,2,0,3]};
const notices=measurement('四枚の札を続けて届けます。同じ四枚でも、作業台が混むと待つ札が増えます。停止の知らせでは一番遅い時刻を、温度の知らせでは古くなった回数と、そのことが伝わる表示を確かめよう。',
  [['use','灯りが出す知らせ',{stop:'停止の合図',heat:'工房の温度'}],
    ['load','作業台',{quiet:'すいている',busy:'ほかの札も届く'}]],
  row=>{
    const times=delays[row.load].map((wait,i)=>total({queue:wait,output:[1,2,3,2][i]}));
    const late=times.filter(time=>time>deadline).length;
    return [['四枚にかかった時間',times.join('、')+'ミリ秒'],['一番遅い知らせ',Math.max(...times)+'ミリ秒'],
      row.use==='stop'?['停止の知らせ',late?late+'枚が時刻を過ぎた':'すべて時刻までに出た']:
        ['温度の知らせ',late?late+'枚に「少し前の温度」と表示した':'どれもいまの温度を表示した']];
  },
  [{use:'stop',load:'quiet'},{use:'stop',load:'busy'},{use:'heat',load:'quiet'},{use:'heat',load:'busy'}]);
const latency=changingConditions([response,notices]);

const awake=['awake','100拍のうち起きている時間',{5:'5拍',25:'25拍',100:'100拍'}];
const wake=['wake','休んでいるときに合図が来たら',{fast:'1拍で起きる',slow:'4拍で起きる'}];
function power(row){
  const active=Number(row.awake);
  const mean=(active*40+(100-active))/100;
  const response=(active===100?0:row.wake==='fast'?1:4)+2;
  return {active,mean,response};
}
const sleep=measurement('灯りの仕掛けは、起きているときに40、休んでいるときに1の力を使います。起きる時間を減らし、100拍あたりの平均を比べよう。急な合図には、起きる時間も含めて5拍以内に応えます。',
  [awake,wake],
  row=>{
    const {mean,response}=power(row);
    return [['平均して使う力',mean+'目盛り'],['急な合図への返事',response+'拍'],
      ['知らせ',response<=5?'急な合図にも間に合った':'起きるのを待つ間に遅れた']];
  },
  [{awake:100,wake:'fast'},{awake:25,wake:'fast'},{awake:5,wake:'fast'},{awake:5,wake:'slow'}],
  row=>picture('起きて働く時間と休む時間の割合',ctx=>{
    const {active,mean}=power(row);
    ctx.fillStyle='#bed3c0';ctx.fillRect(30,53,260,45);
    ctx.fillStyle='#a46545';ctx.fillRect(30,53,active*2.6,45);
    ctx.fillStyle='#29483c';
    ctx.fillText('起きている '+active+'拍',30,35);
    ctx.fillText('休んでいる '+(100-active)+'拍',163,35);
    ctx.fillText('平均して使う力 '+mean+'目盛り',80,143);
  }));
const readings=measurement('時刻と温度を一枚の札に書きます。二つを書き終えるまで待つ場合と、時刻を書いたところで箱を開ける場合を比べよう。急ぐ合図を札と一緒に届けたときの返事も測ります。',
  [['read','温度の札を読む時刻',{early:'時刻を書いた直後',ready:'温度まで書いたあと'}],
    ['urgent','急ぐ合図',{separate:'すぐ別に届ける',batch:'温度の札と一緒に届ける'}]],
  row=>{
    const memo=[{time:1,heat:18},{time:2,heat:21}];
    const clockWrite=2,heatWrite=4;
    const readingTime=row.read==='early'?clockWrite:heatWrite;
    const read={time:readingTime>=clockWrite?memo[1].time:memo[0].time,
      heat:readingTime>=heatWrite?memo[1].heat:memo[0].heat};
    const paired=memo.some(entry=>entry.time===read.time&&entry.heat===read.heat);
    const urgentTime=(row.urgent==='batch'?heatWrite:1)+2;
    return [['読んだ札',read.time+'番の時刻、温度'+read.heat],
      ['温度の札',paired?'同じ回に測った値がそろった':'前の回の温度と混ざった'],
      ['急ぐ合図への返事',urgentTime+'拍。'+(urgentTime<=5?'間に合った':'時刻を過ぎた')]];
  },
  [{read:'early',urgent:'batch'},{read:'ready',urgent:'batch'},{read:'ready',urgent:'separate'}]);
const powerAndTiming=changingConditions([sleep,readings]);

export const workshopLanternTimingExperiments={
  'workshop-design-a-real-time-lantern-response-from-an-end-to-end-latency-budget':latency,
  'workshop-reduce-lantern-power-with-sleep-and-coordinate-loosely-timed-readings':powerAndTiming,
};
