import { changingConditions, measurement } from './workshop-measurements.js';

const records={
 new:['今日の申込の控え','東の便',11],
 old:['出発時刻を書かなかった去年の控え','西の便',undefined],
 sold:['満員だった今日の控え','東の便',11],
};
const review = measurement('窓口が、満員の時にも次の舟を案内するようになりました。出航時刻がある札と、時刻の欄がなかった去年の札で、同じように案内を開けるか確かめよう。',
 [['card','開く控え',{new:records.new[0],old:records.old[0],sold:records.sold[0]}],
  ['version','案内の仕掛け',{always:'すべての札から時刻を読む',optional:'書いてある時だけ時刻を読む'}]],
 ({card,version})=>{
  const [,name,hour]=records[card];
  return [['窓口に出る便',hour===undefined&&version==='always'?'欄がないため読めない':name],
   ['旅人への案内',hour===undefined?(version==='optional'?'記録していない時刻は確認中と伝える':'案内を出せなかった'):
    card==='sold'?'満員。次の便を知らせる':hour+'時の便を知らせる']];
 },[{card:'new',version:'always'},{card:'old',version:'always'},{card:'old',version:'optional'},{card:'sold',version:'optional'}]);

const concerns={
 edit:['修理した係が新しく読む欄を調べる','前の控えに時刻がなければ、確認中の札を出す'],
 verify:['点検する係が新旧の札を試す','時刻あり、時刻なし、満員の三枚で読む'],
 style:['見出しの書き方も見直す','机の名前を読みやすくする相談は、札の動きと分けて控える'],
};
const reviews = measurement('変更した係と、別の目で確かめる係に控えを渡します。前の控えを開けるかと、窓口の見出しの形を合わせるかで、どの試しが要るか考えよう。',
 [['task','係へ渡す控え',Object.fromEntries(Object.entries(concerns).map(([key,[label]])=>[key,label]))]],
 ({task})=>[['次に試すこと',concerns[task][1]]],Object.keys(concerns).map(task=>({task})));

const assembly = {
 correct:['版の印がそろった組み立て', ['版の印を照合', '組み立てを完了', '窓口の試しを完了']],
 writing:['札の書き方で止まった組み立て',['版の印を照合','札の書き方で停止']],
 mismatch:['机はできたが返事が合わなかった組み立て',['版の印を照合','組み立てを完了','窓口の返事が期待と違った']],
};
const report = measurement('工房は同じ版の札から机を作って試します。三つの控えを開いて、次の作業に進めたか、まだ確かめていない場所があるか見よう。',
 [['attempt','工房の控え',Object.fromEntries(Object.entries(assembly).map(([key,[label]])=>[key,label]))]],
 ({attempt})=>{
  const [,steps]=assembly[attempt];
  return [['進んだ仕事',steps.join(' → ')],
   ['未確認のところ',attempt==='writing'?'組み立てた机と窓口の動き':attempt==='mismatch'?'期待した窓口の結果':'用意した範囲はすべて確認した']];
 },Object.keys(assembly).map(attempt=>({attempt})));

const reorder = measurement('別の係も同じ机を組み立てられるよう、元の札と使う道具と試した結果を渡します。机の版と控えの版が一致するか確かめ、渡せる紙を選ぼう。',
 [['note','渡す控え',{loose:'試した結果の数だけを渡す',trace:'元の札・使った道具・机の版、試した順と結果を渡す'}],
  ['version','試した机の印',{same:'今渡したい机と同じ印',different:'前の机の印'}]],
 ({note,version})=>[['照らし合わせたこと',note==='loose'?'結果の数から、どの机かは分からない':
   version==='same'?'試した控えはこの机のものと分かった':'結果は前の机のもの。今の机を試す必要がある']],
 [{note:'loose',version:'same'},{note:'trace',version:'different'},{note:'trace',version:'same'}]);

const workspace = measurement('窓口の変更を仲間へ渡す前と、仲間の変更も入った後で調べます。手元の道具でどこまで確かめ、合わせた机で何を確かめるか比べよう。',
 [['where','調べる場所',{desk:'渡す前の手元の机',shared:'仲間の札を一緒に使う工房'}]],
 ({where})=>[['試した範囲',where==='desk'?'数の条件と、残席を減らす短い試し':'組み立て、帳面との受け渡し、広い台と狭い台'],
  ['渡す控え',where==='desk'?'手元で使った札と結果':'仲間のどの札を合わせ、どの台で試したか']],
 [{where:'desk'},{where:'shared'}]);

const joint = measurement('手元の試しは通りました。工房で一緒に試した机には、違う帳面の札も入っていました。工房での結果が来る前と、合わなかった後を見比べよう。',
 [['result','工房から届いた控え',{wait:'まだ試しの返事がない',fail:'帳面を閉じて開くと前の印が出なかった',fixed:'直した版で手元と工房の試しが通った'}]],
 ({result})=>[['引き継ぐ状況',{wait:'工房での動きは未確認',
  fail:'合わせた版と帳面を確かめ、閉じて開く手順で試し直す',
  fixed:'直した版で短い試しと組み合わせた試しを確認した'}[result]]],
 [{result:'wait'},{result:'fail'},{result:'fixed'}]);

const inspections={
 short:{label:'残席の短い試し',minutes:2},
 join:{label:'案内台と帳面をつなぐ試し',minutes:6},
 full:{label:'幅や操作も替える全体の試し',minutes:20},
};
const schedule={
 only:['短い試しだけ先に行う',['short']],
 main:['短い試しと、変えた帳面の試しを行う',['short','join']],
 everything:['三つすべてを行う',['short','join','full']],
};
const plan = measurement('帳面を直した後で、次の係は早く知らせを受け取りたいそうです。工房でできる三つの試しを組み合わせて、返事に掛かる時間と後で確かめるものを比べよう。',
 [['plan','先に試す束',Object.fromEntries(Object.entries(schedule).map(([key,[label]])=>[key,label]))],
  ['mode','道具の使い方',{serial:'同じ机で順に試す',parallel:'独立した机に分けて同時に試す'}]],
 ({plan,mode})=>{
  const running=schedule[plan][1];
  const times=running.map(item=>inspections[item].minutes);
  const total=mode==='serial'?times.reduce((sum,value)=>sum+value,0):Math.max(...times);
  const waiting=Object.keys(inspections).filter(item=>!running.includes(item)).map(item=>inspections[item].label);
  return [['返事がそろうまで',total+'分'],['まだ試していないもの',waiting.join('、')||'この束では残っていない']];
 },[{plan:'only',mode:'serial'},{plan:'main',mode:'serial'},{plan:'main',mode:'parallel'},{plan:'everything',mode:'parallel'}]);
const deferred = measurement('前に時間をかけて試した時の控えが届きました。次の係へ渡す机と同じ印か、幅の違う案内台でも試したかを読もう。',
 [['evidence','届いた控え',{old:'前の印の机で、全ての試しに合格',new:'今回の印で、短い試しに合格',full:'今回の印で、異なる幅や操作も試した'}]],
 ({evidence})=>[['次の係に知らせること',{old:'今回の机は未確認',new:'今回の短い試しは確認した。幅や操作はまだ試していない',
  full:'今回の印で幅と操作も試した'}[evidence]]],
 [{evidence:'old'},{evidence:'new'},{evidence:'full'}]);

export const seWorkshopChecks={
 'workshop-review-a-route-change-together-using-an-observable-regression':changingConditions([review,reviews]),
 'workshop-automate-checks-for-a-small-project-and-report-which-stage-failed':changingConditions([report,reorder]),
 'workshop-separate-quick-local-precommit-checks-from-shared-postcommit-tests':changingConditions([workspace,joint]),
 'workshop-choose-which-tests-to-run-immediately-without-losing-coverage-evidence':changingConditions([plan,deferred]),
};
