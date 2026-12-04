import { changingConditions, measurement, playEvents } from './workshop-measurements.js';

const visitors={north:'北の窓口',south:'南の窓口'};
function applyBooking(state,action){
 const reservations={...state.reservations}, records=[...state.records];
 switch(action){
  case 'north':
  case 'south': {
   const name=visitors[action];
   if(reservations[action]==='confirmed'){
    return {...state,note:name+'へ最初と同じ受け付けの印を返しました。'};
   }
   if(reservations[action]==='cancelled'){
    return {...state,note:name+'の同じ札は取り消し済みです。'};
   }
   if(state.free===0)return {...state,records:[...records,name+'は満員'],note:name+'には満員と伝えます。'};
   reservations[action]='confirmed';
   return {reservations,records:[...records,name+'に印を渡した'],free:state.free-1,note:name+'へ受け付けの印を渡しました。'};
  }
  case 'cancel':
   if(reservations.north!=='confirmed')return {...state,note:'北の窓口には取り消せる印がありません。'};
   reservations.north='cancelled';
   return {reservations,records:[...records,'北の窓口の印を取り消した'],free:state.free+1,note:'北の窓口の印を取り消し、一席を戻しました。'};
  case 'lost':
   return {...state,note:'返事は確認中です。台帳で確定した札を読むまでは決められません。'};
  case 'clear':
   return {reservations:{},records:[],free:1,note:'次の便を一席空けて用意しました。'};
 }
}
const bookingStart=()=>({reservations:{},records:[],free:1,note:'残り一席です。'});
const bookingRead=state=>[['空いた席',state.free+'席'],
 ['受け付けた印',Object.values(state.reservations).filter(value=>value==='confirmed').length+'件'],
 ['係の帳面',state.records.join(' → ')||'まだ印を押していない']];
const twoWorkers=playEvents([{
 prompt:'舟には一席だけ残っています。北と南から来る札を同じ帳面で受け付けると、どちらから先に届いてもいくつ印が出るか確かめよう。',
 controls:{north:'北の窓口から札を送る',south:'南の窓口から札を送る',clear:'空いた一席で次の便を用意する'},
 start:bookingStart,send:applyBooking,read:bookingRead,
 checks:{
  '北から先に届いた便で確かめる':state=>state.records[0]?.startsWith('北')&&state.records[1]?.startsWith('南')&&state.free===0,
  '南から先に届いた便で確かめる':state=>state.records[0]?.startsWith('南')&&state.records[1]?.startsWith('北')&&state.free===0,
 },
},{
 prompt:'北の窓口から同じ申込札がもう一度届きました。取り消した後に席を頼まれた場合と、返事が届いたか分からない場合も、それぞれ帳面の状態を確かめよう。',
 controls:{north:'北の札を受け付ける',south:'南の札を受け付ける',cancel:'北の札の受け付けを取り消す',lost:'返事が確認できないと知らせる'},
 start:bookingStart,send:applyBooking,read:bookingRead,
 checks:{
  '同じ札に二つ印を出さない':state=>state.note.includes('最初と同じ')&&state.records.length===1,
  '取り消した席を一度戻す':state=>state.reservations.north==='cancelled'&&state.free===1,
  '返事が不明な時は帳面の結果を先に確かめる':state=>state.note.includes('返事は確認中'),
  '戻った席に南の札を受け付ける':state=>state.reservations.north==='cancelled'&&state.reservations.south==='confirmed'&&state.free===0,
 },
}]);

const opening=measurement('倉庫の係が、朝の荷物をこれから受け付けます。どの棚を使うかと、誰が控えを書けるかがそろうまで、窓口がどう返すか試そう。',
 [['permit','朝の窓口に届いた控え',{unset:'使う棚の紙がない',read:'棚と、読んでよい人の印がある',write:'棚と、今日荷を預かる係の印がある'}]],
 ({permit})=>[['窓口ができること',{unset:'どこの台帳を使うか分からず、窓口は開けない',
  read:'昨日の控えを読める。新しい札は受け付けない',
  write:'決まった棚を開き、新しい札を受け付けられる'}[permit]]],
 [{permit:'unset'},{permit:'read'},{permit:'write'}]);

const requirements=measurement('窓口に置ける荷物は4箱です。荷物札を渡した時、倉庫の控えを書ける当番か、場所が足りるかを調べよう。',
 [['role','荷物札を受け取った人',{reader:'前の控えを読む係',clerk:'今日の荷物を預かる係'}],
  ['item','空の棚に入れたい荷物',{small:'3箱の荷物',tooMany:'5箱の荷物'}]],
 ({role,item})=>{
  const accepted=role==='clerk'&&item==='small';
  return [['窓口の返事',role==='reader'?'控えは読める。荷物は受け付けられない':
    accepted?'空きがあり、荷物の札に印を押した':'棚に入りきらず、札を返した'],
   ['新しく埋まった場所',accepted?'3箱分':'0箱分']];
 },[{role:'reader',item:'small'},{role:'clerk',item:'tooMany'},{role:'clerk',item:'small'}]);

const projects={
 new:['新しく道具を作る工房','案内の札の形と、できたことを確かめる条件を先に決める'],
 one:['古い道具を使い続ける一軒の工房','時刻が抜けた去年の控えでも、いつもの案内を読めるか先に試す'],
 shared:['三軒の工房で同じ道具を使っている','どの工房がどの欄を見るか確かめて一軒で試し、元へ戻せるようにする'],
};
const impacts=measurement('出航の時刻を、港の知らせに載せることになりました。同じ変更を、新しく作る工房、今も使う工房、道具を分け合う工房が行います。先に調べる仕事を比べよう。',
 [['place','お願いする工房',Object.fromEntries(Object.entries(projects).map(([key,[label]])=>[key,label]))]],
 ({place})=>[['先に確かめること',projects[place][1]]],Object.keys(projects).map(place=>({place})));

const migration=measurement('倉庫の帳面を開くと、去年の札には出航の時刻が書いていません。新しい窓口で、前からある欄と新しく置く欄を替え、受け取れる答えを確かめよう。',
 [['record','渡された控え',{old:'去年の札。便の名だけがある',new:'今日の札。便の名と、出航の時刻がある'}],
  ['style','案内の作り方',{forced:'どの控えにも時刻があるとして開く',safe:'時刻があれば出し、なければ分からないと伝える'}]],
 ({record,style})=>[
  ['便の名前',record==='old'&&style==='forced'?'欄がないため、案内を開けなかった':'東の舟'],
  ['案内に載った出航の時刻',record==='new'?'11時':style==='safe'?'控えに記録がない':'案内を開けなかった'],
 ],[{record:'old',style:'forced'},{record:'old',style:'safe'},{record:'new',style:'safe'}]);

export const ferryStatePractice = {
 'workshop-coordinate-two-legitimate-reservation-requests-with-an-atomic-update':twoWorkers,
 'workshop-start-a-collection-service-in-a-known-state-with-only-required-privileges':changingConditions([opening,requirements]),
 'workshop-trace-and-implement-a-change-with-existing-exports-and-saved-records':changingConditions([impacts,migration]),
};
