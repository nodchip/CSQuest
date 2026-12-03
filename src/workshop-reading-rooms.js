import {kernelTrace,kernelCrossings} from './kernel-architecture.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const layouts={
  single:['一つの部屋に全員を置く','司令室と同じ部屋','同じ部屋で手渡す'],
  layer:['係を階に分ける','帳面を扱う階','決まった順に次の係へ'],
  module:['取り替えられる道具を置く','司令室と同じ部屋','役ごとに道具を取り替える'],
  micro:['役によって部屋を分ける','司令室と別の部屋','部屋をまたいで手紙を渡す'],
  bundle:['必要な係を道具と一組にする','持ち運ぶ道具の中','用途が変わるときは一組を入れ直す'],
};
const rooms=changingConditions([
  measurement('部屋割りを替え、帳面を探す係がどこにいるか、仕事をどう渡すかを見よう。',
    [['layout','部屋割り',Object.fromEntries(Object.entries(layouts).map(([id,[label]])=>[id,label]))]],
    ({layout})=>[['帳面を探す係の場所',layouts[layout][1]],['係の仕事の渡し方',layouts[layout][2]]],
    Object.keys(layouts).map(layout=>({layout}))),
  measurement('同じ頼み方で棚の札を読みます。今までの道具、新しくて頼み方が違う道具、新しい道具へ頼み方を伝え直す係を用意した場合を比べよう。',
    [['device','棚を開ける道具',{old:'今までの道具',changed:'新しい道具だけ',adapter:'新しい道具と取り次ぎの係'}]],
    ({device})=>{
      const requests={old:'read',changed:'read',adapter:'fetch'};
      const wanted=device==='old'?'read':'fetch';
      return [['窓口で頼んだこと','棚の札を読む'],['窓口の返事',requests[device]===wanted?'札を読めた':'頼み方が通じない']];
    },['old','changed','adapter'].map(device=>({device}))),
]);

const labels={kernel:'司令室',file:'帳面を探す係',driver:'棚を開ける係',app:'帳面を頼んだ人'};
const routes=playEvents([
  {
    prompt:'帳面を届ける仕事を一手ずつ進めて、今の担当を見よう。同じ部屋を使う場合と、別の部屋へ渡す場合で、境目を通った回数を記してね。',
    controls:{advance:'次の担当へ渡す',single:'同じ部屋で初めに戻す',separate:'別々の部屋で初めに戻す'},
    start:()=>({layout:'monolithic',step:0}),
    send(s,a){
      if(a!=='advance')return {layout:a==='single'?'monolithic':'micro',step:0,note:'帳面を頼む前に戻った。'};
      const length=kernelTrace(s.layout,'normal').length;
      return {...s,step:Math.min(s.step+1,length),note:'次の担当へ渡した。'};
    },
    read:s=>{
      const trail=kernelTrace(s.layout,'normal').slice(0,s.step).map(actor=>labels[actor]);
      return [['今の担当',trail.at(-1)??'帳面を頼むところ'],['通った仕事',trail.join(' → ')||'まだ渡していない'],
        ['部屋をまたいだ回数',kernelCrossings(s.layout,'normal',s.step)]];
    },
    checks:{
      '同じ部屋で帳面を届ける':s=>s.layout==='monolithic'&&s.step===kernelTrace(s.layout,'normal').length,
      '別の部屋を通って帳面を届ける':s=>s.layout==='micro'&&s.step===kernelTrace(s.layout,'normal').length,
    },
  },
  {
    prompt:'帳面を読む係の道具が止まった場面を試します。同じ土台を使う場合と、別室で動く場合で隣の仕事が続くか見よう。別室では読む係を戻してね。',
    controls:{stop:'読む係の道具を止める',restart:'読む係だけ仕事に戻す',single:'同じ土台で初めに戻す',separate:'別室で初めに戻す'},
    start:()=>({separate:false,stopped:false,restarted:false}),
    send(s,a){
      if(a==='single'||a==='separate')return {separate:a==='separate',stopped:false,restarted:false,note:'初めの状態に戻った。'};
      if(a==='stop')return {...s,stopped:true,restarted:false,note:'読む係が止まった。'};
      if(!s.stopped)return {...s,note:'読む係はまだ動いている。'};
      return s.separate?{...s,restarted:true,note:'別室の読む係を戻した。'}:{...s,note:'同じ土台の仕事も止まっている。土台から調べよう。'};
    },
    read:s=>[['読む係',s.restarted?'仕事に戻った':s.stopped?'止まった':'動いている'],
      ['隣の仕事',s.stopped&&!s.separate?'止まった':'続けられる'],['司令室からの知らせ',s.note??'まだ試していない']],
    checks:{'同じ土台では隣も止まる':s=>!s.separate&&s.stopped,'別室で隣が動き続ける':s=>s.separate&&s.stopped&&!s.restarted,
      '別室の読む係を戻す':s=>s.separate&&s.restarted},
  },
]);

const at=i=>i===1||i===2?routes:rooms;
const pos=i=>[0,0,1,1][i];
export const workshopReadingRooms={
  'workshop-fit-the-pieces-of-an-operating-system':{
    prompts:[rooms.prompts[0],...routes.prompts,rooms.prompts[1]],
    start:i=>at(i).start(pos(i)),controls:i=>at(i).controls(pos(i)),
    apply:(s,a,i)=>at(i).apply(s,a,pos(i)),view:(s,i)=>at(i).view(s,pos(i)),
    complete:(i,s)=>at(i).complete(pos(i),s),pending:(i,s)=>at(i).pending(pos(i),s),
  },
};
