import {gateBit,gateObjects,gatePeople,gateResults} from './policy-mechanism.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const desks={store:'台帳の番',master:'工房長',tool:'道具係'};
const desksFor={ledger:'store',setting:'master',tool:'tool'};
const surface=measurement('台帳の控え、工房の決まりの書き換え、荷運び道具の移動を頼みます。それぞれ担当する窓口へ届けてね。台帳の頼みを道具係に出したときの返事も見ましょう。',
  [['job','仕事',{ledger:'台帳の控え',setting:'工房の決まりを変える',tool:'荷運び道具を移動する'}],['desk','届け先',desks]],
  ({job,desk})=>[['返事',desksFor[job]===desk?desks[desk]+'が受け付けました':'この窓口では引き受けられません']],
  [{job:'ledger',desk:'tool'},...Object.entries(desksFor).map(([job,desk])=>({job,desk}))]);

const pairs=gateResults('normal',0).map(({person,object})=>[person+'-'+object,person,object]);
const keys=playEvents([{
  prompt:'魔術師には記録庫の鍵、配達人には物資庫の鍵が要ります。まず鍵を渡さずに扉を調べ、結果を記しましょう。次に二人へ鍵を一つずつ渡し、それぞれどの扉が開くか調べてね。',
  controls:Object.fromEntries(pairs.map(([action,person,object])=>[action,gatePeople[person]+'への'+gateObjects[object]+'の鍵を渡す・返す'])),
  start:()=>({mask:0}),
  send(s,action){
    const [,person,object]=pairs.find(([id])=>id===action);
    const bit=gateBit(person,object);
    return {mask:s.mask^bit,note:gatePeople[person]+'の'+gateObjects[object]+'の鍵を'+(s.mask&bit?'預かりました。':'渡しました。')};
  },
  read:s=>gateResults('normal',s.mask).map(({person,object,actual})=>[gatePeople[person]+'・'+gateObjects[object],actual?'開く':'閉まる']),
  checks:{'二人が鍵を持たないときの扉を調べる':s=>s.mask===0,'必要な扉だけが開く':s=>gateResults('normal',s.mask).every(result=>result.correct)},
}]);

function registerCount({allowed,count,inside}){
  if(!allowed)return '鍵が合いません';
  if(!Number.isInteger(count)||count<1||count>3)return '一度に書けるのは一枚から三枚まで';
  if(!inside)return '道具が使う棚は持ち場の内側だけです';
  return '';
}

const requests={
  guest:{allowed:false,count:2,inside:true},
  count:{allowed:true,count:4,inside:true},
  outside:{allowed:true,count:2,inside:false},
  ordinary:{allowed:true,count:2,inside:true},
};
const defenses=measurement('物資庫の台帳には札が五枚と書かれています。配達人が二枚を加える頼みと、鍵・枚数・持ち場のどれかが合わない頼みを、一つずつ同じ五枚から試しましょう。',
  [['request','申請',{guest:'鍵のない人が持ち場で二枚を加える',count:'配達人が持ち場で四枚を加える',
    outside:'配達人が持ち場の外で二枚を加える',ordinary:'配達人が持ち場で二枚を加える'}]],
  ({request})=>{
    const attempt=requests[request], rejected=registerCount(attempt);
    return [['返事',rejected||'台帳に書きました'],['札の数',(5+(rejected?0:attempt.count))+'枚']];
  },Object.keys(requests).map(request=>({request})));

const loan=playEvents([{
  prompt:'忙しい日だけ、魔術師にも物資庫の鍵を貸します。貸す前、貸している間、返却後の三回、魔術師に札を一枚加える申請を出してもらい、そのたびに結果を記そう。貸出と返却が記録に残ることも確かめてね。',
  controls:{try:'魔術師からの申請を確かめる',grant:'物資庫の鍵を貸す',revoke:'物資庫の鍵を返してもらう',reset:'貸出前から試し直す'},
  start:()=>({borrowed:false,count:5,log:[],attempt:null}),
  send(s,action){
    if(action==='reset')return {borrowed:false,count:5,log:[],attempt:null,note:'貸出前の模型に戻しました。'};
    if(action==='try'){
      const rejected=registerCount({allowed:s.borrowed,count:1,inside:true});
      return {...s,count:s.count+(rejected?0:1),attempt:{approved:!rejected,afterReturn:!s.borrowed&&s.log.length>0},
        note:rejected?'申請を差し戻しました。'+rejected+'。':'申請を受け付け、札の数を一枚増やしました。'};
    }
    const borrowed=action==='grant';
    if(borrowed===s.borrowed)return {...s,note:borrowed?'鍵は貸出中です。':'鍵は手元にあります。'};
    const log=[...s.log,borrowed?'リラが魔術師に貸した':'リラが魔術師から返してもらった'];
    return {...s,borrowed,log,attempt:null,note:'鍵の記録を更新しました。'};
  },
  read:s=>[['魔術師の鍵',s.borrowed?'貸出中':'手元にない'],['物資庫の台帳',s.count+'枚'],
    ['申請',s.attempt?s.attempt.approved?'受付':'差し戻し':'申請なし'],['鍵の記録',s.log.join(' → ')||'記録なし']],
  checks:{'貸す前の申請を差し戻す':s=>s.attempt?.approved===false&&!s.attempt.afterReturn,
    '貸出中に札を一枚加える':s=>s.attempt?.approved===true,
    '返却後の申請を差し戻す':s=>s.attempt?.afterReturn===true},
}]);

const checks=changingConditions([surface,defenses]);
const stages=[checks,keys,checks,loan];
const pos=stage=>stage===2?1:0;

export const workshopLedgerPermissions={
  'workshop-check-who-may-change-the-ledger':{
    prompts:[surface.prompt,...keys.prompts,defenses.prompt,...loan.prompts],
    start:stage=>stages[stage].start(pos(stage)),
    controls:stage=>stages[stage].controls(pos(stage)),
    apply:(s,a,stage)=>stages[stage].apply(s,a,pos(stage)),
    view:(s,stage)=>stages[stage].view(s,pos(stage)),
    complete:(stage,s)=>stages[stage].complete(pos(stage),s),
    pending:(stage,s)=>stages[stage].pending(pos(stage),s),
  },
};
