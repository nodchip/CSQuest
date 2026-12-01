import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const dark=[39,50,64],blue=[113,171,222],gold=[224,179,99],red=[217,111,93];
const gates={north:{open:true,lit:true},south:{open:true,lit:false},west:{open:false,lit:false}};
const words={north:'北門',south:'南門',west:'西門'};
const writeGate=({open,lit})=>(open?'開いている':'閉まっている')+'、'+(lit?'灯りあり':'灯りなし');
const bits=Array.from({length:8},(_,i)=>[1,2,4].map(mask=>Boolean(i&mask)));
function compareRules(shape) {
  const original=(pass,lit,watch)=>!pass||lit&&watch;
  const replacement={
    split:(pass,lit,watch)=>(!pass||lit)&&(!pass||watch),
    weak:(pass,lit,watch)=>!pass||lit||watch,
    inverse:(pass,lit,watch)=>!lit||!watch||pass,
  }[shape];
  return bits.filter(values=>original(...values)!==replacement(...values));
}
const gateRules=changingConditions([
  measurement('北門が開いている、という一枚の札があります。別の門を見に行っても、その札の門は北門のままです。門を選び、見に行った門の記録を一枚の札と見比べます。',[
    ['gate','見に行く門',words],
  ],({gate})=>[['北門の札','開いている'],[words[gate]+'のいま',writeGate(gates[gate])]],
  [{gate:'north'},{gate:'west'},{gate:'south'}],({gate})=>
    colorGrid([gold,gates[gate].open?blue:dark,gates[gate].lit?gold:dark],3,'左は北門の札、中央は選んだ門、右はその灯り。記録は下に表示します。',25)),
  measurement('見回りで、開いているのに灯りがない門を探します。南門に灯りを足した場合も調べます。閉まっている門は、灯りがなくても「開いているのに暗い門」には数えません。',[
    ['south','南門の灯り',{dark:'まだ灯りがない',light:'灯りをともす'}],
  ],({south})=>{
    const rows=Object.entries({...gates,south:{...gates.south,lit:south==='light'}});
    const darkOpen=rows.filter(([,gate])=>gate.open&&!gate.lit).map(([name])=>words[name]);
    return [['開いていて灯りがない門',darkOpen.join('、')||'なし'],
      ['開いているすべての門に灯りがあるか',darkOpen.length?'ない':'ある']];
  },[{south:'dark'},{south:'light'}]),
  measurement('「通すなら、灯りも番人も必要」と書いた札を、読みやすく二枚に分けます。書き換えた札が元と同じ判断をするか、通す・灯り・番人の有無の組み合わせを全部試します。',[
    ['shape','書き換えた札',{split:'通すなら灯りが必要。通すなら番人も必要',weak:'通すなら灯りか番人のどちらかでよい',inverse:'灯りと番人がいれば通す'}],
  ],({shape})=>{
    const mismatches=compareRules(shape);
    return [['別の判断になった組',mismatches.length+'通り'],
      ['最初に違った組',mismatches.length?mismatches[0].map((value,i)=>['通す','灯り','番人'][i]+'は'+(value?'あり':'なし')).join('、'):'なし']];
  },[{shape:'weak'},{shape:'inverse'},{shape:'split'}]),
  measurement('どの建物でも、閉まった戸なら鍵がかかっていることを確かめます。北の戸には鍵があり、西の戸は閉まっていて鍵がありません。棚の板には戸の決まりを当てはめません。北だけを見る場合と、全部を見る場合を比べます。',[
    ['scope','確かめる範囲',{first:'北の戸だけ',all:'北の戸、西の戸、棚の板'}],
    ['lock','西の戸の鍵',{off:'かかっていない',on:'かけた'}],
  ],({scope,lock})=>{
    const records=[{name:'北の戸',door:true,closed:true,locked:true},{name:'西の戸',door:true,closed:true,locked:lock==='on'},
      {name:'棚の板',door:false,closed:false,locked:false}];
    const broken=records.slice(0,scope==='first'?1:3).filter(({door,closed,locked})=>door&&closed&&!locked);
    return [['閉まった戸に鍵があるか',broken.length?'西の戸に鍵がない':'調べた戸には鍵があった']];
  },[{scope:'first',lock:'off'},{scope:'all',lock:'off'},{scope:'all',lock:'on'}]),
]);

const passages=[
  {need:['lamp'],give:'route'},{need:['route','key'],give:'pass'},{need:['pass'],give:'message'},
];
const names={lamp:'灯りが見えた',key:'鍵を持っている',route:'道が分かった',pass:'門を通れる',message:'行き先を知らせる'};
function startingFacts(kit) {
  return new Set(kit==='both'?['lamp','key']:['lamp']);
}
function moveForward(kit) {
  const known=startingFacts(kit);
  const log=[];
  for(const {need,give} of passages){
    if(need.every(item=>known.has(item))){known.add(give);log.push(names[give]);}
  }
  return log;
}
function lookBack(kit,query) {
  const known=startingFacts(kit),log=[];
  function confirm(target){
    log.push(names[target]);
    if(known.has(target))return true;
    return passages.find(rule=>rule.give===target)?.need.every(confirm)??false;
  }
  return {can:confirm(query),log};
}
function checkDenial(kit) {
  const clauses=[...passages.map(rule=>[...rule.need.map(item=>'!'+item),rule.give]),
    ...[...startingFacts(kit)].map(item=>[item]),['!pass']];
  const known=new Set(clauses.map(row=>[...row].sort().join(',')));
  const derived=new Set();
  const flip=item=>item.startsWith('!')?item.slice(1):'!'+item;
  for(let right=1;right<clauses.length;right++){
    for(let left=0;left<right;left++){
      for(const item of clauses[left]){
        const opposite=flip(item);
        if(!clauses[right].includes(opposite))continue;
        const merged=[...new Set([...clauses[left].filter(token=>token!==item),...clauses[right].filter(token=>token!==opposite)])].sort();
        if(!merged.length)return {contradiction:true,derived:[...derived]};
        if(merged.some(token=>merged.includes(flip(token))))continue;
        const code=merged.join(',');
        if(!known.has(code)){
          if(merged.length===1&&!merged[0].startsWith('!'))derived.add(names[merged[0]]);
          known.add(code);
          clauses.push(merged);
        }
      }
    }
  }
  return {contradiction:false,derived:[...derived]};
}
const kitField=['kit','番人が持つ手がかり',{both:'灯りと鍵',lamp:'灯りだけ'}];
const inference=changingConditions([
  measurement('番人は灯りが見えれば道が分かります。道と鍵がそろえば門を通れ、通れれば行き先も知らせられます。手元の札を変え、理由を一つずつ足して何が分かるか確かめます。',[
    kitField,
  ],({kit})=>[['札を読んで分かった順',moveForward(kit).join(' → ')]],
  [{kit:'both'},{kit:'lamp'}],({kit})=>{
    const result=moveForward(kit);
    return colorGrid(['route','pass','message'].map(item=>result.includes(names[item])?blue:dark),3,
      '左から道が分かる、門を通れる、行き先を知らせる。確かめた順は下に表示します。',23);
  }),
  measurement('今度は旅人から一つだけ質問されました。質問に答えるのに要る札を、答えのほうから逆にたどります。質問や手元の札を変えて、調べた順を見ます。',[
    kitField,['query','旅人の質問',{pass:'門を通れるか',message:'行き先を知らせられるか'}],
  ],({kit,query})=>{
    const {can,log}=lookBack(kit,query);
    return [['確かめた順',log.join(' → ')],['手がかりだけで答えられたか',can?'答えられた':'手がかりが足りなかった']];
  },[{kit:'both',query:'pass'},{kit:'lamp',query:'pass'},{kit:'both',query:'message'}]),
  measurement('「門は通れない」と書いた札も机に置いてみます。反対のことを書いた札どうしを照らして、手元の札と一緒に成り立つか、鍵がある場合とない場合で比べましょう。',[
    kitField,
  ],({kit})=>{
    const {contradiction,derived}=checkDenial(kit);
    return [['照らして新たに分かったこと',derived.join('、')||'なし'],
      ['「門は通れない」という札',contradiction?'手元の札と一緒には成り立たない':'手元の札からは矛盾を見つけられない']];
  },
  [{kit:'both'},{kit:'lamp'}]),
]);

const faults={supply:'共通の動力',joint:'留め具',stone:'灯り石'};
function mill(fault) {
  const wheel=fault!=='supply';
  const reaches=wheel&&fault!=='joint';
  return {wheel,reaches,lit:reaches&&fault!=='stone'};
}
const millReadings=({wheel,reaches,lit})=>[['水車',wheel?'回った':'止まった'],['動力は灯りの手前まで',reaches?'届いた':'届かなかった'],
  ['灯り',lit?'ともった':'ともらなかった']];
const repair=changingConditions([
  measurement('工房の灯りがつきません。水車も止まった場合と水車は回る場合で、最初に確かめる範囲を分けます。灯りの手前まで回る力が届いたかも見てみよう。',[
    ['fault','工房の様子',{supply:'水車も灯りも止まった',joint:'水車は回り、留め具の先へ力が届かない',stone:'水車は回り、灯りの手前まで力が届く'}],
  ],({fault})=>{
    const model=mill(fault);
    const suspect=!model.wheel?'supply':!model.reaches?'joint':'stone';
    return [...millReadings(model),['最初に調べるところ',faults[suspect]]];
  },[{fault:'supply'},{fault:'joint'},{fault:'stone'}],({fault})=>{
    const {wheel,reaches,lit}=mill(fault);
    return colorGrid([wheel?blue:red,reaches?blue:red,lit?gold:dark],3,'左から水車、灯りの手前、灯り。動いたところは下に表示します。',24);
  }),
  measurement('昔の帳面には、留め具を締め直して直った灯りと、灯り石を換えて直った灯りがあります。今回は灯りの手前まで力が来ています。昔と同じ手入れを一つずつ試しましょう。',[
    ['fix','昔の帳面から選ぶ手入れ',{joint:'留め具を締め直す',stone:'灯り石を取り替える'}],
  ],({fix})=>millReadings(mill(fix==='stone'?'':'stone')),
  [{fix:'joint'},{fix:'stone'}]),
  measurement('本物の灯りを取り替える前に、水車の模型で部品を一つずつ止めます。水車は回り、灯りの手前まで力は届くのに、ともらないという今回の見え方に合うものを探します。',[
    ['fault','模型で止めるところ',faults],
  ],({fault})=>{
    const model=mill(fault);
    return [...millReadings(model),['今回の様子と合うか',model.wheel&&model.reaches&&!model.lit?'合った':'合わなかった']];
  },[{fault:'supply'},{fault:'joint'},{fault:'stone'}]),
]);

export const workshopMillRulesExperiments={
  'workshop-make-clauses-that-keep-the-gate-rules-equivalent':gateRules,
  'workshop-arrive-at-the-same-gate-from-facts-or-from-a-question':inference,
  'workshop-diagnose-the-mill-with-a-rule-a-case-and-a-component-model':repair,
};
