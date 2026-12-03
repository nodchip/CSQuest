import {applyBellGate,runBellGates} from './bell-gates.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const pct=value=>Number((value*100).toFixed(2))+'%';
const round=value=>Number(value.toFixed(6));
const twoNames=['00','01','10','11'];
const states={plus:'はじめの組・同じ向き',minus:'はじめの組・逆の向き',swap:'入れ替えた組・同じ向き',swapMinus:'入れ替えた組・逆の向き'};
const obs={straight:'まっすぐのガラス',diagonal:'斜めのガラス'};
const pairGates={plus:['ha','ab'],minus:['ha','ab','za'],swap:['ha','ab','xb'],swapMinus:['ha','ab','xb','za']};
const stateVector=key=>runBellGates(pairGates[key]).at(-1);
const readPair=(vector,left,right)=>{
  if(left==='diagonal')vector=applyBellGate(vector,'ha');
  if(right==='diagonal')vector=applyBellGate(vector,'hb');
  return vector.map(x=>x*x);
};
const pairSigns=measurement('同じ種類の光の玉をいくつか作り、左右の塔へ一つずつ送ります。両方で同じ向きのガラスを使うと何が分かるか、四種類を順に調べよう。',
  [['origin','用意する光の組',states],['view','両側で使うガラス',obs]],({origin,view})=>{
    const [p00,p01,p10,p11]=readPair(stateVector(origin),view,view);
    return [['同じ印が出る割合',pct(p00+p11)],['違う印が出る割合',pct(p01+p10)],['右だけで0が出る割合',pct(p00+p10)]];
  },Object.keys(states).flatMap(origin=>Object.keys(obs).map(view=>({origin,view}))));
const twoChoices={a:'最初の向き',b:'二つ目の向き'};
function fixedRulesCeiling(){
  let best=0;
  for(let rule=0;rule<16;rule++){
    let wins=0;
    for(let a=0;a<2;a++)for(let b=0;b<2;b++){
      const left=(rule>>a)&1,right=(rule>>(2+b))&1;
      if((left^right)===(a&b))wins++;
    }
    best=Math.max(best,wins);
  }
  return best/4;
}
function chshCorrelation(alice,bob,mode){
  const a=alice==='a'?0:Math.PI/2,b=bob==='a'?Math.PI/4:-Math.PI/4;
  const expect=alice==='b'&&bob==='b'?-1:1;
  const value=mode==='bell'?Math.cos(a-b):1;
  return {value,win:(1+expect*value)/2,expect};
}
const compareBell=measurement('左右の塔はそれぞれ二つの向きから選べます。両方とも二つ目を使うときだけ、違う印なら鐘を鳴らします。伝言を交わさずに、いつも同じ札を出す組と、つないだ光の組を比べよう。',
  [['mode','左右に渡すもの',{fixed:'いつも同じ札を出す決まり',bell:'二つを一組にした光'}],['alice','左の塔',twoChoices],['bob','右の塔',twoChoices]],({mode,alice,bob})=>{
    const row=chshCorrelation(alice,bob,mode);
    const all=['a','b'].flatMap(a=>['a','b'].map(b=>chshCorrelation(a,b,mode).win));
    return [['この向きの約束',row.expect===1?'同じ印で鐘':'違う印で鐘'],['この組で鐘が鳴る割合',pct(row.win)],
      ['四組を同じ頻度で選んだ平均',pct(all.reduce((a,b)=>a+b,0)/4)],['札だけの十六通りを比べた上限',pct(fixedRulesCeiling())]];
  },['fixed','bell'].flatMap(mode=>['a','b'].flatMap(alice=>['a','b'].map(bob=>({mode,alice,bob})))));
const apartBell=measurement('右の塔にまだ左の記録は届いていません。左のガラスを替えたり印を入れ替えたりしたとき、右だけで出た数と、記録を持ち寄ったときの数を見比べよう。',
  [['left','左の塔での操作',{plain:'まっすぐに見る',tilted:'斜めに見る',flip:'印を入れ替えてからまっすぐ見る'}]],({left})=>{
    let state=stateVector('plus');
    if(left==='flip')state=applyBellGate(state,'xa');
    const [p00,p01,p10,p11]=readPair(state,left==='tilted'?'diagonal':'straight','straight');
    return [['右だけで0が出る割合',pct(p00+p10)],['右だけで1が出る割合',pct(p01+p11)],['持ち寄って同じ印だった割合',pct(p00+p11)]];
  },[{left:'plain'},{left:'tilted'},{left:'flip'}]);

const normInputs={a:[[Math.sqrt(.6),0],[Math.sqrt(.4),0]],b:[[Math.sqrt(.6),0],[0,Math.sqrt(.4)]],c:[[1,0],[1,0]]};
const stateFigs={a:'0に多めに向いた光',b:'片方が同じ量で90度ずれた光',c:'二つとも強さ1の光'};
const square=pair=>pair[0]**2+pair[1]**2;
const totalStrength=state=>state.reduce((total,part)=>total+square(part),0);
const startNorm=measurement('光を二つに分ける前に、二つの道へ進む強さの記録を確かめます。どこか片方へ着く割合を足したとき、全体が1になる用意の仕方はどれかな。',
  [['sample','光の用意',stateFigs]],({sample})=>{
    const values=normInputs[sample];
    const total=totalStrength(values);
    return [['二つの強さの二乗を足した数',round(total)],['光の用意',Math.abs(total-1)<1e-9?'使える':'強さを調整する']];
  },Object.keys(stateFigs).map(sample=>({sample})));
const hParts=([a,b])=>[a.map((v,i)=>(v+b[i])*Math.SQRT1_2),a.map((v,i)=>(v-b[i])*Math.SQRT1_2)];
const reorder={cross:([a,b])=>[b,a],reverse:([a,b])=>[a,b.map(v=>-v)],join:hParts};
const gateWords={cross:'二つを入れ替える門',reverse:'片方の向きを逆にする門',join:'二つを合わせて分け直す門'};
const straight=[ [1,0], [0,0] ], tilted=[ [0,0], [1,0] ];
const backtrack=measurement('二通りの光を道具へ通してから、逆にたどります。あとから元の用意を見分けられるか、二つを合わせる門と、両方を同じ光にしてしまう道具で試そう。',
  [['input','通す光',{zero:'出口0へ向いていた光',one:'出口1へ向いていた光'}],['operation','使う道具',{h:'二つを合わせる門',phase:'両方を90度ずらす道具',erase:'同じ光を用意し直す道具'}]],({input,operation})=>{
    const before=input==='zero'?straight:tilted;
    const phase=([x,y])=>[-y,x];
    const forward=operation==='h'?hParts(before):operation==='phase'?before.map(phase):straight;
    const recovered=operation==='h'?hParts(forward):operation==='phase'?forward.map(([x,y])=>[y,-x]):forward;
    const same=before.every((part,i)=>part.every((value,j)=>Math.abs(value-recovered[i][j])<1e-9));
    return [['通した光を読んだ割合',forward.map(value=>pct(square(value))).join('、')],
      ['両方の用意を見分けて戻れるか',operation==='erase'?'二つとも同じになった':same?'もとに戻った':'残った光が違う']];
  },[{input:'zero',operation:'h'},{input:'one',operation:'h'},{input:'one',operation:'phase'},{input:'one',operation:'erase'}]);
const peekLight=measurement('途中を見た場合は、光が出口0に出た回だけの続きです。途中を見なかった場合、出口0だった光を合わせ直した場合、同じ見方で読み直した場合を比べてね。',
  [['observation','途中の読み方',{keep:'途中を見ずに合わせ直す',peek:'途中で0を得てから合わせ直す',again:'途中で0を得てまた同じ見方で読む'}]],({observation})=>{
    const state=observation==='keep'?hParts(normInputs.a):observation==='peek'?hParts(straight):straight;
    return [['出口0に出る割合',pct(square(state[0]))],['出口1に出る割合',pct(square(state[1]))]];
  },[{observation:'keep'},{observation:'peek'},{observation:'again'}]);

const asParts=state=>state.map(part=>part.map(round).join('／')).join('、');
function readGate(state){
  return [['二本の光の強さと向き',asParts(state)],['出た印の割合',state.map(pair=>pct(square(pair))).join('、')]];
}
const realGates=measurement('二つの道に先に違う強さの光を用意しました。左右を入れ替える門、片方の向きを逆にする門、二つを合わせ直す門に順に通して見てね。',
  [['gate','光の前に置く門',gateWords]],({gate})=>readGate(reorder[gate]([[.6,0],[.8,0]])),Object.keys(gateWords).map(gate=>({gate})));
const gateSequence={
  prompt:'最初の光を合わせる門に通し、真ん中に入れる門を替えてから、もう一度二つを合わせます。二つ目の出口が光る並びと、一つ目が光る並びを見つけよう。',
  controls:{join:'合わせ直す門を足す',cross:'入れ替える門を足す',reverse:'向きを逆にする門を足す',undo:'最後の門を戻す',clear:'門の並びを空にする'},
  start:()=>({gates:[]}),
  send(state,action){
    let gates=state.gates;
    if(action==='clear')gates=[];
    else if(action==='undo')gates=gates.slice(0,-1);
    else if(gates.length<3)gates=[...gates,action];
    return {gates,note:gates.map(gate=>gateWords[gate]).join(' → ')||'まだ門がありません。'};
  },
  read(state){
    const end=state.gates.reduce((light,gate)=>reorder[gate](light),straight);
    return [['門の並び',state.gates.map(gate=>gateWords[gate]).join(' → ')||'なし'],...readGate(end)];
  },
  checks:{
    '合わせる門を二つ使う':s=>s.gates.join(' ')==='join join',
    '間に入れ替える門を入れる':s=>s.gates.join(' ')==='join cross join',
    '間に向きを逆にする門を入れる':s=>s.gates.join(' ')==='join reverse join',
  },
};
const complexGates=measurement('片方の光を四分の一回転させてから門を通します。同じ門を二度通すと、用意した光の向きと強さが戻るか確かめてね。',
  [['gate','光の前に置く門',gateWords],['count','通す回数',{'1':'一回','2':'二回'}]],({gate,count})=>{
    const source=[[.6,0],[0,.8]];
    const end=Number(count)===1?reorder[gate](source):reorder[gate](reorder[gate](source));
    return [...readGate(end),['はじめの光に戻ったか',end.every((part,i)=>part.every((value,j)=>Math.abs(value-source[i][j])<1e-9))?'戻った':'変わった']];
  },Object.keys(gateWords).flatMap(gate=>[1,2].map(count=>({gate,count}))));
function assemble(parts){
  const stages=parts.flatMap(type=>type.prompts.map((prompt,index)=>({type,index,prompt})));
  return {
    prompts:stages.map(({prompt})=>prompt),
    controls(stage){const {type,index}=stages[stage];return type.controls(index);},
    start(stage){const {type,index}=stages[stage];return type.start(index);},
    apply(s,action,stage){const {type,index}=stages[stage];return type.apply(s,action,index);},
    view(s,stage){const {type,index}=stages[stage];return type.view(s,index);},
    complete(stage,s){const {type,index}=stages[stage];return type.complete(index,s);},
    pending(stage,s){const {type,index}=stages[stage];return type.pending(index,s);},
  };
}

const asJoint=vector=>[['四つの出方の強さ',vector.map(round).join('、')],
  ['四つの印が出る割合',vector.map(x=>pct(x*x)).join('、')]];
const tensorRail=measurement('左右の光は別々に用意してあります。右が二つへ等しく向いているときに、左も合わせ直すと、四つの組の強さがどうなるか見てね。',
  [['left','左の光へすること',{zero:'最初の光をそのまま置く',split:'二つを合わせる門へ通す'}]],({left})=>{
    const a=left==='zero'?[1,0]:[Math.SQRT1_2,Math.SQRT1_2],b=[Math.SQRT1_2,Math.SQRT1_2];
    return asJoint(a.flatMap(x=>b.map(y=>x*y)));
  },[{left:'zero'},{left:'split'}]);
const controlledRail=measurement('左右のうち見張り役を一つ決めます。見張り役に印1が立ったときだけ、もう片方の印を入れ替えます。左右の見張りを替えて同じ札を通そう。',
  [['input','入り口の二つの印',{'10':'左1、右0','01':'左0、右1','00':'どちらも0'}],
    ['watch','見張り役',{ab:'左が見張る',ba:'右が見張る'}]],({input,watch})=>{
    const initial=twoNames.map(name=>+(name===input));
    const result=applyBellGate(initial,watch);
    return [['出た二つの印',twoNames[result.indexOf(1)]]];
  },[{input:'10',watch:'ab'},{input:'10',watch:'ba'},{input:'01',watch:'ab'},{input:'01',watch:'ba'}]);
const joinedRail=measurement('左だけを二つに分けた光と、右をつなげた光を比べます。さらに両方が1のときだけ向きを逆にすると、まっすぐなガラスと斜めのガラスで何が変わるかな。',
  [['step','加える門',{one:'左だけに門を通す',two:'右を入れ替える門も足す',sign:'両方1なら向きを逆にする門も足す'}],['view','最後に使うガラス',obs]],({step,view})=>{
    const gates=step==='one'?['ha']:['ha','ab'];
    let v=runBellGates(gates).at(-1);
    if(step==='sign')v=v.map((value,i)=>i===3?-value:value);
    const [a,b,c,d]=readPair(v,view,view);
    return [...asJoint(v),['同じ印が出る割合',pct(a+d)],['違う印が出る割合',pct(b+c)]];
  },[{step:'one',view:'straight'},{step:'two',view:'straight'},{step:'sign',view:'straight'},{step:'two',view:'diagonal'},{step:'sign',view:'diagonal'}]);
export const workshopLinkedLightGates={
  'workshop-compare-the-paired-marks-from-two-towers':changingConditions([pairSigns,compareBell,apartBell]),
  'workshop-decide-when-to-read-the-light':changingConditions([startNorm,backtrack,peekLight]),
  'workshop-turn-three-gates-to-guide-the-light':assemble([changingConditions([realGates]),playEvents([gateSequence]),changingConditions([complexGates])]),
  'workshop-follow-the-control-between-two-light-rails':changingConditions([tensorRail,controlledRail,joinedRail]),
};
