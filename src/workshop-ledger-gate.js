import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

function copyLedger(source,destination,requested,available=3){
  if(source==='locked')return {lines:0,reply:'その台帳を読む許しがありません'};
  if(destination!=='own')return {lines:0,reply:'仕分け係の机を届け先にしてください'};
  return {lines:Math.min(requested,available),reply:'写しを渡しました'};
}

const entry=measurement('手元には前日の控えがあり、今日の台帳は柵の向こうです。前日の控え、柵越し、番の人がいる窓口の三つを試して、何が受け取れるか見ましょう。',
  [['way','読み方',{own:'手元の控えを開く',reach:'柵の外から台帳に手を伸ばす',window:'窓口で今日の写しを頼む'}]],
  ({way})=>{
    if(way==='own')return [['窓口の受付','0回'],['返事','前日の控えを手元で読みました']];
    if(way==='reach')return [['窓口の受付','0回'],['返事','柵の外からは取れません']];
    const copy=copyLedger('today','own',1);
    return [['窓口の受付','1回'],['今日の写し',copy.lines+'行'],['返事',copy.reply]];
  },['own','reach','window'].map(way=>({way})));

const request=measurement('今日の台帳には三行あります。窓口に、台帳の名前、届け先、写してほしい最大の行数を伝えましょう。一行と四行を頼み、届く行数を比べてね。届け先を別の机にしたときと、写す許しのない台帳を頼んだときの返事も確かめましょう。',
  [['source','台帳',{today:'今日の台帳',locked:'写す許しのない台帳'}],
    ['destination','届け先',{own:'仕分け係の机',other:'荷造り係の机'}],
    ['amount','最大の行数',{'1':'一行','4':'四行'}]],
  ({source,destination,amount})=>{
    const copy=copyLedger(source,destination,Number(amount));
    return [['受け取った写し',copy.lines+'行'],['返事',copy.reply]];
  },[{source:'today',destination:'own',amount:1},{source:'today',destination:'own',amount:4},
    {source:'today',destination:'other'},{source:'locked',destination:'own'}]);

const start=()=>({available:true,phase:'ready',visits:0,packing:0});
const transfer=playEvents([{
  prompt:'台帳が棚にあれば、写しを頼んだあとすぐ仕分けに戻れます。一度記したらやり直し、貸し出してから頼みましょう。待つ間、別の係が台を使います。台帳を棚に戻して仕分けを再開したあと、交代の時計も鳴らしてみてね。',
  controls:{order:'窓口に写しを頼む',lend:'台帳を貸し出す',return:'台帳を棚に戻す',resume:'写しを受け取って仕分けを再開',clock:'交代の時計を鳴らす',reset:'最初から試し直す'},
  start,
  send(s,action){
    if(action==='reset')return {...start(),note:'台帳を棚に戻し、仕分けの最初から試し直します。'};
    if(action==='lend'&&s.phase==='ready')return {...s,available:false,note:'台帳が貸し出されました。'};
    if(action==='order'&&s.phase==='ready'){
      if(s.available)return {...s,phase:'immediate',visits:1,note:'番が写しを渡したので、仕分けの続きに戻りました。'};
      return {...s,phase:'waiting',visits:1,packing:1,note:'台帳を待つ間に、荷造り係が台を使い、一箱を仕上げました。'};
    }
    if(action==='return'&&s.phase==='waiting')return {...s,available:true,phase:'notified',note:'台帳が戻りました。番が写しを渡せると知らせました。'};
    if(action==='resume'&&s.phase==='notified')return {...s,phase:'resumed',note:'写しを受け取り、仕分けの続きに戻りました。'};
    if(action==='clock'&&s.phase!=='waiting'&&s.phase!=='notified'){
      return {...s,phase:'clock',visits:0,packing:s.packing+1,note:'時計が鳴り、窓口を通らずに荷造りへ交代しました。'};
    }
    return {...s,note:'今、台帳がどこにあり、誰が台を使っているか確かめましょう。'};
  },
  read:s=>[['次の仕事',['waiting','notified','clock'].includes(s.phase)?'荷造り':'仕分けの続き'],['窓口の受付',s.visits+'回'],['荷造り',s.packing+'箱'],
    ['写し',s.phase==='waiting'?'返却待ち':s.phase==='notified'?'受け取れる':['immediate','resumed'].includes(s.phase)?'受け取り済み':'この試行では受け取っていない']],
  checks:{'写しをすぐ受け取って仕分けへ戻る':s=>s.phase==='immediate',
    '貸出中は荷造りへ交代する':s=>s.phase==='waiting',
    '返却後に仕分けを再開する':s=>s.phase==='resumed',
    '時計の合図で窓口を通らず交代する':s=>s.phase==='clock'},
}]);

const batches=measurement('六行の写しを頼みます。一行ずつと三行ずつで、窓口へ何往復するか数えましょう。三行ずつ頼むときも、台帳を写す許しがなければどうなるか確かめましょう。',
  [['size','一度に頼む量',{'1':'一行','3':'三行'}],['permit','台帳を写す許し',{valid:'ある',missing:'ない'}]],
  ({size,permit})=>{
    const lines=Number(size);
    let received=0,visits=0;
    while(received<6){
      visits++;
      const copy=copyLedger(permit==='valid'?'today':'locked','own',lines,6-received);
      if(copy.lines===0)break;
      received+=copy.lines;
    }
    return [['写せた行',received+'行'],['窓口の往復',visits+'回'],['許しを確かめた回数',visits+'回']];
  },[{size:1,permit:'valid'},{size:3,permit:'valid'},{size:3,permit:'missing'}]);

const measurements=changingConditions([entry,request,batches]);
const at=stage=>stage===2?transfer:measurements;
const pos=stage=>[0,1,0,2][stage];

export const workshopLedgerGate={
  'workshop-return-the-ledger-through-the-gate':{
    prompts:[entry.prompt,request.prompt,...transfer.prompts,batches.prompt],
    start:stage=>at(stage).start(pos(stage)),
    controls:stage=>at(stage).controls(pos(stage)),
    apply:(s,a,stage)=>at(stage).apply(s,a,pos(stage)),
    view:(s,stage)=>at(stage).view(s,pos(stage)),
    complete:(stage,s)=>at(stage).complete(pos(stage),s),
    pending:(stage,s)=>at(stage).pending(pos(stage),s),
  },
};
