import {changingConditions,measurement} from './workshop-measurements.js';

const history=measurement('山の工房で案内を直す間、広場との便が止まることがあります。控えの仕組みと便の状態を替え、手元の変更と広場に届く変更を比べよう。',
 [['store','どこに過去の控えがあるか',{desk:'広場の帳面だけ',copies:'手元と広場に同じ控え'}],
  ['link','広場への便',{open:'運んでいる',closed:'止まっている'}]],({store,link})=>{
   const synced=link==='open', saved=store==='copies'||synced;
   return [['手元の新しい案内','道の名前を書き直した'],
    ['新しい版として記録できたか',saved?'新しい版が残った':'便が戻るまで新しい版を記録できない'],
    ['広場の控え',synced?'書き直した案内を受け取った':'前の案内のまま']];
 },[{store:'desk',link:'closed'},{store:'copies',link:'closed'},{store:'copies',link:'open'}]);

const updateRoute=measurement('広場では春の案内をまだ使っています。工房では夏の地図を作り始めました。誤っていた橋の名前を直す時、どの控えから手を付けるか試そう。',
 [['target','先に直す控え',{current:'作りかけの夏の案内',published:'広場が使う春の案内'}],
  ['share','もう片方の控え',{none:'そのまま置く',both:'橋の訂正を試し、もう片方にも写す'}]],({target,share})=>[
   ['春の案内を使う広場',target==='published'||share==='both'?'橋の新しい名前を読めた':'橋の古い名前が残った'],
   ['次に使う夏の案内',target==='current'||share==='both'?'橋の新しい名前が載った':'橋の古い名前が残った'],
   ['春の案内に作りかけの地図を混ぜたか','春の地図はそのまま'],
 ],[{target:'current',share:'none'},{target:'published',share:'none'},{target:'published',share:'both'}]);

const common={id:'元の札',body:{route:'西の道',close:18},parents:[]};
const route={id:'道を直した札',body:{...common.body,route:'東の道'},parents:[common.id]};
const gate={id:'時刻を直した札',body:{...common.body,close:19},parents:[common.id]};
const editsFrom=(revision)=>Object.fromEntries(Object.entries(revision.body).filter(([key,value])=>common.body[key]!==value));
function combineHistory(method){
  const body={...common.body,...editsFrom(route),...editsFrom(gate)};
  return method==='join' ? {body,parents:[gate.id,route.id],kept:true} : {body,parents:[gate.id],kept:false};
}
const writeHistory=measurement('同じ案内を写して、片方が道を、片方が閉門時刻を書き直しました。二つの控えを結ぶ方法と、書き直しを新しい控えに写す方法で、案内と控えのつながりを比べよう。',
 [['method','変更を重ねる手順',{join:'二人の控えを結んで、新しい札を作る',rewrite:'先に時刻を直し、その札から道を書き直す'}]],({method})=>{
   const written=combineHistory(method);
   return [['掲示する内容',written.body.route+'、閉門'+written.body.close+'時'],
    ['新しい札が参照する控え',written.parents.length+'枚。'+written.parents.join('と')],
    ['最初に道を直した控え',written.kept?'掲示した札からたどれる':'同じ変更を、新しい札として書き直した']];
 },[{method:'join'},{method:'rewrite'}]);

const shared=measurement('道を書き直した札を、峠の仲間がすでに写した場合もあります。まだ誰にも渡していない札と、仲間が使っている札で、どちらの重ね方が困るか試そう。',
 [['status','道を直した札',{own:'手元だけにある',shared:'峠の係が写した'}],
  ['method','手を入れる方法',{rewrite:'新しい元から変更を写し直す',join:'二つの控えを結んで新しい札を作る'}]],({status,method})=>{
   const result=combineHistory(method);
   const refersOld=status==='shared'&&!result.kept;
   return [['案内の内容',result.body.route+'、閉門'+result.body.close+'時'],
    ['峠の係が使う控え',refersOld?'以前の札と書き直した札が別になり、照合が必要':
      status==='shared'?'峠の控えが新しい案内につながった':'手元で比べてから渡せる']];
 },[{status:'shared',method:'rewrite'},{status:'own',method:'rewrite'},{status:'shared',method:'join'}]);

const typeCheck=measurement('木札を渡す仕掛けに、預けた数を引く決まりを書きました。書き方を読むだけで見つかることと、数を入れないと見つからないことを確かめよう。',
 [['check','確かめる方法',{rule:'決まりの書き方を読む',practice:'申し込みを動かして調べる'}],
  ['wanted','空き4枚の時に頼む数',{two:'2枚',seven:'7枚'}]],({check,wanted})=>{
   if(check==='rule')return [['見た結果','決まりの書き方は読める'],['札の残り枚数','仕掛けを動かしていない']];
   const requested=wanted==='two'?2:7, left=4-requested;
   return [['札の残り枚数',left+'枚'],['約束と合うか',left>=0?'頼まれた数を渡せた':'足りなければ4枚を残す約束に合わない']];
 },[{check:'rule',wanted:'two'},{check:'practice',wanted:'two'},{check:'practice',wanted:'seven'}]);

const checkAgain=measurement('頼まれた数が空きより多いときは断る決まりを足しました。別の係に渡す前に、どれだけ試したか控えよう。',
 [['plan','検査に含めるもの',{rule:'決まりを読めること',regular:'書き方と、空きより少ない申し込み',
  both:'書き方と、空きより少ない・同じ・多い申し込み'}]],({plan})=>{
   const checked={rule:[],regular:[2],both:[2,4,7]}[plan];
   return [['残った札の数',checked.length?checked.map(count=>count<=4?4-count:4).join('枚・')+'枚':'動かしていない'],
    ['足りない場合の結果',checked.includes(7)?'断り、元の札が4枚残った':'足りない場合はまだ試していない']];
 },[{plan:'rule'},{plan:'regular'},{plan:'both'}]);

export const workshopVersionTrails={
 'workshop-choose-a-branching-strategy-and-compare-centralized-and-distributed-work':changingConditions([history,updateRoute]),
 'workshop-compare-git-merge-and-rebase-with-the-same-final-tree':changingConditions([writeHistory,shared]),
 'workshop-compare-a-static-syntax-check-with-a-failed-runtime-test':changingConditions([typeCheck,checkAgain]),
};
