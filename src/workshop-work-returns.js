import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const tileLoads={three:[2,5,7],two:[6,1],empty:[]};
const tilePlans={early:'先に数を読む',ready:'残りを確かめてから数を読む',single:'次の枠だけ進む'};
function addTiles(items,plan){
  let cursor=0,count=items.length,total=0;
  const read=[];
  if(count===0&&plan==='early')return [['読もうとした枠','0番'],['結果','札がない棚を読もうとした']];
  while(count>0){
    read.push(cursor);
    if(cursor%4!==0)return [['読もうとした枠',read.join('、')],['結果','棚の途中を読もうとした']];
    total+=items[cursor/4];
    cursor+=plan==='single'?1:4;
    count--;
  }
  return [['読んだ位置',read.join('、')||'読まなかった'],['読んだ札の数',read.length],['合計',total]];
}
const countPlan=measurement('数の札は四枠ずつ取ります。棚を空にしたときには、数を読む前に何を確かめるかが大事です。二枚残した場合には、次を読むまで何枠進むべきか試そう。',
  [['plan','取る順番',tilePlans],['load','棚に置く札',{empty:'空の棚',two:'6と1'}]],({plan,load})=>addTiles(tileLoads[load],plan),
  [{plan:'early',load:'empty'},{plan:'ready',load:'empty'},{plan:'single',load:'two'},{plan:'ready',load:'two'}]);
const counts=measurement('同じ手順で、三枚、二枚、空の棚を試してね。残りの札を数えて、合計を記すまでに何枚読んだか確かめよう。',
  [['load','棚に置く札',{three:'2と5と7',two:'6と1',empty:'空の棚'}]],({load})=>addTiles(tileLoads[load],'ready'),
  ['three','two','empty'].map(load=>({load})));
const letterCards={lantern:[0x41,0xe7,0x81,0xaf,0],empty:[0],center:[0x41,0,0x42],unfinished:[0x41,0x42]};
const letterNames={lantern:'「A灯」の後ろに終わり札',empty:'終わり札だけ',center:'AとBの間に終わり札',unfinished:'AとBだけ'};
function readLetters(bytes,width){
  const visited=[];
  const stream=new DataView(Uint8Array.from(bytes).buffer);
  for(let position=0;position<bytes.length;position+=width){
    visited.push(position);
    if(position+width>bytes.length)return [['読んだ位置',visited.join('、')],['結果','次を読むための枠がそろわない']];
    const number=width===4?stream.getUint32(position,true):stream.getUint8(position);
    if(number===0)return [['読んだ位置',visited.join('、')],['終わり札までの枠',position]];
  }
  return [['読んだ位置',visited.join('、')||'読まなかった'],['結果','渡された範囲には終わり札がない']];
}
const letters=measurement('知らせは小さな印を一枠ずつ読み、零を終わりの印にします。終わり札だけの場合、途中にある場合、渡された範囲にない場合を試してね。',
  [['letter','渡された知らせ',letterNames]],({letter})=>readLetters(letterCards[letter],1),Object.keys(letterCards).map(letter=>({letter})));
const chooseWidth=measurement('数の札は四枠で一枚、知らせは一枠ずつ読んで終わりを探します。読む道具を取り替え、何が一度に読めるか調べてね。',
  [['item','調べる棚',{numbers:'数の札が三枚',words:'「A灯」の知らせ'}],['width','一度に読む枠',{four:'四枠',one:'一枠'}]],({item,width})=>{
    const wide=width==='four';
    if(item==='words')return [['道具の印',wide?'00 05 23 03':'00 05 43 03'],...readLetters(letterCards.lantern,wide?4:1)];
    return wide?[['道具の印','00 05 23 03'],...addTiles(tileLoads.three,'ready')]:
      [['道具の印','00 05 43 03'],['結果','数の札が使う四枠のうち一枠しか取れない']];
  },['numbers','words'].flatMap(item=>['four','one'].map(width=>({item,width}))));

const link=measurement('12番から別の係の28番へ仕事を頼みます。帰りに必要なのは「頼んだ次の棚」の札です。行き先を帰り札にしてしまうと、係はどこへ戻りますか？',
  [['tag','帰り札に書く場所',{next:'頼んだ棚の次',there:'仕事を頼みに行く棚'}]],({tag})=>{
    const at=12,to=28;
    return [['仕事を頼みに行った棚',to+'番'],['帰り札の棚',(tag==='next'?at+4:to)+'番']];
  },[{tag:'next'},{tag:'there'}]);
const nestingStart=()=>({space:256,tag:256,slots:{},value:6,spot:0,borrowed:false,returned:false});
const nesting={
  prompt:'ひとつ目の係は、元の棚を帰り札に書いて仕事を始めます。札を取っておかずに二人目に頼むと、どこへ戻るでしょう。控えの枠を取り、戻ったら札を読み、使った枠を片付けよう。',
  controls:{take:'16枠の置き場を取る',keep:'帰り札を控えに写す',call:'二人目の係に頼む',inside:'二人目が1を足して戻る',restore:'帰り札を控えから戻す',tidy:'使った枠を元に戻す',finish:'最初の依頼人へ戻る',reset:'最初の仕事からやり直す'},
  start:nestingStart,
  send(s,a){
    if(a==='reset')return {...nestingStart(),note:'最初の仕事から始めます。'};
    if(a==='take'&&!s.borrowed&&s.space===256)return {...s,space:240,note:'帰り札を置ける枠を用意しました。'};
    if(a==='keep'&&!s.borrowed&&s.space===240)return {...s,slots:{...s.slots,[s.space+12]:s.tag},note:'帰り札を枠の252番に写しました。'};
    if(a==='call'&&!s.borrowed)return {...s,value:s.value+3,tag:16,spot:28,borrowed:true,note:'二人目に頼み、帰り札を二人目用に書き換えました。'};
    if(a==='inside'&&s.spot===28)return {...s,value:s.value+1,spot:s.tag,note:'二人目が足し算を終え、帰り札の棚へ戻りました。'};
    if(a==='restore'&&s.spot===16){
      const saved=s.slots[s.space+12];
      return saved===undefined?{...s,note:'いまの置き場には帰り札の控えがありません。'}:{...s,tag:saved,note:'控えから最初の依頼人の棚を写し直しました。'};
    }
    if(a==='tidy'&&s.spot===16)return {...s,space:256,note:'使った枠を片付けました。'};
    if(a==='finish'&&s.spot===16)return {...s,spot:s.tag,returned:true,note:'帰り札に書いた棚に行きました。'};
    return {...s,note:'いまの棚で進められる仕事を選びましょう。'};
  },
  read:s=>[['いまいる棚',s.spot+'番'],['控えを置く枠の先頭',s.space+'番'],['帰り札',s.tag+'番'],['仕事で出た数',s.value]],
  checks:{'帰り札を控えなかった仕事がどこへ戻るか':s=>s.returned&&s.spot===16,
    '帰り札を戻し、枠を片付け、最初の依頼へ戻る':s=>s.returned&&s.spot===256&&s.space===256&&s.value===10},
};
const paths=measurement('最初に6を渡すと、一人目が3、二人目が1を足します。二人分の仕事が終わったあと、どこからどの数が返るか照合しよう。',
  [['method','帰り札を扱う人',{save:'一人目が自分の帰り札を取っておく',skip:'一人目が帰り札を残さない'}]],({method})=>{
    const acts=method==='save'?['take','keep','call','inside','restore','tidy','finish']:['call','inside','finish'];
    const model=acts.reduce(nesting.send,nestingStart());
    return [['仕事を頼んだ棚に戻ったか',model.spot===256?'戻った':'途中の16番へ戻った'],['返すために作った数',model.value]];
  },[{method:'skip'},{method:'save'}]);
const agreements=measurement('帰り札のほかに、渡された数と答えを入れる皿があります。二人目と決まりをそろえたとき、皿を勝手に替えたとき、帰り札だけを戻したときで、違いを見よう。',
  [['arrangement','二人目との取り決め',{shared:'同じ皿で受け取り、答えもそこへ返す',other:'答えを別の皿に残す',undo:'最初の数を答えの皿へ戻してしまう'}]],({arrangement})=>{
    const initial=6+3,result=initial+1;
    const cup=arrangement==='shared'?result:arrangement==='other'?initial:6;
    return [['二人目の答え',result],['決めた皿から読んだ数',cup],['取り決めとの照合',cup===result?'答えが返った':'答えを受け取れなかった']];
  },['other','undo','shared'].map(arrangement=>({arrangement})));

const layouts=changingConditions([link,paths,agreements]);
const calling=playEvents([nesting]);
const callType=i=>i===1?calling:layouts;
const callIndex=i=>[0,0,1,2][i];

const noticeMode={poll:'一刻ごとに窓口をのぞく',bell:'鐘で知らせてもらう',batch:'二件そろったら鐘を鳴らす'};
const schedules={quiet:[4],crowd:[2,3,5,6]};
const discover=measurement('荷が届く前にも別の作業ができます。窓口を一刻ごとに見に行く、荷が来るたび鐘を聞く、二件ずつ知らせてもらう方法で、窓口に応じる時刻と回数を比べよう。',
  [['plan','荷が届いたことを知る方法',noticeMode],['load','届く荷',{quiet:'荷が一件',crowd:'荷が四件'}]],({plan,load})=>{
    const times=schedules[load];
    const serviced=plan==='poll'?Array.from({length:times.at(-1)},(_,i)=>i+1):plan==='bell'?times:times.filter((_,i)=>i%2===1||i===times.length-1);
    return [['窓口へ応じる時刻',serviced.join('、')+'刻'],['窓口に手を取られた回数',serviced.length],
      ['最後の荷を確かめた時刻',serviced.at(-1)+'刻']];
  },[{plan:'poll',load:'quiet'},{plan:'bell',load:'quiet'},{plan:'bell',load:'crowd'},{plan:'batch',load:'crowd'}]);
const deskStart=()=>({place:8,number:14,success:false,next:null,reason:null,kept:null,ack:false});
const respond={
  prompt:'8番の棚で、14まで数えたところに鐘が鳴ります。返る場所と数えた値を控え、荷を確認してから元の棚に戻ろう。控えがないと数えた値が変わる場合も試してね。',
  controls:{bell:'鐘の理由を知らせてもらう',keep:'途中まで数えた値を控える',cargo:'荷を確認する',restore:'途中まで数えた値を写す',back:'元の棚に戻る',reset:'鐘が鳴る前に戻す'},
  start:deskStart,
  send(s,a){
    if(a==='reset')return {...deskStart(),note:'鐘が鳴る前に戻りました。'};
    if(a==='bell'&&s.next===null)return {...s,next:s.place,reason:'荷が届いた',place:20,note:'戻る棚と鐘が鳴った理由を控えに記しました。'};
    if(a==='keep'&&s.place===20&&!s.ack)return {...s,kept:s.number,note:'途中の数14を控えました。'};
    if(a==='cargo'&&s.place===20&&!s.ack)return {...s,number:2,ack:true,note:'荷を調べる仕事が、同じ作業皿を使いました。'};
    if(a==='restore'&&s.place===20&&s.ack&&s.kept!==null)return {...s,number:s.kept,note:'途中の数を作業皿に戻しました。'};
    if(a==='back'&&s.place===20&&s.ack)return {...s,place:s.next,success:true,note:'戻り先として記した棚から仕事を再開しました。'};
    return {...s,note:'作業皿と戻る棚の控えを確かめましょう。'};
  },
  read:s=>[['いまいる棚',s.place+'番'],['作業皿の数',s.number],['知らせの理由',s.reason??'まだ鳴っていない'],['控えに置いた数',s.kept??'まだない']],
  checks:{'控えを取らずに戻ったときの数':s=>s.success&&s.number===2,'控えた数を戻してから再開する':s=>s.success&&s.number===14},
};
const whenReady={
  prompt:'鐘が鳴るまでに、こちらでは荷札の二、五、七を足せます。まだ鳴らないとき、鐘を鳴らしたあと、一度受け取ったあとで、知らせを受け取れるか試してね。',
  controls:{check:'知らせが届いたか見る',sum:'手元の三枚を足す',signal:'別の係が鐘を鳴らす'},
  start:()=>({ready:false,tally:null,receipt:null,seen:false}),
  send(s,a){
    if(a==='sum')return {...s,tally:[2,5,7].reduce((sum,value)=>sum+value,0),note:'鐘を待つ間に荷札を足しました。'};
    if(a==='signal')return {...s,ready:true,note:'別の係が完了を知らせました。'};
    return {...s,ready:false,receipt:s.ready?'知らせを受け取った':'知らせは届いていない',
      seen:s.seen||s.ready,note:s.ready?'知らせを受け取りました。':'今は知らせがありません。'};
  },
  read:s=>[['受け取った知らせ',s.receipt??'まだ確かめていない'],['手元の札を足した数',s.tally??'まだ足していない']],
  checks:{'鐘が鳴る前に確かめる':s=>!s.seen&&s.receipt==='知らせは届いていない','別の作業と知らせの受け取り':s=>s.tally===14&&s.receipt==='知らせを受け取った',
    '受け取ったあとにもう一度見る':s=>s.seen&&s.receipt==='知らせは届いていない'},
};
const received=measurement('鐘の音は、荷が来たことを知らせます。荷の札は別の窓に置かれます。鐘だけ聞いたとき、準備が済む前に札を取りに行ったとき、準備を確かめてから札を受け取るときで違いを見よう。',
  [['what','荷の確かめ方',{notice:'鐘だけ聞く',early:'札を取れるか確かめず読みに行く',result:'荷が届いた窓で札を読む'}]],({what})=>{
    const result={notice:'知らせだけ受け取った',early:'札を渡せる状態になっていない',result:'札に赤い印と書いてあった'};
    return [['分かったこと',result[what]]];
  },['notice','early','result'].map(what=>({what})));
const bellEvents=playEvents([respond,whenReady]);
const bellMeasures=changingConditions([discover,received]);
const bellType=i=>i===1||i===2?bellEvents:bellMeasures;
const bellIndex=i=>[0,0,1,1][i];

const storeLabels={text:'指図を書いた棚',fixed:'みんなの作業帳',scratch:'作業の間に使う机',rent:'借りて使う置き場',archive:'作業を終えても残る蔵'};
const livingObjects={rule:'次の仕事を決める指図',sum:'運んだ品物の共通の数',check:'今回だけ使う仮の数',parcel:'預かった長い伝票'};
const placeBounds=measurement('仕立て所の指図、みんなで数える札、作業中だけ使う札、あとでも必要な長い伝票を置きます。置く場所を替えて、何を見つけられるか試そう。',
  [['item','置くもの',livingObjects],['store','置き場所',Object.fromEntries(Object.entries(storeLabels).filter(([id])=>id!=='archive'))]],({item,store})=>{
    const matches={rule:'text',sum:'fixed',check:'scratch',parcel:'rent'};
    const writing=item!=='rule';
    const result=writing&&store==='text'?'指図を読む棚なので書けない':matches[item]===store?'必要な間、そこから使える':'使う期間や役割が合わない';
    return [['試した品物',livingObjects[item]],['仕事で使えるか',result]];
  },[{item:'rule',store:'text'},{item:'sum',store:'text'},{item:'sum',store:'fixed'},{item:'check',store:'scratch'},{item:'parcel',store:'rent'}]);
const artifact=measurement('仕掛けを組んでもらったときの見本を開きます。動きの指図、変えない数、7から始める数、値を決めずに始める数が、どこに置かれるか札を照合しよう。',
  [['entry','仕掛けに残るもの',{order:'仕事を動かす指図',constant:'変えない数の表',initial:'7から始める作業帳',zero:'値を決めずに始める仕事の数'}]],({entry})=>{
    const data={order:['指図の欄','仕掛けが読む印'],constant:['読むだけの欄','20'],initial:['初めの値を書いた欄','7'],zero:['零から始まる欄','0']};
    const [slot,content]=data[entry];
    return [['見つけた欄',slot],['動かし始めたとき',content]];
  },['order','constant','initial','zero'].map(entry=>({entry})));
const lifetime=measurement('長い伝票の数字27を、あとで別の係も読みます。机を片付けたあと、借りた場所を返したあと、作業を始め直したあとで、どこからなら読めるか試そう。',
  [['store','伝票の置き場所',{fixed:storeLabels.fixed,scratch:storeLabels.scratch,rent:storeLabels.rent,archive:storeLabels.archive}],
    ['event','伝票を置いたあとで',{finish:'一人目の仕事が終わる',release:'借りた場所を返す',restart:'作業を始め直す'}]],({store,event})=>{
    const retained={finish:['fixed','rent','archive'],release:['fixed','archive'],restart:['archive']};
    return [['読んだ数字',retained[event].includes(store)?27:'そこからはもう読めない']];
  },[{store:'scratch',event:'finish'},{store:'rent',event:'finish'},{store:'rent',event:'release'},{store:'fixed',event:'restart'},{store:'archive',event:'restart'}]);
const host=measurement('作業帳の7と定数表の20を足し、借りた置き場に答えを控えます。列の場所を移した場合や、新しい置き場を借りられなかった場合で、どこに答えが残るか確かめよう。',
  [['room','仕掛けを動かす工房',{east:'東の工房',west:'西の工房'}],['space','借りる置き場',{yes:'一つ空いている',no:'一つも空いていない'}]],({room,space})=>{
    const first=room==='east'?100:240;
    return [['指図の棚',first+'番'],['作業帳にある数',7],['変えない表の数',20],['借りた置き場に残した数',space==='yes'?7+20:'置き場がないので控えを書けない']];
  },[{room:'east',space:'yes'},{room:'west',space:'yes'},{room:'west',space:'no'}]);

export const workshopWorkReturns={
  'workshop-build-a-loop-for-tiles-and-letters':changingConditions([countPlan,counts,letters,chooseWidth]),
  'workshop-keep-the-way-back-from-two-calls':{
    prompts:[link.prompt,nesting.prompt,paths.prompt,agreements.prompt],
    start:i=>callType(i).start(callIndex(i)),
    controls:i=>callType(i).controls(callIndex(i)),
    apply:(s,a,i)=>callType(i).apply(s,a,callIndex(i)),
    view:(s,i)=>callType(i).view(s,callIndex(i)),
    complete:(i,s)=>callType(i).complete(callIndex(i),s),
    pending:(i,s)=>callType(i).pending(callIndex(i),s),
  },
  'workshop-answer-the-bell-and-resume-the-work':{
    prompts:[discover.prompt,respond.prompt,whenReady.prompt,received.prompt],
    start:i=>bellType(i).start(bellIndex(i)),
    controls:i=>bellType(i).controls(bellIndex(i)),
    apply:(s,a,i)=>bellType(i).apply(s,a,bellIndex(i)),
    view:(s,i)=>bellType(i).view(s,bellIndex(i)),
    complete:(i,s)=>bellType(i).complete(bellIndex(i),s),
    pending:(i,s)=>bellType(i).pending(bellIndex(i),s),
  },
  'workshop-choose-where-each-workpiece-lives':changingConditions([placeBounds,artifact,lifetime,host]),
};
