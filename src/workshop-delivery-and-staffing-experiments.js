import {playEvents} from './workshop-measurements.js';

const addressBook={
  prompt:'西の係は雨漏りのした窓口から、屋根のある窓口に移りました。届け先帳を書き替える前と後で、西の荷の知らせを送りましょう。',
  controls:{update:'西の係の届け先を新しい窓口に書き替える',old:'届け先帳を古い控えに戻す',send:'西の荷の知らせを送る'},
  start:()=>({address:'古い窓口',delivery:null,note:''}),
  send(state,action){
    if(action!=='send')return {address:action==='old'?'古い窓口':'新しい窓口',delivery:null,note:'届け先帳を書き替えた。'};
    const received=state.address==='新しい窓口';
    return {...state,delivery:received?'received':'empty',note:received?'西の係が受け取った。':'古い窓口に届いた。そこには係がいない。'};
  },
  read:({address,note})=>[['担当','西の係'],['帳面の届け先',address],['今回の結果',note]],
  checks:{'古い窓口に送って結果を確かめる':s=>s.delivery==='empty','届け先帳を直してから西の係に届ける':s=>s.delivery==='received'},
};

const deskMarks={
  prompt:'東と西の係は同じ部屋を使います。部屋の印と机の印で、それぞれ西の知らせを渡しましょう。係が交代したら、新しい机の印も試します。',
  controls:{room:'部屋の印を使う',desk:'係ごとの机の印を使う',replace:'西の係と机の印を取り替える',
    dispatch:'西の荷の知らせを渡す',reset:'最初から試す'},
  start:()=>({mark:null,west:'松の印',delivery:null,note:''}),
  send(state,action){
    if(action==='reset')return deskMarks.start();
    if(action==='replace')return {...state,west:'鳥の印',delivery:null,note:'西の係の机は鳥の印になった。'};
    if(action!=='dispatch')return {...state,mark:action,delivery:null,note:action==='desk'?'机の印で探す。':'部屋の印で探す。'};
    if(!state.mark)return {...state,note:'まず何の印で渡すか決めよう。'};
    const desks=[{role:'東の係',room:'工房の印',mark:'川の印'},{role:'西の係',room:'工房の印',mark:state.west}];
    const matches=state.mark==='room'?desks.filter(desk=>desk.room==='工房の印'):desks.filter(desk=>desk.mark===state.west);
    if(matches.length!==1)return {...state,delivery:'ambiguous',note:'同じ部屋に二人いる。部屋の印では相手が決まらない。'};
    return {...state,delivery:matches[0].mark,note:(state.west==='鳥の印'?'新しい':'')+matches[0].role+'へ渡った。'};
  },
  read:({mark,west,note})=>[['二人がいる部屋','工房の印'],['東の係の机','川の印'],['西の係の机',west],
    ['渡す手がかり',mark==='desk'?west:mark==='room'?'工房の印':'選んでいない'],['今回の結果',note]],
  checks:{'部屋の印では相手が決まらないことを確かめる':s=>s.delivery==='ambiguous',
    '松の印の机へ届ける':s=>s.delivery==='松の印','係の交代後は鳥の印の机へ届ける':s=>s.delivery==='鳥の印'},
};

const arrivals={
  prompt:'門番が鈴を鳴らす場合と、荷台の秤が重さを伝える場合に、西の係の帳面へ何が残るか調べましょう。',
  controls:{bell:'門番が到着の鈴を鳴らす',scale:'荷台の秤が重さを伝える'},
  start:()=>({origin:null,record:[],note:''}),
  send({record},origin){
    const message=origin==='bell'?'門番の鈴から「到着」':'荷台の秤から「8目盛り」';
    return {record:[...record,message],origin,note:message+'を受け取った。'};
  },
  read:({record,note})=>[['記録する人','西の係'],['西の係の帳面',record.join('、')||'まだ知らせがない'],['今回の結果',note]],
  checks:{'門番の鈴からの知らせを記録する':s=>s.origin==='bell','荷台の秤からの知らせを記録する':s=>s.origin==='scale'},
};

function tallyTrip(ledger,card,loss='none'){
  if(loss==='outbound')return {ledger,reply:null,note:'札が途中で失われた。'};
  if(!Number.isInteger(card.count))return {ledger,reply:'数の記入をお願いします',note:'名だけでは数が分からない。'};
  const known=Object.hasOwn(ledger,card.id);
  const count=known?ledger[card.id]:card.count;
  return {ledger:known?ledger:{...ledger,[card.id]:count},reply:loss==='inbound'?null:card.id+'・荷'+count,
    note:known?'同じ印の札が届いた。帳面の前の結果を返す。':'荷の数'+count+'を記した。'};
}
const countCard={id:'山印',count:7};
const entries=ledger=>Object.keys(ledger).length;
const summary=ledger=>'帳面への記入は'+entries(ledger)+'回';
const firstTally={
  prompt:'こちらの帳面には荷の数が7と書いてあります。「荷の数」とだけ書いた札と、数も書き写した札を送り、返事を比べましょう。',
  controls:{name:'札に「荷の数」とだけ書く',value:'札に「荷の数7」と書く',send:'札を向こうの工房へ送る'},
  start:()=>({card:null,reply:null,note:'まだ札を書いていない。',sent:null}),
  send(state,action){
    if(action!=='send')return {card:action,reply:null,sent:null,note:'札を書いた。'};
    if(!state.card)return {...state,note:'まず札を書こう。'};
    return {...state,...tallyTrip({},state.card==='value'?countCard:{id:countCard.id}),sent:state.card};
  },
  read:({card,reply,note})=>[['札の内容',card==='value'?'山印・荷の数7':card==='name'?'山印・荷の数':'まだ書いていない'],
    ['向こうからの返事',reply??'まだない'],['今回の結果',note]],
  checks:{'数を書かない場合の返事を確かめる':s=>s.sent==='name','数まで書いて荷の集計を頼む':s=>s.sent==='value'},
};

const lostTally={
  prompt:'行きの札が落ちた場合と、帰りの返事が落ちた場合を、一便ずつ試しましょう。手元の返事と向こうの帳面を見比べます。',
  controls:{outbound:'行きの札が落ちる便にする',inbound:'帰りの返事が落ちる便にする',send:'荷の数を書いた札を送る'},
  start:()=>({loss:null,trip:null,note:''}),
  send(state,action){
    if(action!=='send')return {loss:action,trip:null,note:'試す便を替えた。'};
    if(!state.loss)return {...state,note:'どちらで落ちる便か選ぼう。'};
    const trip=tallyTrip({},countCard,state.loss);
    return {...state,trip,note:trip.note};
  },
  read:({trip,note})=>[['こちらで待つ返事',trip?trip.reply??'時間を過ぎても返事が来ない':'まだ出していない'],
    ['向こうの帳面',trip?summary(trip.ledger):'まだ確認していない'],['今回の結果',note]],
  checks:{'行きの札が落ち、帳面に記入がないことを確かめる':s=>s.loss==='outbound'&&s.trip&&entries(s.trip.ledger)===0,
    '帰りの札が落ちても帳面には記入があることを確かめる':s=>s.loss==='inbound'&&s.trip&&entries(s.trip.ledger)===1},
};
const firstDelivery=tallyTrip({},countCard,'inbound');
const retriedTally={
  prompt:'山印の札で荷7を送りましたが、返事が来ません。向こうではすでに数えています。別の印と同じ印で送り直す場合を、同じ最初の帳面から試しましょう。',
  controls:{reissue:'別の印で荷7の札を送り直す',same:'山印のままで荷7の札を送り直す'},
  start:()=>({...firstDelivery,mode:null,note:'最初の便の返事が来ない。'}),
  send(state,mode){
    const card=mode==='same'?countCard:{...countCard,id:'川印'};
    return {...tallyTrip(firstDelivery.ledger,card),mode};
  },
  read:({ledger,reply,note})=>[['向こうの帳面',summary(ledger)],['数えた荷の合計',String(Object.values(ledger).reduce((sum,count)=>sum+count,0))],
    ['返事',reply??'時間を過ぎても返事が来ない'],['今回の結果',note]],
  checks:{'別の印では同じ荷が二度数えられることを確かめる':s=>s.mode==='reissue'&&entries(s.ledger)===2,
    '山印なら前の結果が返ることを確かめる':s=>s.mode==='same'&&entries(s.ledger)===1},
};

const setup={
  prompt:'部屋には計算席が4席、机が6台あります。一つの持ち場に必要なのは計算席2席、机3台です。三つの持ち場を作れるか試し、受け渡し先を決めて二つの持ち場を開きましょう。',
  controls:{more:'持ち場を一つ増やす',less:'持ち場を一つ減らす',route:'隣の受付を受け渡し先にする',try:'今の用意で仕事を始める'},
  start:()=>({count:0,route:false,result:null,note:''}),
  send(state,action){
    if(action==='route')return {...state,route:true,result:null,note:'受け渡し先を隣の受付にした。'};
    if(action!=='try'){
      const count=Math.min(3,Math.max(0,state.count+(action==='more'?1:-1)));
      return {...state,count,result:null,note:'用意する持ち場は'+count+'か所。'};
    }
    const {count,route}=state;
    if(count>2)return {...state,result:'short',note:'計算席が'+(2*count-4)+'席、机が'+(3*count-6)+'台足りない。'};
    if(!route||count===0)return {...state,result:'missing',note:count?'できた仕事の受け渡し先が決まっていない。':'まだ使う持ち場がない。'};
    return {...state,result:'opened',note:(count===2?'二つの':'一つの')+'持ち場が仕事を始めた。'};
  },
  read:({count,route,note})=>[['必要な計算席',2*count+' / 4席'],['必要な机',3*count+' / 6台'],
    ['受け渡し先',route?'隣の受付':'まだ決めていない'],['今回の結果',note]],
  checks:{'三つの持ち場を試して空きが足りないことを確かめる':s=>s.result==='short',
    '受け渡し先を決め、二つの持ち場で仕事を始める':s=>s.result==='opened'&&s.count===2},
};

const staffing={
  prompt:'札は15枚。今いる係は2人です。係を呼ぶ前、到着する前、到着してからで、一人あたりの平均を比べましょう。呼んだ係は次の刻みに着きます。',
  controls:{call:'係を一人呼ぶ',tick:'時を一刻み進める',assign:'一人あたりの平均を数える',reset:'最初から試す'},
  start:()=>({present:2,incoming:0,measured:null,note:''}),
  send(state,action){
    if(action==='reset')return staffing.start();
    if(action==='call')return state.present+state.incoming===3?
      {...state,note:'配置できるのは3人まで。'}:{...state,incoming:1,measured:null,note:'空いた台に一人呼んだ。'};
    if(action==='tick')return {...state,present:state.present+state.incoming,incoming:0,measured:null,
      note:state.incoming?'呼んだ係が台に着いた。':'列に加わる係はいない。'};
    const label=state.present===3?'到着後は':state.incoming?'到着前は':'';
    return {...state,measured:label||'initial',note:label+'一人あたり平均'+(15/state.present)+'件。'};
  },
  read:({present,incoming,note})=>[['仕事札','15枚'],['いま作業できる係',present+'人'],['到着を待つ係',incoming+'人'],
    ['目安','一人あたり平均5件以内'],['今回の結果',note]],
  checks:{'二人で受け持つ件数を確かめる':s=>s.measured==='initial','呼んだ係がまだ着いていない時に数える':s=>s.measured==='到着前は',
    '三人そろってから一人の分を数える':s=>s.measured==='到着後は'},
};

const shortDip={
  prompt:'三人で作業している間に、待っている札を三度数えます。数えるたびに人数を決め直す場合と、二度続けて同じ人数が必要と分かってから変える場合を比べましょう。',
  controls:{quick:'札を数えるたびに人数を見直す',steady:'二度続けて同じ人数が必要な時だけ変える'},
  start:()=>({mode:null,rows:[],note:''}),
  send(state,mode){
    let target=3,previous=target,changes=0;
    const rows=[15,4,15].map(tickets=>{
      const needed=Math.min(3,Math.ceil(tickets/5));
      if(needed!==target&&(mode==='quick'||needed===previous)){
        target=needed;
        changes++;
      }
      previous=needed;
      return {tickets,target};
    });
    return {mode,rows,note:'配置を'+changes+'回変える計画。係を呼んでから着くまでには時間がかかる。'};
  },
  read:({rows,note})=>[...rows.map(({tickets,target},i)=>[(i+1)+'度目に数えた時',tickets+'件・'+target+'人を予定']),
    ['今回の結果',note]],
  checks:{'数えるたびに見直す場合の計画を調べる':s=>s.mode==='quick','二度の観測を見てから変える計画を調べる':s=>s.mode==='steady'},
};

export const workshopDeliveryAndStaffingExperiments={
  'workshop-find-which-worker-and-address-to-use':playEvents([addressBook,deskMarks,arrivals]),
  'workshop-send-the-count-to-another-workshop':playEvents([firstTally,lostTally,retriedTally]),
  'workshop-prepare-the-benches-before-calling-more-workers':playEvents([setup,staffing,shortDip]),
};
