import {faultResult} from './fault-lab.js';
import {divide} from './workshop-where-the-failure-begins.js';
import {availabilitySummary,missionLength,missionOutcome} from './availability.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const condition=scene=>changingConditions([scene]);
const gateAnswer=value=>value?'通れる':'通れない';
function gateView(kind,tag,mode){
  const result=faultResult(kind,Number(tag),mode);
  return [['約束',gateAnswer(result.expected)],['控えを使う前の判断',gateAnswer(result.internal)],
    ['門の返事',gateAnswer(result.actual)],['門番の控え',result.handled?'控えを使った':'使っていない']];
}
const gate=changingConditions([
  measurement('門には一番と二番の札を入れられます。どちらも通れるはずです。古い決まりのままで二つを試し、門がどう返すか見よう。',
    [['tag','入れる札',{two:'二番',first:'一番'}]],
    ({tag})=>gateView('software',tag==='two'?2:1,'raw'),
    [{tag:'two'},{tag:'first'}]),
  measurement('古い決まりを使う門に一番の札を入れます。読み取りの石が壊れた別の門には三番の札を入れます。どちらも門番の控えで確かめる場合と、そのまま返す場合を比べよう。',
    [['cause','門の様子',{rule:'古い決まりの門・一番の札',stamp:'読み取りの石が壊れた門・三番の札'}],
      ['mode','返事の出し方',{raw:'そのまま返す',guard:'門番の控えを使う'}]],
    ({cause,mode})=>gateView(cause==='rule'?'software':'hardware',cause==='rule'?1:3,mode),
    ['rule','stamp'].flatMap(cause=>['raw','guard'].map(mode=>({cause,mode})))),
  measurement('十個の荷を同じ数ずつ分けます。二組に分けたあと、組が一つもないときは窓口がどう返すか試そう。組がないと知らせる決まりに替えて、もう一度試してね。',
    [['groups','分ける組',{two:'二組',none:'組がない'}],
      ['handle','分けられないとき',{silent:'その場で作業を止める',explain:'窓口に知らせを出す'}]],
    ({groups,handle})=>{
      const [status,result]=divide(groups==='two'?2n:0n,handle==='explain');
      return [['窓口の返事',status==='例外なし'?'一組に'+result+'個':handle==='explain'?'組の数を確かめてね':'返事なし']];
    },[{groups:'two',handle:'silent'},{groups:'none',handle:'silent'},{groups:'none',handle:'explain'}]),
  measurement('門が開かないとき、どこから調べるとよいでしょう。三つの門を動かし、旅人を止めたときの門番の知らせを見比べよう。',
    [['cause','調べる門',{rule:'古い決まりの門',stamp:'読み取りの石が壊れた門',missing:'帳面が棚にない門'}]],
    ({cause})=>{
      if(cause==='missing')return [['門の返事','帳面が届かない'],['門番の次の仕事','帳面の置き場所を調べる']];
      return [...gateView(cause==='rule'?'software':'hardware',cause==='rule'?1:3,'raw'),
        ['門番の次の仕事',cause==='rule'?'門の決まりを調べる':'読み取りの石を調べる']];
    },['rule','stamp','missing'].map(cause=>({cause}))),
]);

const lampNames={frequent:'短い消灯が何度かある灯台',long:'続けて消灯する灯台'};
const outcomeText={success:'灯りが続いて着いた',interrupted:'途中で灯りが消えた',unavailable:'出発できない'};
const sailing=playEvents([{
  prompt:'船が渡るには四刻かかります。短い消灯がある灯台を使って一刻目から船を進め、次に四刻目から試そう。続けて消灯する灯台を使うときは、六刻目から進めてね。',
  controls:{frequent:'短い消灯がある灯台に替える',long:'続けて消灯する灯台に替える',
    one:'一刻目に出る',four:'四刻目に出る',six:'六刻目に出る',sail:'船を一刻進める'},
  start:()=>({light:'frequent',start:1,ticks:0}),
  send(state,action){
    if(action==='long'||action==='frequent')return {...state,light:action,ticks:0,note:'目印にする灯台を替えた。'};
    if(action!=='sail')return {...state,start:{one:1,four:4,six:6}[action],ticks:0,note:'出発する刻を替えた。'};
    if(journeyResult(state))return {...state,note:'この航海は終わった。出発する刻を替えて、もう一度試せる。'};
    return {...state,ticks:state.ticks+1,note:'船の位置から灯台を見た。'};
  },
  read:s=>{
    const {window}=missionOutcome(s.light,s.start);
    const seen=window.slice(0,s.ticks).map((lit,i)=>(s.start+i)+'刻 '+(lit?'点灯':'消灯'));
    return [['灯台',lampNames[s.light]],['出発する刻',s.start],['見た灯り',seen.join('、')||'航海の前'],
      ['航海の結果',outcomeText[journeyResult(s)]??'まだ渡っていない']];
  },
  checks:{
    '航海の途中で消える':s=>journeyResult(s)==='interrupted',
    '最初から消えていて出発できない':s=>journeyResult(s)==='unavailable',
    '四刻の間に一度も消えず着く':s=>journeyResult(s)==='success',
  },
}]);
function journeyResult({light,start,ticks}){
  const {window,outcome}=missionOutcome(light,start);
  return ticks===missionLength||window.slice(0,ticks).includes(0)?outcome:null;
}
const records=condition(measurement('2つの灯台を12刻ずつ見ます。船を出せるのは、灯りがついている刻です。船を出せる刻と、出発してから4刻続けて灯りがつき、渡り切れる刻を比べましょう。',
  [['light','灯台',lampNames]],({light})=>{
    const {uptime,total,eligible,success}=availabilitySummary(light);
    return [['灯っていた刻',uptime+' / '+total],['船を出せる刻',eligible+'回'],['四刻続けて渡れた出発',success+'回']];
  },[{light:'frequent'},{light:'long'}]));
const repairs=condition(measurement('点灯から九十刻で止まる模型です。修理に十刻かかる場合と一刻で直る場合で、消灯も含めた全体のうち、灯台を使えた割合を比べよう。',
  [['repair','修理にかかる刻',{slow:'十刻',quick:'一刻'}]],
  ({repair})=>{
    const off=repair==='slow'?10:1;
    return [['止まるまで',90+'刻'],['修理',off+'刻'],['使えた割合',(90/(90+off)*100).toFixed(1)+'%']];
  },[{repair:'slow'},{repair:'quick'}]));
const likelihood=condition(measurement('一刻ごとに「その刻の間は消えなかった」となる見込みが99%と95%の二つを比べます。前の刻が結果に影響しないと仮定し、四刻続けて航海できる見込みを調べよう。',
  [['chance','一刻の間は消えない見込み',{usual:'99%',lower:'95%'}]],
  ({chance})=>{
    const probability=chance==='usual'?.99:.95;
    return [['必要な刻',missionLength],['四刻続けて灯る見込み',(probability**missionLength*100).toFixed(2)+'%']];
  },[{chance:'usual'},{chance:'lower'}]));
const checkpoints=[records,sailing,repairs,likelihood];
const lights={
  prompts:checkpoints.map(scene=>scene.prompts[0]),
  start:i=>checkpoints[i].start(0),controls:i=>checkpoints[i].controls(0),
  apply:(state,action,i)=>checkpoints[i].apply(state,action,0),view:(state,i)=>checkpoints[i].view(state,0),
  complete:(i,state)=>checkpoints[i].complete(0,state),pending:(i,state)=>checkpoints[i].pending(0,state),
};
export const workshopFaultsAndLights={
  'workshop-where-the-failure-begins':gate,
  'workshop-which-light-stays-on':lights,
};
