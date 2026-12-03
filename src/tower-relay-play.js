import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const waiting=measurement('書庫に毎刻８通届きます。西と東で一刻に５通ずつ扱えます。三刻分の知らせを、どちらに何通ずつ渡すか変えて試そう。',
 [['split','西と東への割り振り',{allWest:'西８通、東０通',equal:'西４通、東４通',westTwo:'西２通、東６通'}]],
 ({split})=>{
  const west={allWest:8,equal:4,westTwo:2}[split];
  const arrivals=[west,8-west];
  const remainder=[0,0];
  for(let tick=0;tick<3;tick++){
   arrivals.forEach((n,i)=>{remainder[i]=Math.max(0,remainder[i]+n-5);});
  }
  return [['西の待ち',remainder[0]+'通'],['東の待ち',remainder[1]+'通']];
 },[{split:'allWest'},{split:'equal'},{split:'westTwo'}]);
const outage=measurement('西の窓口が閉まりました。東で扱えるのは一刻に５通です。西にも送り続ける場合、残りを全部東へ送る場合、東に渡す数を制限する場合を三刻ずつ試そう。',
 [['plan','渡し方',{both:'西と東へ４通ずつ',east:'全部を東へ送る',limit:'５通まで受け付けて東へ送る'}]],
 ({plan})=>{
  const [west,east,rejected]={both:[4,4,0],east:[0,8,0],limit:[0,5,3]}[plan];
  const ticks=3;
  return [['西で止まった',ticks*west+'通'],['東で渡せた',ticks*Math.min(east,5)+'通'],
   ['東の待ち',ticks*Math.max(0,east-5)+'通'],['受付で止めた',ticks*rejected+'通']];
 },[{plan:'both'},{plan:'east'},{plan:'limit'}]);
const copies=measurement('村に、書庫の地図を写した控えを置きました。地図の控えは今日も使えます。本人が申し込んだ記録は書庫にだけあります。どちらを頼むか替え、知らせの往復を比べよう。',
 [['request','旅人の頼み',{map:'公開地図を受け取る',record:'本人の申込み記録を受け取る'}]],
 ({request})=>{
  const canUseCopy=request==='map';
  return [['渡したもの',canUseCopy?'村にある地図':'書庫から取り寄せた記録'],
   ['書庫への往復',canUseCopy?'０回':'１回']];
 },[{request:'map'},{request:'record'}]);
const returns=new Map([['12','村の西の窓口'],['18','村の東の窓口']]);
const doorway=measurement('二つの窓口が村の門を使います。返事の外には受付番号があります。元の頼みの控えから届け先を見つけ、封が閉じている場合に門でどこまで読めるか試そう。',
 [['number','封の外の受付番号',{12:'12番',18:'18番',99:'99番'}],['envelope','本文の封',{closed:'閉じている',open:'開いている'}]],
 ({number,envelope})=>[['届け先',returns.get(number)??'届け先の控えがない'],
  ['本文',envelope==='closed'?'門では読めない':'本文を確かめられる']],
 [{number:12,envelope:'closed'},{number:18,envelope:'closed'},{number:99,envelope:'closed'},{number:18,envelope:'open'}]);
const checkBell=measurement('中継塔の鐘は一刻に６通を超えると鳴ります。市の日は多く届くので、記録には８通を見込んでいます。普段の日と市の日で、同じ８通が来た場合を比べよう。',
 [['day','日',{ordinary:'普段の日',market:'市の日'}],['count','届いた通数',{four:'４通',eight:'８通'}]],
 ({day,count})=>{
  const received=count==='eight'?8:4,expected=day==='market'?8:4;
  return [['鐘',received>6?'鳴った':'鳴らなかった'],
   ['予定の控え',expected+'通'],['次に確かめること',received===expected?'予定どおり届いた':'予定と違うので別の記録も確認する']];
 },[{day:'ordinary',count:'eight'},{day:'market',count:'eight'}]);
const rules=new Map([['archive','東の書庫']]);
const savedRules=measurement('指図を出す塔との連絡が途切れても、中継塔の札は残っています。書庫あての札はありますが、初めての窓口へ送る札はありません。連絡が切れた状態で二通を試そう。',
 [['request','知らせ',{archive:'書庫あて',newOffice:'新しい窓口あて'}],['signal','指図を出す塔',{cut:'連絡が切れた',fits:'連絡できる'}]],
 ({request,signal})=>{
  const current=new Map(rules);
  if(signal==='fits')current.set('newOffice','新しい窓口');
  return [['札の行き先',current.get(request)??'決まりの札が来るまで待つ'],
   ['新しい指図',signal==='fits'?'新しい窓口の札を受け取れる':'受け取れない']];
 },[{request:'archive',signal:'cut'},{request:'newOffice',signal:'cut'},{request:'newOffice',signal:'fits'}]);
const detour=playEvents([{
 prompt:'西の道が通れなくなりました。東の塔に書庫への送り方を書いた札を渡し、荷を東へ回したあとで試しの知らせを出します。途中の札より先に道を替えると、どうなるかも確かめよう。',
 controls:{east:'入口から東へ送る',rule:'東の塔に書庫の札を渡す',send:'試しの知らせを出す',reset:'西の道が切れたところへ戻る'},
 start:()=>({east:false,rule:false,outcome:'まだ送っていない'}),
 send(state,action){
  if(action==='reset')return {east:false,rule:false,outcome:'まだ送っていない',note:'札を置く前に戻った。'};
  if(action==='east'||action==='rule')return {...state,[action]:true,note:action==='east'?'入口から東へ送る。':'東の塔に書庫の札を渡した。'};
  const outcome=!state.east?'西の道が通れない':!state.rule?'東の塔に書庫への札がない':'書庫へ届いた';
  return {...state,outcome,note:outcome+'。'};
 },
 read:state=>[['入口の道',state.east?'東':'西'],['東の塔の書庫の札',state.rule?'ある':'ない'],['知らせの行方',state.outcome]],
 checks:{'東の塔へ札を渡す前に送った結果':state=>state.outcome==='東の塔に書庫への札がない',
  '東の塔へ札を渡してから届いた結果':state=>state.outcome==='書庫へ届いた'},
}]);
const labeledRoom={100:'一番目の学び舎',200:'二番目の学び舎'};
const tags=measurement('二つの学び舎の知らせは同じ道を通ります。出口で札の番号を見て渡せば、知らせが混ざらずに届くでしょうか。番号を取り違えた札も試そう。',
 [['tag','札の番号',{100:'正しい100番',200:'取り違えた200番'}]],
 ({tag})=>[['出口が渡す先',labeledRoom[tag]],['元の送り先と合うか',tag==='100'?'合う':'別の学び舎へ着く']],
 [{tag:100},{tag:200}]);
const wrapped=measurement('遠くの学び舎に知らせを送ります。外の包みには出口の塔、内側には学び舎の番号と机の名前を書きます。出口で包みを開く場合と、外の宛先だけを見る場合を比べよう。',
 [['outer','出口で見る宛先',{unwrap:'包みを開き、内側の番号と机を見る',keep:'外の宛先だけを見る'}]],
 ({outer})=>{
  const parcel={outer:'東の出口の塔',section:100,desk:'南の机'};
  return [['共用の道の行き先',parcel.outer],
   ['出口から先の届け先',outer==='unwrap'?labeledRoom[parcel.section]+'の'+parcel.desk:'学び舎や机が分からない']];
 },[{outer:'unwrap'},{outer:'keep'}]);
const stable=measurement('道を東へ替えました。書庫への札と、二つの学び舎を分ける札を点検します。届くことだけを見る場合と、違う学び舎へ渡していないかも見る場合を比べよう。',
 [['rule','学び舎の札',{separate:'番号の合う机にだけ渡す',mix:'同じ道を使う机に渡す'}],['check','確かめ方',{arrive:'書庫に届くか',isolate:'書庫に届き、学び舎が混ざらないか'}]],
 ({rule,check})=>{
  const recipients=rule==='separate'?[100]:[100,200];
  return [['書庫への知らせ','届いた'],
   ['100番の知らせ',check==='arrive'?'届け先の内訳は未確認':recipients.map(n=>labeledRoom[n]).join('・')],
   ['二つの学び舎が混ざらないか',check==='arrive'?'未確認':recipients.length===1?'混ざらない':'混ざる']];
 },[{rule:'mix',check:'arrive'},{rule:'mix',check:'isolate'},{rule:'separate',check:'isolate'}]);
const trials=changingConditions([waiting,outage,copies,doorway,checkBell,savedRules,tags,wrapped,stable]);
const index=stage=>stage<6?stage:stage===6?0:stage-1;
const model=stage=>stage===6?detour:trials;
export const towerRelayPlay={
 prompts:[...trials.prompts.slice(0,6),...detour.prompts,...trials.prompts.slice(6)],
 start:stage=>model(stage).start(index(stage)),
 controls:stage=>model(stage).controls(index(stage)),
 apply:(state,action,stage)=>model(stage).apply(state,action,index(stage)),
 view:(state,stage)=>model(stage).view(state,index(stage)),
 complete:(stage,state)=>model(stage).complete(index(stage),state),
 pending:(stage,state)=>model(stage).pending(index(stage),state),
};
