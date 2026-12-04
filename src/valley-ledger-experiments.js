import {changingConditions,measurement,playEvents} from './workshop-measurements.js';
import {coveringResult} from './covering-index.js';
import {denormResult} from './denormalization.js';
import {tuningCosts} from './valley-index-tuning.js';
import {procedureAnswers,procedureOutcome} from './stored-procedure.js';
import {createDocumentWorkload,documentTotal,documentWorkloadStep} from './document-workload.js';
import {jsonPathText} from './json-path-case.js';

const shortList=measurement('値段と種類から薬草を探して、品名だけを配達係に伝えます。何を目次に書くと、品名のために元の頁を開かずに済むでしょう。',
 [['pages','目次に残したもの',{type:'種類、値段、村の名',named:'種類、値段、薬草の名',namesOnly:'薬草の名だけ'}]],({pages})=>{
  const found=coveringResult(pages==='named'?'coverVisible':'baseVisible');
  return [['見つけた薬草の名',found.names.join('、')],['元の帳面を開く頁数',found.heapPages.length],
   ['目次で先に調べられること',pages==='namesOnly'?'名前からしか引けない':'種類と値段から引ける']];
 },[{pages:'type'},{pages:'named'},{pages:'namesOnly'}]);

const checkPages=measurement('目次には品名も書きました。ただ、更新したばかりの頁には「確かめ済み」の印がありません。目次だけでよい頁と、帳面を開く頁を数えよう。',
 [['seal','見つけた品名のある二頁',{all:'両方とも確かめ済み',part:'一頁が書き換えた直後',none:'印がなく、どちらもまだ確かめていない'}]],({seal})=>{
  const {names,heapPages}=coveringResult(seal==='all'?'coverVisible':'coverPartial');
  const pages=seal==='none'?['P1','P2']:heapPages;
  return [['目次にある品名',names.join('、')],['照合するために開く頁',pages.join('、')||'なし'],['開く頁数',pages.length]];
 },[{seal:'all'},{seal:'part'},{seal:'none'}]);

const indexes={none:'目次なし',one:'種類から値段を探す目次だけ',both:'種類からと値段から、二つの目次'};
function workbook(prompt,profile){
 const works={reads:[6,6,2],mixed:[6,1,4],writes:[1,1,8]}[profile];
 return measurement(prompt+'。目次で引くと一頁、元の帳面を通すと四頁を読みます。追加では元の帳面と、持っている目次を一頁ずつ書きます。',
  [['books','用意する目次',indexes]],({books})=>{
   const result=tuningCosts(profile)[{none:0,one:1,both:2}[books]];
   return [['種類と値段を調べる回数',works[0]],['値段だけ調べる回数',works[1]],['新しい札を加える回数',works[2]],
    ['読む頁',result.reads],['書く頁',result.writes],['合計で触れた頁',result.total]];
  },[{books:'none'},{books:'one'},{books:'both'}]);
}
const compact=measurement('注文一覧に村名を写せば、一覧だけで名前が分かります。村名が変わるたび、写した二つの注文も直す必要があります。読む回数と書き換える回数で比べよう。',
 [['mode','村の名を使う方法',{separate:'一覧を開くたび村の台帳から読む',copied:'村の名を注文に写す'}],
  ['rate','今回の記録',{normal:'一覧12回、村の名の変更2回',often:'一覧12回、村の名の変更8回'}]],({mode,rate})=>{
  const {readRows,writes}=denormResult(mode,mode==='copied'?7:1);
  const reads=12*readRows,written=(rate==='normal'?2:8)*writes;
  return [['読む行',reads],['名前変更で書く行',written],['合計で触れた行',reads+written]];
 },[{mode:'separate',rate:'normal'},{mode:'copied',rate:'normal'},{mode:'copied',rate:'often'},{mode:'separate',rate:'often'}]);

const rename=measurement('「森」の村が「新森」に名を改めました。元の帳面を書き直しただけで、注文を受け取る人にも同じ村名が届くか確かめよう。',
 [['write','同じ便で直す場所',{master:'元の台帳だけ',one:'元の台帳と一つの注文',all:'元の台帳と二つの注文をまとめて直す'}]],({write})=>{
  const result=denormResult('copied',{master:1,one:3,all:7}[write]);
  return [['元の台帳の村名',result.master],['最初の注文の村名',result.orders[0]],['次の注文の村名',result.orders[1]],
   ['全てで同じ名前になったか',result.updated?'三か所の名前がそろった':'前の名前が注文に残った']];
 },[{write:'master'},{write:'one'},{write:'all'}]);

const askKeeper=measurement('谷の薬草庫には、台帳の係が使う「薬草を取り置く」の決まりがあります。北の受付から、二束をその決まりで頼む札を渡そう。',
 [['request','台帳の係へ渡す札',{ask:'前からある取り置きに、二束を頼む札',look:'取り置きの札を読むだけ',write:'新しい取り置きの決まりを書き始める札'}]],({request})=>[
  ['台帳の係がしたこと',request==='ask'?procedureAnswers[procedureOutcome('keeper','small')]:request==='look'?'取り置きの依頼が届かず、残り五束':'新しい決まりの書きかけ。取り置きせず、残り五束']
 ],[{request:'ask'},{request:'look'},{request:'write'}]);
const quantities={small:'二束',large:'七束'};
function oneRequest(prompt,role){
 return measurement(prompt,[['amount','頼まれた束数',quantities]],({amount})=>[
  ['最初の在庫','五束'],['受付からの頼み',quantities[amount]],['台帳の返事',procedureAnswers[procedureOutcome(role,amount)]]
 ],[{amount:'small'},{amount:'large'}]);
}
const simultaneous=measurement('北と南の受付から、同じ取り置きの決まりに二束の頼みが一緒に来ました。残りが三束のとき、読んだ順と書く順の違いを確かめよう。',
 [['mode','台帳係の進め方',{separate:'二人が同じ残りを読んでから、別々に納める',finish:'最初の頼みを納めてから、残りで次を確かめる'}]],({mode})=>{
  let left=3,issued=0;
  if(mode==='separate'){issued=(left>=2?2:0)*2;left=3-2;}
  else for(let i=0;i<2;i++)if(left>=2){left-=2;issued+=2;}
  return [['届けることになった束',issued],['帳面の残り',left],['初めの三束で頼みを守れたか',issued+left===3?'受付の控えがそろった':'三束しかないのに四束を約束した']];
 },[{mode:'separate'},{mode:'finish'}]);

function documents(actions){
 let state=createDocumentWorkload();
 for(const action of actions)state=documentWorkloadStep(state,action).state;
 return state;
}
const workTypes=measurement('配達係からはBの束数を直してと頼まれ、集計係からは北の村へ何束届くか聞かれています。何を扱う仕事か、二つを続けて見よう。',
 [['purpose','いま頼まれた仕事',{individual:'Bの束数を4に直す',summary:'北の村の束数を合わせる'}]],({purpose})=>{
  const tally=purpose==='summary';
  const state=documents(tally?[]:['update']);
  return [['Bの札に書いてある数',state.documents.find(d=>d.id==='B').delivery.count],
   ['係に返すもの',tally?'北の村は '+documentTotal(state.documents,'north')+'束':'Bの一枚を書き替えた']];
 },[{purpose:'individual'},{purpose:'summary'}]);
const changes={
 prompt:'Bを四束にする、Eを二束で加える、Cを取り消すという便が届きました。札を操作し、今の全村の束数を途中で一度ずつ控えましょう。',
 controls:{update:'Bの束数を四に直す',insert:'Eの札に二束を加える',remove:'Cの札を取り消す'},
 start:createDocumentWorkload,
 send(event,action){const result=documentWorkloadStep(event,action);return result.ok?{...result.state,note:'台帳の札を更新した。'}:{...event,note:result.message};},
 read:event=>[['全村の今の束数',documentTotal(event.documents)],['以前に作った控えの数',event.summary]],
 checks:{'Bを直した直後を控える':event=>event.history.join(',')==='update',
  'Eも足した後を控える':event=>event.history.join(',')==='update,insert',
  'Cを取り消した後を控える':event=>event.history.join(',')==='update,insert,remove'}
};
const copies=measurement('前の控えを早く読む場合と、今の全村の束数を知りたい場合があります。書き換えが済んだ台帳から控えを作り直してみよう。',
 [['read','全村の数を読む方法',{old:'以前に書いた控えを読む',now:'今日の台帳から数える',refreshed:'今日の数に控えを作り直す'}]],({read})=>{
  const state=documents(['update','insert','remove',...(read==='refreshed'?['refresh']:[])]);
  return [['係が読む束数',read==='now'?documentTotal(state.documents):state.summary],
   ['窓口の新しい記録が入ったか',read==='old'?'以前の分だけ':'今日の札も含む']];
 },[{read:'old'},{read:'now'},{read:'refreshed'}]);
const shelf=measurement('配達札の細かな欄から、束数を一つだけ読む日、束数を直す日、箱にある札を一枚ずつ並べる日があります。使う道具を替えて、元の札の変化も見よう。',
 [['task','使う道具',{read:'一つの数を文字として写す',edit:'Bの束数を書き換える',flat:'箱の札を一枚ずつ行に広げる'}]],({task})=>{
  const state=documents(task==='edit'?['update']:[]);
  return [['返ったもの',task==='read'?jsonPathText('count')+'（文字）':task==='edit'?'Bの帳面を四束に変更した':['Aの札','Bの札'].join('、')],
   ['台帳に残ったBの束数',state.documents.find(d=>d.id==='B').delivery.count]];
 },[{task:'read'},{task:'edit'},{task:'flat'}]);
const costs=measurement('集計をよく読む日と受付で札を多く直す日があります。今ある台帳から読むか、札を書き換えるたびに控えも整えるか、触れる札の数を数えよう。',
 [['day','仕事の内訳',{report:'集計八回、札の変更二回',desk:'集計二回、札の変更八回'}],
  ['plan','使う控え',{none:'集計のたびに五枚を数える',cached:'控えを読み、変更のたびに控え二枚も直す'}]],({day,plan})=>{
  const count=day==='report'?8:2,changes=10-count;
  const reads=count*(plan==='none'?5:1),writes=changes*(plan==='none'?1:3);
  return [['読む札',reads],['書く札',writes],['手に取った札の合計',reads+writes]];
 },[{day:'report',plan:'none'},{day:'report',plan:'cached'},{day:'desk',plan:'cached'},{day:'desk',plan:'none'}]);

const ledgerScenes=[changingConditions([workTypes]),playEvents([changes]),changingConditions([copies]),changingConditions([shelf]),changingConditions([costs])];
const ledger={
 prompts:ledgerScenes.flatMap(scene=>scene.prompts),
 controls:stage=>ledgerScenes[stage].controls(0),start:stage=>ledgerScenes[stage].start(0),
 apply:(state,action,stage)=>ledgerScenes[stage].apply(state,action,0),complete:(stage,state)=>ledgerScenes[stage].complete(0,state),
 pending:(stage,state)=>ledgerScenes[stage].pending(0,state),view:(state,stage)=>ledgerScenes[stage].view(state,0)
};
export const valleyLedgerExperiments={
 'valley-index-tuning':changingConditions([shortList,checkPages,
  workbook('市の日は二つの調べ物が続き、札を足す人は少なめです','reads'),
  workbook('薬草の注文では種類と値段の両方で探す人が多く、追加もあります','mixed'),
  workbook('入荷の日は札をたくさん足し、帳面を調べる人は少ないです','writes'),compact,rename]),
 'valley-procedure-calls':changingConditions([askKeeper,
  oneRequest('取り置きを頼める薬師が二束と七束を別々に頼みます。どちらも五束残っている場合の返事を見よう。','keeper'),
  oneRequest('この窓口で取り置きを頼む許しを持たない旅人から、同じ数の頼み札が届きました。台帳の返事を見よう。','guest'),simultaneous]),
 'valley-ledger-workloads':ledger,
};
