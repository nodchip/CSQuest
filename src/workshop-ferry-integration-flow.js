import { changingConditions, measurement, playEvents } from './workshop-measurements.js';

const records=[
 {id:'青',attempt:1,state:'未確定',place:'控えを開く場所',note:'控えが届かなかった',name:'ミナ'},
 {id:'青',attempt:2,state:'確認済み',place:'控えを開く場所',note:'届いた控えを照合した',name:'ミナ'},
 {id:'緑',attempt:1,state:'確認済み',place:'窓口',note:'一度で受け付けた',name:'アキ'},
 {id:'白',attempt:1,state:'受け付けず',place:'窓口',note:'人数が空欄だった',name:'セイ'},
];
const log = measurement('港の係が動作を調べる帳面を書きます。返事が届くまでの経緯と、相談した旅人の名前のうち、どちらが手順を調べる紙に必要でしょう。',
 [['card','調べる札',{blue:'途中で返事が来なかった青の札',white:'人数が書かれていない白の札'}],
  ['fields','共有の控えに書くこと',{all:'札の印、回数、場所、返事と旅人の名前',small:'札の印、回数、場所、返事'}]],
 ({card,fields})=>{
  const selected=records.filter(trial=>trial.id===(card==='blue'?'青':'白'));
  return [['係が読める経緯',selected.map(trial=>trial.attempt+'回目 '+trial.place+'：'+trial.note).join('、')],
   ['控えにある名前',fields==='all'?selected[0].name:'書かれていない']];
 },[{card:'blue',fields:'all'},{card:'blue',fields:'small'},{card:'white',fields:'small'}]);
const report = measurement('青い札は二回、緑の札は一度で返事が出ました。行を同じ札の印でまとめ、最初と最後の返事を順に確かめよう。',
 [['card','調べる控え',{blue:'青い札',green:'緑の札',white:'白い札'}]],
 ({card})=>{
  const selected=records.filter(trial=>trial.id===({blue:'青',green:'緑',white:'白'}[card]));
  return [['読めた回数',selected.length+'回'],['返事の順',selected.map(trial=>trial.state).join(' → ')]];
 },[{card:'blue'},{card:'green'},{card:'white'}]);

const letters = {
 ready:['控えがある旅人','青い札の申込'],
 decline:['控えがない旅人','白い札の申込'],
};
function standIn({tool,record}){
 const call=letters[record][1];
 if(tool==='return')return [['窓口の返事',record==='ready'?'成功を知らせる':'控えは見つからなかったと知らせる'],['見たこと','窓口が決めておいた答えを受け取った']];
 if(tool==='check')return [['窓口が渡した用件',call],['渡した回数','1回']];
 const store=new Map();
 if(record==='ready')store.set(call,'係が預けた控え');
 return [['帳面に残った控え',store.get(call)??'控えは見つからなかった'],['入った記録の数',store.size+'件']];
}
const doubles=measurement('伝令がまだ届かないので、代わりをする道具を三つ用意しました。決まった返事を返す、頼んだ回数を残す、簡単な帳面に控えを置く。違いを試そう。',
 [['tool','伝令の代わり',{return:'決まった返事を返す',check:'頼まれたことを一度ずつ書き留める',book:'代わりの小さな帳面に控えを入れる'}],
  ['record','渡す用件',Object.fromEntries(Object.entries(letters).map(([key,[label]])=>[key,label]))]],
 standIn,[{tool:'return',record:'ready'},{tool:'return',record:'decline'},{tool:'check',record:'ready'},{tool:'book',record:'ready'}]);
const orders={
 top:['窓口と返事の案内から始める','見本の伝令で窓口を試す。後から正式の伝令に替える'],
 bottom:['伝令と控えの帳面から始める','試す係が窓口の代わりに伝令へ札を渡す'],
 middle:['窓口と帳面の作業を分担して始める','通す札の形を先にそろえ、中の受け渡しを合わせる'],
};
const joins=measurement('窓口、伝令、帳面を一つにつなぎます。どこからつなぐかを替え、残りの道具ができるまで、どの役を誰が代わりに行うか調べよう。',
 [['order','先に作る場所',Object.fromEntries(Object.entries(orders).map(([key,[label]])=>[key,label]))]],
 ({order})=>[['用意するもの',orders[order][1]]],Object.keys(orders).map(order=>({order})));

const tasks={
 shape:['札の形を決める',[]],
 delay:['返事が遅れたときに行方を追う',['shape']],
 notice:['旅人に案内を返す',['shape']],
 full:['伝令と窓口の一巡を試す',['delay','notice']],
};
const order=playEvents([{
 prompt:'札を渡して返事が戻るまでの仕事を決めます。準備がある仕事から一つずつ札を置き、伝令が遅れた日にも案内を返せるか確認しましょう。',
 controls:Object.fromEntries(Object.entries(tasks).map(([id,[label]])=>[id,label])),
 start:()=>({done:[],note:'仕事の札はまだ置いていない。'}),
 send(state,choice){
  const [label,needs]=tasks[choice];
  const missing=needs.filter(need=>!state.done.includes(need));
  if(missing.length)return {...state,note:'先に「'+missing.map(id=>tasks[id][0]).join('」「')+'」が要ります。'};
  if(state.done.includes(choice))return {...state,note:'この札はすでに置いています。'};
  return {done:[...state.done,choice],note:'「'+label+'」の札を置きました。'};
 },
 read:state=>[['置いた札',state.done.map(id=>tasks[id][0]).join(' → ')||'まだない'],
  ['分かったこと',state.done.includes('full')?'返事が遅れても、案内まで一巡を試せた':
   state.done.includes('delay')?'返事が遅れたときに困ることを先に調べた':'窓口から案内が戻るかは、まだ試していない']],
 checks:{'遅れた日の控えを試す':state=>state.done.includes('delay'),'窓口と伝令と案内を通す':state=>state.done.includes('full')},
},{
 prompt:'次の係に何を見せられるか、札の形だけ決まった日、遅れを試した日、案内までつないだ日の控えを開きましょう。',
 controls:{shape:'札の形だけ決まった日',delay:'返事が遅れた日に試した控え',full:'つないだ伝令が案内を返した日'},
 start:()=>({seen:[],note:'まだ控えを開いていない。'}),
 send(state,choice){
  const outcomes={shape:'札の形は読めた。相手や返事はまだ分からない。',delay:'返事が遅れても、札の行き先を追える。',full:'窓口へ札を渡して、旅人への案内まで戻った。'};
  return {seen:[...state.seen,choice],note:outcomes[choice]};
 },
 read:state=>[['目の前の控え',state.note]],
 checks:{'札の形を確かめる':state=>state.seen.includes('shape'),
  '遅れの試しを確認する':state=>state.seen.includes('delay'),'窓口を一巡した控えを確認する':state=>state.seen.includes('full')},
}]);

const storage=measurement('札の箱は4枚でいっぱいになります。3枚・4枚・5枚を置いた時に、箱が閉まり、台帳に置いた数が残るか試そう。',
 [['count','置く札の数',{three:'3枚',four:'4枚',five:'5枚'}]],
 ({count})=>{
  const wanted={three:3,four:4,five:5}[count];
  return [['受付の返事',wanted<=4?'箱にしまえる':'4枚までなので、先に置き方を変える'],
   ['今回帳面に書いた数',wanted<=4?wanted+'枚':'書き加えない']];
 },[{count:'three'},{count:'four'},{count:'five'}]);
const runningTotal=measurement('帳面の合計欄には99まで書けます。今は95。追加の札を替え、入りきらない時に元の数字が消えないかを調べよう。',
 [['delta','追加の数',{three:'3を足す',four:'4を足す',five:'5を足す'}]],
 ({delta})=>{
  const expected=95+({three:3,four:4,five:5}[delta]);
  return [['足すといくつになるか',expected],['帳面で読める合計',expected<=99?expected:95],
   ['係の返事',expected<=99?'合計を書き直した':'合計欄に入らないので、前の数のままにした']];
 },[{delta:'three'},{delta:'four'},{delta:'five'}]);

export const ferryIntegrationFlow = {
 'workshop-keep-a-structured-log-that-helps-diagnosis-without-exposing-user-data':changingConditions([log,report]),
 'workshop-substitute-workshop-components-and-compare-three-integration-orders':changingConditions([doubles,joins]),
 'workshop-order-dependent-build-work-around-a-useful-milestone-and-risk-check':order,
 'workshop-use-bounded-storage-and-checked-arithmetic-in-a-collection':changingConditions([storage,runningTotal]),
};
