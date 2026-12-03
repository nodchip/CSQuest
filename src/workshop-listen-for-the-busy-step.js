const purposes={
 caption:'調べたい時間で使う測り方を選ぶ',
 columns:['知りたいこと','使う手がかり'],
 rows:[
  ['使う人が一回待った長さ','画面で処理を始めて終わるまでの経過時間'],
  ['CPUを多く使う関数','実行中の呼出しを一定間隔で記録するプロファイラー'],
  ['プログラムが使う割当ての量','メモリの計測と確保した値の確認'],
 ],
};
const profile={
 caption:'Node.jsでCPUを標本化した例。依頼した間隔は250マイクロ秒',
 columns:['CPU上で観察した場所','標本数','時間の計測の記録'],
 rows:[
  ['板を処理する関数','578','415.89 ms'],
  ['結果を集める関数','21','14.41 ms'],
  ['開始や終了など他の場所','17','対象の区間の外も含む'],
  ['全体','616','CPUの標本は別の指標'],
 ],
};
const interpretation={
 caption:'二つの道具から得た結果を重ねて判断する',
 columns:['見えたもの','次の判断'],
 rows:[
  ['板を処理する関数で多く標本を取った','先にその関数の仕事の内訳を調べる'],
  ['結果を集める関数にも少し時間がある','何もかからなかったとは扱わない'],
  ['ある関数の標本が0','短い処理は標本に現れない場合がある'],
  ['処理の外に通信待ちがある','CPUだけでなく経過時間や待ちの記録を見る'],
 ],
};
function measureHere(){
 const start=performance.now();
 let signature=7;
 for(let i=0;i<300000;i++)signature=Math.imul(signature^i,16777619);
 const boundary=performance.now();
 let total=0;
 for(let i=0;i<100000;i++)total+=i%13;
 const end=performance.now();
 const workName='csquest-workshop-panels-process';
 const summaryName='csquest-workshop-panels-summarize';
 try{
  const work=performance.measure(workName,{start,end:boundary});
  const summary=performance.measure(summaryName,{start:boundary,end});
  return [
   ['板を処理する',work.duration.toFixed(3)+' ms',String(signature)],
   ['結果を集める',summary.duration.toFixed(3)+' ms',String(total)],
  ];
 }finally{
  performance.clearMeasures(workName);
  performance.clearMeasures(summaryName);
 }
}
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const measureChoices=[
 '一つの時計を、板を仕上げる前から数を合わせる後まで回す。',
 '時計を読み取る印を、初めと、仕事の境目と、終わりに置く。',
 '二つの時計を初めに回し、仕事がそれぞれ終わったときに止める。',
];
export const workshopListenForTheBusyStepTrials={
 purposes:step([
  '経過時間だけで、どの関数がCPUを一番使ったか分かります。',
  '最初に実行した関数は、どんな処理でもCPUを一番使います。',
  '端から端の時間は時計で測り、CPUを使う関数は実行中の呼出しを標本化します。',
 ],2,[
  '経過時間は全体の待ちも含みます。どの関数で実行中かを別に確認します。',
  '呼ぶ順ではなく、実際にCPUで動いていた場所を記録します。',
  '利用者の待ちとCPUの仕事に、それぞれの測り方を選べました。',
 ],purposes),
 measure:{choices:measureChoices,
  answer:1,
  run(selected){
   if(selected.length!==1||measureChoices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
   if(selected[0]!==1)return {ok:false,lines:[selected[0]===0
    ?'初めから終わりまでの長さは分かります。どちらに何拍かかったかを見るには、仕事の境目にも印を置こう。'
    :'二つ目の時計には、先に板を仕上げた時間も入ります。数を合わせ始めた時刻も読もう。']};
   return {ok:true,lines:['この端末で二つの区間の時間と計算結果を確かめました。'],
    plot:{caption:'閲覧の道具で今測った二つの区間',columns:['操作','経過時間','計算結果'],rows:measureHere()},
   };
  },
 },
 profile:step([
  '板を処理する関数に標本が多いので、この実行のCPUの使い方を調べる第一候補です。',
  '少ない標本しかない関数は一度も動いていないので、結果を捨てます。',
  '標本を250マイクロ秒ごとに要求したら、標本数を掛けるだけで経過時間が完全に再現できます。',
 ],0,[
  'この実行でCPUを多く使った関数を、標本の記録から見つけました。',
  '少しでも時間を使う処理は、短い実行だと標本にうまく残らない場合があります。',
  '標本の間隔は目標です。待機や採取のタイミングで数が変わります。',
 ],profile),
 interpretation:step([
  'CPUの標本だけで待ち時間も分かるので、他の測定は要りません。',
  'CPUの使用と経過時間を比べ、通信などで待つ場合は待ちの記録も調べます。',
  '一番長く見えた関数を変えたら、結果が同じか確かめる必要はありません。',
 ],1,[
  'CPUで実行されていない待ちを知るには、別の記録が要ります。',
  'CPUを使う場所と、使う人に見える時間を区別して調べられました。',
  '改善の効果は、以前と同じ結果になることも確認して比べます。',
 ],interpretation),
};
