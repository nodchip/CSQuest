import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const dark=[39,50,64],blue=[113,171,222],gold=[224,179,99],red=[217,111,93];
const premises={guard:{guard:true,bell:false},bell:{guard:false,bell:true}};
function watchRecord({entry}) {
  const evidence=premises[entry];
  const types=new Set(evidence?.guard?['番人']:evidence?.bell?['鐘']:[]);
  if(evidence)types.add('番人');
  return {types:[...types],conflict:types.has('番人')&&types.has('鐘'),attached:!!evidence};
}
const choices=['entry','書庫の見張り欄',{guard:'番人ミナトを書く',empty:'空欄のまま',bell:'鐘の名前を書く'}];
const links=[
  ['北の館','町にある','河口の町'],
  ['河口の町','地方の一部','湿地地方'],
  ['北の館','番人が付く','ミナト'],
];
const ontology=changingConditions([
  measurement('北の館には本を置いています。書庫で、番人が一人でも付けば「見張り付き」と呼びます。見張り欄に誰を書くかを変えて、館の種類が分かるか確かめましょう。',[
    choices,
  ],settings=>{
    const record=watchRecord(settings);
    return [['北の館の種類','書庫'],['見張り付きの書庫か',record.conflict?'書き付けが食い違い、判定を止めた':record.attached?'見張り付きと確かめた':'見張り欄が空で、まだ分からない']];
  },[{entry:'guard'},{entry:'empty'},{entry:'bell'}],settings=>{
    const {attached,conflict}=watchRecord(settings);
    return colorGrid([blue,conflict?red:attached?gold:dark],2,'左は書庫、右は見張り欄。分類と食い違いは下に表示します。',24);
  }),
  measurement('西の館では見張り欄が空です。鐘の名前が書かれた場合も調べます。見張り欄に書いてよいのは番人だけで、番人と鐘は同じものにできません。',[
    choices,
  ],settings=>{
    const {types,conflict}=watchRecord(settings);
    return [['見張り欄から分かること',types.join('と')||'番人がいるかは不明'],
      ['帳面の食い違い',conflict?'同じものが番人と鐘になった':'見つからなかった']];
  },[{entry:'empty'},{entry:'bell'},{entry:'guard'}]),
  measurement('北の館から河口の町へ、町から湿地地方へ、二つの矢印をたどります。館もその地方にあると書くには、二つの書き付けをつなぐ決まりが必要です。矢印の向きと決まりを変えて試します。',[
    ['way','矢印を読む向き',{out:'北の館から出る向き',back:'北の館へ入る向き'}],
    ['rule','館と地方についての決まり',{none:'書き付けをたどるだけ',add:'町にある館は、その町が属す地方にもある'}],
  ],({way,rule})=>{
    const first=links.filter(link=>way==='out'?link[0]==='北の館':link[2]==='北の館');
    const town=first.find(([,kind])=>kind==='町にある')?.[2];
    const region=links.find(([from,kind])=>from===town&&kind==='地方の一部')?.[2];
    return [['館から町と地方へたどる道',region?'北の館 → '+town+' → '+region:'この向きではたどれなかった'],
      ['館がある地方として書けること',rule==='add'&&region?region:'地方を直接示す書き付けは作らなかった']];
  },[{way:'out',rule:'none'},{way:'out',rule:'add'},{way:'back',rule:'add'}]),
  measurement('係が知りたいのは、北の館がどこにあるか、見張りが付くか、何時に開くかです。つながり、書庫の種類、普段の開館時刻の控えを取り替え、帳面で何が分かるか確かめます。西の館の開館時刻はまだ不明です。',[
    ['ledger','使う帳面',{links:'場所のつながり',types:'書庫の種類と番人の決まり',custom:'いつもの開館時刻と、その例外'}],
  ],({ledger})=>{
    const place=links.find(([from,kind])=>from==='北の館'&&kind==='町にある')?.[2];
    return [['北の館がある町',ledger==='links'?place:'この帳面には書いていない'],
      ['北の館は見張り付きか',ledger==='types'&&watchRecord({entry:'guard'}).attached?'見張り付き':'この帳面だけでは分からない'],
      ['西の館の時刻',ledger==='custom'?'普段は朝。西の館に例外がないかは未確認':'記録がない']];
  },[{ledger:'links'},{ledger:'types'},{ledger:'custom'}]),
]);

const halls=[{name:'北の館',place:'河口の印',label:'港'},{name:'西の館',place:'河口の印',label:'港',time:'朝'},
  {name:'南の館',place:'湾の印',label:'港'}];
const towns=[{place:'河口の印',label:'港',region:'湿地地方'}];
function findHalls({key='mark',open='optional',alias='none'}={}) {
  return halls.flatMap(hall=>{
    const place=alias==='same'&&hall.place==='湾の印'?'河口の印':hall.place;
    return towns.filter(town=>(key==='mark'?place===town.place:hall.label===town.label)&&(open!=='required'||hall.time))
      .map(town=>({...hall,region:town.region}));
  });
}
const hallReadings=matches=>[['見つかった館',matches.length+'件'],...matches.map(hall=>[hall.name,hall.region+'、開く時刻は'+(hall.time??'記録なし')])];
const archive=changingConditions([
  measurement('書庫の帳面には、館がある町の印が付いています。町の帳面には、印ごとの地方が載っています。別の町でもどちらも「港」と呼ぶ場合、呼び名や印を照らすと何が起きるでしょう。',[
    ['key','二冊を合わせる手がかり',{label:'町の呼び名',mark:'町ごとに付いた印'}],
  ],settings=>hallReadings(findHalls(settings)),[{key:'label'},{key:'mark'}],settings=>{
    const matches=findHalls(settings);
    return colorGrid(halls.map(hall=>matches.some(row=>row.name===hall.name)?blue:dark),3,
      '左から北、西、南の館。見つかった館と開く時刻は下に表示します。',25);
  }),
  measurement('西の館には開く時刻が書かれていますが、北の館は空欄です。開く時刻が書かれた館だけを残す場合と、分からない館も帳面に残す場合を比べます。',[
    ['open','開く時刻の扱い',{required:'書かれている館だけを残す',optional:'空欄の館も残す'}],
  ],settings=>hallReadings(findHalls(settings)),[{open:'required'},{open:'optional'}]),
  measurement('南の館の印を調べると、湾の印と河口の印を同じ町で使っていたと町の係から知らせが来ました。同じ町を指すという届けを使った場合と、印の文字だけで合わせた場合を比べましょう。',[
    ['alias','町の印を合わせるとき',{none:'帳面に押した印だけを照らす',same:'二つの印が同じ町だという届けを使う'}],
  ],settings=>hallReadings(findHalls(settings)),[{alias:'none'},{alias:'same'}]),
]);

const notices={pass:false,close:true,reopen:false};
const message=['notice','届いた知らせ',{pass:'いつもの許可札',close:'橋守から通行止め',reopen:'橋守から新しい解除の知らせ'}];
function bridgeReport({notice,weather='rain'}) {
  return [['許可札を持つ旅人',notices[notice]?'通ってよいという判断を取り下げた':'通ってよいと案内した'],
    ['橋の石',weather==='rain'?'雨で濡れている':'濡れているかは分からない']];
}
const claims={A:'渡れるという案内',B:'橋は修理で閉鎖中という知らせ',C:'その修理は前の工事だという知らせ'};
function reconsider(arrived) {
  const attacks=[['B','A'],['C','B']].filter(([from,to])=>arrived.includes(from)&&arrived.includes(to));
  const accepted=new Set();
  let previous=-1;
  while(accepted.size!==previous){
    previous=accepted.size;
    for(const claim of arrived){
      const attackers=attacks.filter(([,to])=>to===claim).map(([from])=>from);
      if(attackers.every(attacker=>attacks.some(([from,to])=>to===attacker&&accepted.has(from))))accepted.add(claim);
    }
  }
  return [...accepted].sort().map(claim=>claims[claim]);
}
const bridge=changingConditions([
  measurement('川橋はふだん、許可札を持つ旅人なら渡れます。橋守から通行止めが届き、その後に解除の知らせが届きました。いままで届いた知らせを変えて、旅人に何と伝えるか確かめます。',[
    message,
  ],bridgeReport,[{notice:'pass'},{notice:'close'},{notice:'reopen'}],({notice})=>
    colorGrid([blue,notices[notice]?red:gold],2,'左は許可札、右は橋の状態。案内を続けられるかは下に表示します。',27)),
  measurement('橋が閉まったという書き付けと、雨が降って石が濡れたという書き付けがあります。どちらが届いたかを変え、石の状態と渡ってよいかの答えを並べて比べましょう。',[
    message,['weather','石について届いた話',{unknown:'石の話はまだ届いていない',rain:'雨で石が濡れたという話が届いた'}],
  ],bridgeReport,[{notice:'pass',weather:'rain'},{notice:'close',weather:'rain'},{notice:'close',weather:'unknown'}]),
  measurement('掲示に「橋は渡れる」とあります。閉鎖の知らせではそれを取り下げてほしいと言われました。後から「その知らせは前の工事だ」との書き付けも届きました。どこまで届いたかで、どの書き付けを残せるか比べます。',[
    ['received','机に届いた書き付け',{one:'渡れるという案内だけ',two:'閉鎖の知らせまで',three:'前の工事だったという知らせまで'}],
  ],({received})=>{
    const arrived=received==='one'?['A']:received==='two'?['A','B']:['A','B','C'];
    return [['いま採用できる書き付け',reconsider(arrived).join('、')]];
  },[{received:'one'},{received:'two'},{received:'three'}]),
]);

export const workshopArchiveReasoningExperiments={
  'workshop-give-the-guilds-records-meanings-that-can-be-combined':ontology,
  'workshop-join-two-archives-on-a-shared-place-identifier':archive,
  'workshop-revise-the-bridge-judgment-when-a-new-notice-arrives':bridge,
};
