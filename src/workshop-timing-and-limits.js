import {performanceModes,performanceState} from './latency-throughput.js';
import {workloadMeasurement} from './workload-cpi.js';
import {cpiReplay} from './cpi-memory.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const condition=scene=>changingConditions([scene]);
const tick=n=>n+'拍';
const fixed=n=>n.toFixed(1);
const deskField=[['desk','調べる窓口',{east:'東の窓口',west:'西の窓口'}]];
const deskRuns=[{desk:'east'},{desk:'west'}];
const waitTimes={east:[...Array(19).fill(2),50],west:[...Array(19).fill(4),12]};
const replies={east:{all:50,fail:2},west:{all:60,fail:12}};
const atPercent=(times,part)=>times.toSorted((a,b)=>a-b)[Math.ceil(times.length*part)-1];

const line=playEvents([{
  prompt:'一通ずつ返す窓口では一拍進めると一人に返事が届きます。そのときと、全員に届いたときの記録を残そう。次に、四通まとめて返す窓口でも、全員に返事が届くまで進めてね。',
  controls:{tick:'一拍進める',serial:'一通ずつ返す窓口に替える',batch:'四通まとめて返す窓口に替える'},
  start:()=>({mode:'serial',elapsed:0}),
  send(state,action){
    if(action!=='tick')return {mode:action,elapsed:0,note:'窓口を替えた。'};
    const elapsed=Math.min(state.elapsed+1,Math.max(...performanceModes[state.mode].times));
    return {...state,elapsed,note:elapsed+'拍目を見た。'};
  },
  read:({mode,elapsed})=>{
    const {done,mean,finished}=performanceState(mode,elapsed);
    const times=performanceModes[mode].times.map((time,i)=>[i+1+'人目',time<=elapsed?tick(time):'待っている']);
    return [['見ている時刻',tick(elapsed)],['返事を受けた旅人',done+'人'],...times,
      ['平均の待ち',finished?tick(fixed(mean)):'まだ全員に届いていない']];
  },
  checks:{'一通目を受け取った拍':s=>s.mode==='serial'&&s.elapsed===1,
    '一通ずつの窓口で全員に届いた拍':s=>s.mode==='serial'&&performanceState(s.mode,s.elapsed).finished,
    'まとめる窓口で全員に届いた拍':s=>s.mode==='batch'&&performanceState(s.mode,s.elapsed).finished},
}]);
const desk=condition(measurement('各窓口に二十人来ました。平均の待ち時間と、長く待った人まで含めた時刻を数えよう。平均が同じときに、最後まで待った人も同じ拍数になるかな。',
  deskField,({desk})=>{
    const times=waitTimes[desk];
    const mean=times.reduce((sum,value)=>sum+value,0)/times.length;
    return [['平均の待ち',tick(fixed(mean))],['95%が返事を受けた拍',tick(atPercent(times,.95))],['99%が返事を受けた拍',tick(atPercent(times,.99))]];
  },deskRuns));
const counts=condition(measurement('荷の受け渡しを十拍ずつ数えます。東と西の窓口で、返事を送った件数と、本当に荷を渡せた件数を比べよう。',
  deskField,({desk})=>{
    const {all,fail}=replies[desk],completed=all-fail;
    return [['返事',all+'件'],['荷を渡せた数',completed+'件'],['一拍に渡せた数',fixed(completed/10)+'件'],['失敗の割合',(fail/all*100).toFixed(0)+'%']];
  },deskRuns));
const queue=condition(measurement('一拍に四件まで荷物を渡せる窓口です。三拍の間、毎拍三件来るときと六件来るときで、列と係の忙しさを比べよう。',
  [['arrivals','一拍に来る荷物',{quiet:'三件',crowd:'六件'}]],
  ({arrivals})=>{
    const perTick=arrivals==='quiet'?3:6,capacity=4;
    let waiting=0,done=0;
    for(let t=0;t<3;t++){
      waiting+=perTick;
      const handed=Math.min(waiting,capacity);
      waiting-=handed;
      done+=handed;
    }
    return [['渡した数',done+'件'],['使った枠の割合',(done/(3*capacity)*100)+'%'],['残った列',waiting+'件']];
  },[{arrivals:'quiet'},{arrivals:'crowd'}]));

function stages(scenes){
  return {
    prompts:scenes.map(scene=>scene.prompts[0]),
    start:i=>scenes[i].start(0),controls:i=>scenes[i].controls(0),
    apply:(state,action,i)=>scenes[i].apply(state,action,0),view:(state,i)=>scenes[i].view(state,0),
    complete:(i,state)=>scenes[i].complete(0,state),pending:(i,state)=>scenes[i].pending(0,state),
  };
}

const designs={base:{cards:120,beats:1.2,speed:2},fewer:{cards:90,beats:1.4,speed:2},faster:{cards:120,beats:1.2,speed:2.4}};
const compact=n=>Number(n.toFixed(2));
const cycles=changingConditions([
  measurement('数を計算する札が多い束と、棚から読む札が多い束があります。それぞれを甲と乙の仕掛けで動かそう。どちらが早く終わるかな。',
    [['work','札の束',{P:'計算の札が多い',Q:'棚を読む札が多い'}],['device','仕掛け',{A:'甲',B:'乙'}]],
    ({work,device})=>{
      const {instructions,cycles,nanoseconds}=workloadMeasurement(work,device);
      return [['札の枚数',instructions],['進んだ拍',cycles],['かかった時間',compact(nanoseconds)]];
    },['P','Q'].flatMap(work=>['A','B'].map(device=>({work,device})))),
  measurement('同じ仕事を、今の仕掛け、札の少ない組と、刻の速い組で試します。一枚あたりの拍や全部を終えるまでの時間を見てね。',
    [['change','組み方',{base:'今の仕掛け',fewer:'札を少なくする',faster:'刻を速くする'}]],
    ({change})=>{
      const {cards,beats,speed}=designs[change];
      return [['札の数',cards],['札一枚あたりの拍',beats],['全部の拍',compact(cards*beats)],['終わる時刻',compact(cards*beats/speed)]];
    },['base','fewer','faster'].map(change=>({change}))),
  measurement('北と森の仕掛けで、十枚の札を動かします。札や数が近い棚になく、探し直した拍も数えてね。',
    [['place','動かす仕掛け',{north:'北の仕掛け',forest:'森の仕掛け'}]],
    ({place})=>{
      const {trace,cycles}=cpiReplay(place,10);
      const numbers=key=>trace.filter(record=>record[key]).map(record=>record.instruction).join('、')||'なし';
      return [['札を探し直した番',numbers('instructionMiss')],['数を探し直した番',numbers('dataMiss')],['全部の拍',cycles]];
    },['north','forest'].map(place=>({place}))),
  measurement('北の仕掛けで遠い棚を使うと、読むたび待つことがあります。数を近くに移した場合と、待ちが全部なくなると仮定した場合を比べよう。',
    [['change','棚の支度',{base:'今のまま',near:'よく使う数を近い棚へ移す',noWait:'札も数も手元にあると仮定する'}]],
    ({change})=>{
      const {trace}=cpiReplay('north',10);
      const spent=trace.reduce((sum,record)=>sum+(change==='base'?record.spent:change==='noWait'?1:1+(record.instructionMiss?3:0)),0);
      return [['札の数',trace.length],['待った拍',spent-trace.length],['全部の拍',spent]];
    },['base','near','noWait'].map(change=>({change}))),
]);

function workTime(sketch,painting,crew,talk=0){
  return [['下書き',tick(sketch)],['塗りにかかる時間',tick(painting/crew)],['打ち合わせ',tick(talk)],
    ['終わるまで',tick(sketch+painting/crew+talk)]];
}
const limits=changingConditions([
  measurement('下書きに20拍かかり、塗る作業には一人で80拍かかります。下書きは手分けできません。塗り手が一人、四人、八人のときで、何拍かかるか調べよう。',
    [['crew','塗り手',{one:'一人',four:'四人',eight:'八人'}]],
    ({crew})=>workTime(20,80,{one:1,four:4,eight:8}[crew]),['one','four','eight'].map(crew=>({crew}))),
  measurement('一人で100拍の仕事のうち、分担できない下書きが20拍の看板と5拍の看板があります。塗り手をいくらでも増やせるとして、最大で何倍の速さになるか見比べてね。',
    [['sketch','一人で下書きする時間',{long:'20拍',short:'5拍'}]],
    ({sketch})=>{
      const remaining=sketch==='long'?20:5;
      return [['増員しても残る時間',tick(remaining)],['上限',100/remaining+'倍']];
    },[{sketch:'long'},{sketch:'short'}]),
  measurement('塗り手は四人。まず打ち合わせのない場合と、八拍かかる場合で比べよう。次に下書きの道具を替え、下書きが10拍で済む場合も試してね。',
    [['plan','工房の段取り',{ideal:'打ち合わせなし',talk:'打ち合わせに8拍',short:'打ち合わせに8拍、下書きを10拍に短くする'}]],
    ({plan})=>workTime(plan==='short'?10:20,80,4,plan==='ideal'?0:8),['ideal','talk','short'].map(plan=>({plan}))),
  measurement('下書き20拍と打ち合わせ8拍で、塗り手は四人です。塗る看板が倍に増えたら、前に見積もった時間で終わるかな。',
    [['load','注文の量',{regular:'いつもの量',big:'塗る看板が倍'}]],
    ({load})=>workTime(20,load==='big'?160:80,4,8),[{load:'regular'},{load:'big'}]),
]);
export const workshopTimingAndLimits={
  'workshop-measures-that-answer-the-question':stages([line,desk,counts,queue]),
  'workshop-follow-the-cycles':cycles,
  'workshop-the-work-that-cannot-be-shared':limits,
};
