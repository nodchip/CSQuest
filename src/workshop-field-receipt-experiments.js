import {playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const measure={
  prompt:'船の揺れを測る許しがあるときだけ、記録を取ります。横に押される強さを測ったら、道具を替えて回る速さを記してね。一拍測れなかったときも、時刻の控えは詰めずに残そう。',
  controls:{allow:'この場面だけ揺れを測ってよいと聞く',deny:'測る許しがない場面に戻す',push:'横に押される強さを測る道具に替える',
    turn:'回る速さを測る道具に替える',wait:'一拍だけ測らずに進む',measure:'今の揺れを測って拍を控える',reset:'最初の控えに戻す'},
  start:()=>({allowed:false,tool:'push',beat:0,records:[],last:null,declined:false}),
  send(s,a){
    if(a==='reset')return measure.start();
    if(a==='wait')return {...s,beat:s.beat+1,last:null,note:'一拍測れないまま進んだ。'};
    if(a==='measure'){
      if(!s.allowed)return {...s,last:null,declined:true,note:'測る許しがないので、記録は取らなかった。'};
      const value=s.tool==='push'?2:15;
      const last={beat:s.beat,type:s.tool,axis:s.tool==='push'?'船の横':'柱のまわり',value};
      return {...s,beat:s.beat+1,records:[...s.records,last],last,declined:false,note:'道具の種類、向き、値と、測った拍を一緒に控えた。'};
    }
    const updates={allow:{allowed:true},deny:{allowed:false},push:{tool:'push'},turn:{tool:'turn'}};
    return {...s,...updates[a],last:null,declined:false,note:'測る道具か、測ってよい条件を替えた。'};
  },
  read(s){
    const [first]=s.records,last=s.records.at(-1);
    const missing=last?last.beat-first.beat+1-s.records.length:0;
    return [['今の測り方',s.declined?'許可がなく測らなかった':!s.last?'未確認':s.last.type==='push'?'横に押される強さ '+s.last.value+'目盛り':'回る速さ '+s.last.value+'度ずつ（一拍あたり）'],
      ['測った向き',s.last?.axis??'未確認'],['測った拍',s.records.map(sample=>sample.beat+1).join('、')||'なし'],
      ['空いた拍',missing+'拍']];
  },
  draw:s=>s.records.length?workshopCanvasPicture('左から順に測った拍。上の列は横に押された揺れ、下の列は回る揺れ。空いた拍には印がありません。',ctx=>{
    const last=s.records.at(-1).beat;
    const at=beat=>66+beat*225/Math.max(3,last);
    ctx.strokeStyle='#baa887';
    for(const y of [61,121]){
      ctx.beginPath();ctx.moveTo(66,y);ctx.lineTo(291,y);ctx.stroke();
    }
    ctx.fillStyle='#214b54';ctx.fillText('押す',23,66);ctx.fillText('回る',23,126);
    for(const sample of s.records){
      const x=at(sample.beat),y=sample.type==='push'?61:121;
      ctx.fillStyle='#985333';ctx.fillRect(x-4,y-12,8,24);
    }
  }):undefined,
  checks:{'許しがない場合は記録を取らないと確かめる':s=>s.declined,
    '横に押される揺れを拍と向きつきで測る':s=>s.last?.type==='push',
    '回る揺れは別の道具で測る':s=>s.last?.type==='turn',
    '測れなかった拍があっても、空きはそのまま残す':s=>s.last&&s.records.length>=2&&s.last.beat-s.records.at(-2).beat>1},
};

const sampleBundle={mark:'波-3',records:[{beat:0,type:'push',axis:'船の横',value:2},{beat:1,type:'turn',axis:'柱のまわり',value:15},{beat:3,type:'turn',axis:'柱のまわり',value:15}]};
const transfer={
  prompt:'送り方を試すため、波の控えを三件選んで束の番号を付けました。連絡がないときに送ってみて、つながり直したら同じ番号の束を送り直そう。もう一度送っても港で一組だけ数えるか確かめてね。',
  controls:{reach:'港との連絡をつなぐ',cut:'港との連絡を止める',send:'束「波-3」を港へ送る',reset:'束を送る前に戻す'},
  start:()=>({connected:false,local:'まだ送っていない',ledger:{},reply:null}),
  send(s,a){
    if(a==='reset')return transfer.start();
    if(a==='reach'||a==='cut')return {...s,connected:a==='reach',reply:null,note:'港との連絡を替えた。'};
    if(!s.connected)return {...s,local:'保留中',reply:'まだ届かない',note:'手元に置いた束を、連絡が戻るまで保留した。'};
    const exists=Object.hasOwn(s.ledger,sampleBundle.mark);
    const ledger=exists?s.ledger:{...s.ledger,[sampleBundle.mark]:sampleBundle.records};
    return {...s,ledger,local:'受付を確認した',reply:exists?'同じ番号の束は記録済み':'束を一組記録した',
      note:exists?'同じ束の記録を返した。帳面には足していない。':'港で受け取ったと返事が来た。'};
  },
  read:s=>[['束の番号',sampleBundle.mark],['手元の束',s.local],['受付の答え',s.reply??'未確認'],
    ['港に残った束',Object.keys(s.ledger).length+'組'],['港が受けた記録',Object.values(s.ledger).flat().length+'件']],
  checks:{'連絡がない場合は手元に保留する':s=>s.local==='保留中'&&Object.keys(s.ledger).length===0,
    '連絡が戻ったら、同じ束を送り一組残す':s=>s.reply==='束を一組記録した'&&Object.keys(s.ledger).length===1,
    'もう一度同じ番号で送り、港の束を増やさない':s=>s.reply==='同じ番号の束は記録済み'&&Object.keys(s.ledger).length===1},
};

const call={
  prompt:'港の受付を呼ぶ前に、宛先の札を開こう。見るだけでは呼びかけずに済むこと、途中でやめられることを確かめてから呼んでね。書状では別に宛先と文を読みます。',
  controls:{open:'窓口を呼ぶ支度をして宛先を見る',cancel:'呼びかけを取りやめる',call:'確かめた港の受付を呼ぶ',
    letter:'書状の宛先と文を読む',reset:'呼びかける前に戻す'},
  start:()=>({ready:false,checkedLetter:false,status:null}),
  send(s,a){
    if(a==='reset')return call.start();
    if(a==='open')return {...s,ready:true,status:'始める前',note:'宛先を出した。呼びかけはまだ始めていない。'};
    if(a==='letter')return {...s,checkedLetter:true,note:'書状の行き先と文を読んだ。確認だけなので、まだ送っていない。'};
    if(!s.ready)return {...s,note:'まず、呼ぶ宛先を開こう。'};
    return {...s,ready:false,status:a==='call'?'港の受付を呼んだ':'取りやめた',
      note:a==='call'?'宛先を確認したうえで、呼ぶ操作をした。':'窓口は呼ばずに戻った。'};
  },
  read:s=>[['呼ぶ宛先',s.ready?'港の受付、鐘の番号3':'宛先の札を閉じている'],['呼びかけ',s.status??'未確認'],
    ['書状の控え',s.checkedLetter?'宛先と文を確認した、まだ送っていない':'まだ見ていない']],
  checks:{'宛先を開くだけでは呼ばないことを確かめる':s=>s.status==='始める前',
    '取りやめたときも相手を呼ばない':s=>s.status==='取りやめた',
    '宛先を確かめたうえで本人が呼ぶ':s=>s.status==='港の受付を呼んだ',
    '書状の宛先と文を、呼びかけとは別に確認する':s=>s.checkedLetter},
};

const letterId='港-7';
const labels=['まだ頼んでいない','手元で待っている','港で受け付けた','相手に届いた、読んだか未確認','相手が読んだと確認した'];
const letter={
  prompt:'書状は、手元で出発を待つ、港が受け取る、相手に届く、相手が読む、の順に進みます。港で受け付けたあと同じ番号で送り直し、書状が増えないことも確かめてね。',
  controls:{queue:'書状を一通、手元で送る順に入れる',accept:'港から受け付けた印を受け取る',retry:'同じ番号の書状を送り直す',
    deliver:'書状が相手に届いた印を受け取る',read:'相手が読んだ印を受け取る',reset:'出発前から確かめる'},
  start:()=>({step:0,receipt:[],last:null}),
  send(s,a){
    if(a==='reset')return letter.start();
    const next={queue:1,accept:2,deliver:3,read:4};
    if(a==='retry'&&s.step>=2){
      const receipt=[...new Set([...s.receipt,letterId])];
      return {...s,receipt,last:'retry',note:'同じ番号があったので、新しい書状には数えなかった。'};
    }
    if(next[a]!==s.step+1)return {...s,note:'先の段階の確認がまだ来ていないか、すでに済んでいる。'};
    return {step:next[a],receipt:a==='accept'?[letterId]:s.receipt,last:a,note:labels[next[a]]+'。'};
  },
  read:s=>[['書状の番号',letterId],['書状の状態',labels[s.step]],['受付の記録',s.last==='retry'?'同じ書状が'+s.receipt.length+'通':s.receipt.length+'通']],
  checks:{'手元で送る順を待つ状態を確認する':s=>s.step===1,'港に届いたところまでを確認する':s=>s.step===2,
    '同じ番号で送り直しても書状が増えないと確かめる':s=>s.last==='retry'&&s.receipt.length===1,
    '相手が受け取った印と、読んだ印を区別する':s=>s.step===3,'読んだという印が来たときだけ、読んだと記す':s=>s.step===4},
};

export const workshopFieldReceiptExperiments={
  'workshop-collect-permitted-motion-samples-and-log-each-mobile-batch-once':playEvents([measure,transfer]),
  'workshop-keep-call-confirmation-and-message-delivery-states-separate-on-a-mobile-device':playEvents([call,letter]),
};
