import {samplingTimes,createSamplingTrial,samplingStep} from './sensor-sampling.js';
import {quantizeReading} from './sensor-quantization.js';
import {gate} from './circuit.js';
import {counterTrace} from './two-bit-counter.js';
import {register} from './workshop-parts-of-a-computer.js';
import {next as moveGate, states as gateStates} from './workshop-gate-through-one-shift.js';
import {subsetKeys,subsetNext,subsetRun} from './subset-automaton.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const condition=scene=>changingConditions([scene]);
const event=scene=>playEvents([scene]);
function stages(scenes){
  return {
    prompts:scenes.map(scene=>scene.prompts[0]),
    start:i=>scenes[i].start(0),controls:i=>scenes[i].controls(0),
    apply:(state,action,i)=>scenes[i].apply(state,action,0),view:(state,i)=>scenes[i].view(state,0),
    complete:(i,state)=>scenes[i].complete(0,state),pending:(i,state)=>scenes[i].pending(0,state),
  };
}
const timeOptions={marked:'刻の印があるときに見る',half:'次の刻の半分で見る'};
const valueOptions={needle:'針の強さをそのまま書く',marks:'四つの印へ写す'};
const signals=changingConditions([
  measurement('針が動く様子を、刻の印がある所と次の刻までの途中で見ます。見た値をそのまま書く方法と、四つの印に置き換える方法を両方試してね。',
    [['time','見る時刻',timeOptions],['style','書き方',valueOptions]],
    ({time,style})=>{
      const strength=time==='marked'?0.8:1.3;
      const reading=style==='needle'?['強さ',strength]:['印',quantizeReading(strength).code];
      return [reading,['刻の印だけで見る当番の帳面',time==='marked'?'この時刻の位置を記録した':'同じ強さの位置は記録されなかった']];
    },[{time:'marked',style:'needle'},{time:'marked',style:'marks'},{time:'half',style:'marks'},{time:'half',style:'needle'}]),
  measurement('灯台が一瞬光る夜と、一度も光らない夜を二刻おきに見ます。同じように見えたら、一刻おきで短い合図を探そう。',
    [['pulse','灯台',{short:'一瞬だけ光る',none:'光らない'}],['interval','見る間隔',{slow:'二刻おき',fast:'一刻おき'}]],
    ({pulse,interval})=>{
      const id=pulse==='none'?'noneSlow':interval==='fast'?'shortFast':'shortSlow';
      const samples=pulse==='none'&&interval==='fast'?samplingTimes('shortFast').map(time=>({time,value:0})):
        samplingTimes(id).reduce(samplingStep,createSamplingTrial(id)).samples;
      const lit=samples.filter(sample=>sample.value);
      return [['帳面',samples.map(({time,value})=>time+'刻 '+(value?'点灯':'消灯')).join('、')],
        ['合図',lit.length?lit.map(({time})=>'時刻'+time+'に合図を記録').join('、'):'合図は記録にない']];
    },[{pulse:'short',interval:'slow'},{pulse:'none',interval:'slow'},{pulse:'short',interval:'fast'}]),
  measurement('弱い灯り二つと、とても強い灯りを四つの印で写します。別々の強さが同じ印になるか、測れる範囲も確かめよう。',
    [['light','灯りの強さ',{weak:'0.2',stronger:'0.8',over:'4.2'}]],
    ({light})=>{
      const {code,clipped}=quantizeReading({weak:0.2,stronger:0.8,over:4.2}[light]);
      return [['印',code],['範囲',clipped?'範囲外':'範囲内']];
    },['weak','stronger','over'].map(light=>({light}))),
  measurement('今の印では0.2と0.8が同じになります。区切りを半分の幅にしたときと、測れる範囲を広げたときで、何が見分けられるか見てね。',
    [['setting','道具の調整',{original:'今のまま',fine:'区切りを半分にし、印を八つにする',wide:'区切りの幅はそのままで、印を八つにする'}]],
    ({setting})=>{
      const width=setting==='fine'?0.5:1,steps=setting==='original'?4:8;
      const labels=[0.2,0.8].map(value=>Math.floor(value/width).toString(2).padStart(Math.log2(steps),'0'));
      return [['0.2と0.8の印',labels.join('・')],['強い灯り',4.2<steps*width?'4.2は範囲内':'4.2は範囲外']];
    },['original','fine','wide'].map(setting=>({setting}))),
]);

const bitPairs=Array.from({length:8},(_,n)=>n.toString(2).padStart(3,'0'));
const flags=n=>n.toString(2).padStart(2,'0');
const clock=stages([
  condition(measurement('二本の綱をどちらか引くと戸が開きます。許しの印を省いた仕掛けと、二本に共通の許しの印を一つ置いた仕掛けを、八通りで試そう。',
    [['route','綱のつなぎ方',{loose:'許しの印を調べるところを外す',shared:'二本の綱で許しの印を一つ使う'}]],
    ({route})=>{
      const wrong=bitPairs.filter(combination=>{
        const [permit,manual,automatic]=[...combination].map(Number);
        const old=gate('OR',gate('AND',permit,manual),gate('AND',permit,automatic));
        const rope=gate('OR',manual,automatic);
        return old!==(route==='shared'?gate('AND',permit,rope):rope);
      });
      return [['違う組',wrong.join('、')||'なし'],['比べた組',bitPairs.length]];
    },[{route:'loose'},{route:'shared'}])),
  event({
    prompt:'入口の印を1に変えた直後と、合図を送った後を見てね。次は入口を0に変え、同じように合図の前後で石に何が残るか記そう。',
    controls:{one:'入口を1にする',zero:'入口を0にする',clock:'刻の合図を送る'},
    start:()=>({input:0,output:0,last:null}),
    send(state,action){
      const input=action==='one'?1:action==='zero'?0:state.input;
      return {input,output:register(state.output,input,action==='clock',true),last:action,note:'入口と石の印を見た。'};
    },
    read:state=>[['入口の印',state.input],['石に残る印',state.output]],
    checks:{
      '入口を1にして、石に0が残る':s=>s.last==='one'&&s.output===0,
      '合図を送って1を写す':s=>s.last==='clock'&&s.output===1,
      '入口を0にしても、石に1が残る':s=>s.last==='zero'&&s.output===1,
      '合図を送って0を写す':s=>s.last==='clock'&&s.output===0,
    },
  }),
  condition(measurement('右の石は合図で印をひっくり返します。左の石は右が1ならひっくり返ります。左が合図の前の右を見る場合と、変えた後の右を見る場合を四回の合図で比べよう。',
    [['order','左の石が見る印',{new:'右を変えた後の印',old:'右を変える前の印'}]],
    ({order})=>{
      const trace=counterTrace('toggle','carry',4);
      const states=order==='old'?trace:[0];
      if(order==='new')for(let step=0;step<4;step++){
        const last=states.at(-1),right=(last&1)^1,left=(last>>1)^right;
        states.push(left*2+right);
      }
      return [['二つの石の印',states.map(flags).join(' → ')]];
    },[{order:'new'},{order:'old'}])),
  event({
    prompt:'小棚を選び、刻の合図で印を写そう。最初は書く許しがないので、合図しても棚は変わらない。許しを出したら棚1に10、棚0に11を入れてね。',
    controls:{shelf0:'棚0を選ぶ',shelf1:'棚1を選ぶ',other:'入口の印を11にする',permit:'書く許しを出す',
      stop:'書く許しを取り消す',clock:'刻の合図を送る'},
    start:()=>({shelves:[0,0],shelf:0,card:2,permit:false,last:null}),
    send(state,action){
      const shelf=action==='shelf0'?0:action==='shelf1'?1:state.shelf;
      const permit=action==='permit'?true:action==='stop'?false:state.permit;
      const card=action==='other'?3:state.card;
      const shelves=state.shelves.map((value,i)=>register(value,card,action==='clock'&&shelf===i,permit));
      return {shelves,shelf,card,permit,last:action,note:'小棚の印を見た。'};
    },
    read:state=>[['選んだ棚',state.shelf],['入口の印',flags(state.card)],['書く許し',state.permit?'あり':'なし'],
      ...state.shelves.map((value,i)=>['棚'+i,flags(value)])],
    checks:{
      '許しがないまま合図を送る':s=>s.last==='clock'&&!s.permit&&s.shelves.every(value=>value===0),
      '棚1だけに10を写す':s=>s.shelves[0]===0&&s.shelves[1]===2,
      '棚1は変えず棚0に11を写す':s=>s.shelves[0]===3&&s.shelves[1]===2,
    },
  }),
]);

const gateControls={request:'荷車の到着を知らせる',clear:'道が空いていると知らせる',blocked:'道がふさがっていると知らせる',
  passed:'荷車が通り終えたと知らせる',shut:'戸が閉じたと知らせる',end:'門番の仕事を終える',reset:'門番の仕事を初めに戻す'};
function gateShift(prompt,checks){
  return event({
    prompt,controls:gateControls,
    start:()=>({place:'closed',previous:null,last:null,blocked:false,crossed:false}),
    send(state,action){
      if(action==='reset')return {place:'closed',previous:null,last:null,blocked:false,crossed:false,note:'門番の仕事を初めに戻した。'};
      const place=moveGate(state.place,action);
      return {place,previous:state.place,last:action,blocked:state.blocked||(state.place==='checking'&&action==='blocked'),
        crossed:state.crossed||(state.place==='open'&&action==='passed'),note:gateStates[place]};
    },
    read:s=>[['門の灯りと様子',gateStates[s.place]],['最後に届いた知らせ',gateControls[s.last]??'まだない']],
    checks,
  });
}
const shift=stages([
  condition(measurement('赤い灯りがついています。門番が荷車を待っているときと、もう仕事を終えたときに、荷車の到着を知らせよう。',
    [['place','今の赤',{closed:'荷車を待っている',stopped:'今日の仕事を終えた'}]],
    ({place})=>[['到着を知らせた後',gateStates[moveGate(place,'request')]]],[{place:'closed'},{place:'stopped'}])),
  gateShift('荷車が来たら、道が空いていると確かめてから通します。通れる灯りと、通り終えて戸が閉じたときの灯りを記そう。',
    {'通れる灯りを確かめる':s=>s.place==='open','通過を知らせ、戸を閉じる':s=>s.crossed&&s.place==='closed'}),
  condition(measurement('「道が空いている」と伝えます。荷車を待っているとき、道を確認しているとき、仕事を終えた後で、門がどう返事するか見よう。',
    [['place','門番の様子',{closed:'荷車を待っている',checking:'通路を確かめている',stopped:'今日の仕事を終えた'}]],
    ({place})=>[['安全を知らせた後',gateStates[moveGate(place,'clear')]]],['closed','checking','stopped'].map(place=>({place})))),
  gateShift('荷車が来ましたが、道がふさがっています。待機に戻った後で道が空いたと知らせ、門が開くか試そう。もう一度荷車を通して終業し、その後の到着も試してね。',
    {'障害物の後、安全の知らせだけでは待機したまま':s=>s.blocked&&s.last==='clear'&&s.previous==='closed'&&s.place==='closed',
      '荷車を通して仕事を終えた後は戸を開けない':s=>s.crossed&&s.last==='request'&&s.previous==='stopped'&&s.place==='stopped'}),
]);

const places={1:'入口',2:'赤の間',4:'門'};
const placeNames=mask=>Object.entries(places).filter(([id])=>mask&Number(id)).map(([,name])=>name).join('・')||'なし';
const official=Object.fromEntries(subsetKeys.map(key=>{
  const [mask,mark]=key.split(':');
  return [key,subsetNext(Number(mask),mark)];
}));
const wrong={...official,'3:b':1};
const markNames={a:'赤',b:'青'};
const marks={red:'赤を送る',blue:'青を送る',reset:'初めに戻す'};
const wordName=word=>[...word].map(mark=>markNames[mark]).join('・')||'印なし';
const routes=stages([
  event({
    prompt:'入口に赤を送ると、入口に残る道と赤の間へ進む道に分かれます。どちらも残して青を送り、次にどこへ進めるか見てね。',
    controls:marks,start:()=>({word:'',mask:1}),
    send(state,action){
      if(action==='reset')return {word:'',mask:1,note:'初めの入口に戻した。'};
      const mark=action==='red'?'a':'b';
      return {word:(state.word+mark).slice(-3),mask:subsetNext(state.mask,mark),note:'行ける場所をすべて残した。'};
    },
    read:s=>[['最後に送った印',wordName(s.word)],['行ける場所',placeNames(s.mask)]],
    checks:{'赤で分かれる':s=>s.word==='a'&&s.mask===3,'青で門にも届く':s=>s.word==='ab'&&s.mask===5},
  }),
  event({
    prompt:'入口と赤の間にいるとき、青を送ります。案内札では入口にしか進めません。行き先に門を加えて、分かれ道を全部残せるか点検しよう。',
    controls:{toggle:'行き先の「門」を加える・外す'},start:()=>({marked:false}),
    send:s=>({marked:!s.marked,note:'青の行き先を書き替えた。'}),
    read:s=>{
      const mask=s.marked?5:1;
      return [['青の行き先',placeNames(mask)],['不足',placeNames(subsetNext(3,'b')&~mask)]];
    },
    checks:{'門が足りない札を確認する':s=>!s.marked,'門を加えた札を確認する':s=>s.marked},
  }),
  event({
    prompt:'直した案内札に赤、青を順に送り、門が開くか見よう。続けて赤を足したときも記してね。',
    controls:marks,start:()=>({word:''}),
    send(state,action){
      if(action==='reset')return {word:'',note:'印を取り出した。'};
      return {word:(state.word+(action==='red'?'a':'b')).slice(-3),note:'印を一つ送った。'};
    },
    read:s=>{
      const {accept,path}=subsetRun(official,s.word);
      return [['最後に送った印',wordName(s.word)],['行ける場所',placeNames(path.at(-1))],['門',accept?'門が開く':'門は閉じる']];
    },
    checks:{'赤・青で開く':s=>s.word==='ab'&&subsetRun(official,s.word).accept,
      '赤・青・赤では閉じる':s=>s.word==='aba'&&!subsetRun(official,s.word).accept},
  }),
  condition(measurement('最後に、行き先が欠けた札と直した札を、長さが0から6の印で総点検します。門が開く条件との違いと、元の分かれ道との違いを見てね。',
    [['rule','案内札',{broken:'門への行き先が欠けた札',fixed:'行き先を直した札'}]],
    ({rule})=>{
      const table=rule==='fixed'?official:wrong;
      let level=[''], words=[...level];
      for(let i=0;i<6;i++){
        level=level.flatMap(prefix=>['a','b'].map(mark=>prefix+mark));
        words.push(...level);
      }
      const differences=words.filter(word=>subsetRun(table,word).accept!==word.endsWith('ab'));
      const wrongRoutes=subsetKeys.filter(key=>table[key]!==official[key]);
      return [['試した列',words.length],['判定の違い',differences.length],['最初に合わなかった列',differences.length?wordName(differences[0]):'なし'],
        ['元の分かれ道と合わない数',wrongRoutes.length]];
    },[{rule:'broken'},{rule:'fixed'}])),
]);

export const workshopSignalsAndRoutes={
  'workshop-signals-and-marks':signals,
  'workshop-a-clock-to-keep-bits':clock,
  'workshop-gate-through-one-shift':shift,
  'workshop-one-state-from-many-trails':routes,
};
