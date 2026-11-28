import {streamRecords,streamCounts} from './stream-windows.js';

const reports=[...streamRecords,{name:'銀',event:2,processing:12}];
const table=(caption,columns,rows)=>({caption,columns,rows});
function trial(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const width=5;
function traceReports(lag){
 let watermark=-Infinity;
 const counts=[0,0,0];
 const rows=reports.map(({name,event,processing})=>{
  const end=(Math.floor(event/width)+1)*width;
  const closed=watermark>=end;
  if(!closed)counts[Math.floor(event/width)]++;
  const previous=watermark;
  watermark=Math.max(watermark,event-lag);
  return [name,`${event}／${processing}`,`${previous===-Infinity?'未到着':previous} → ${watermark}`,closed?'別の控えへ':'集計に含めた'];
 });
 return {rows,counts};
}
const fields=table('配達報告を表に記録する条件',['受信した内容','照合する規則','結果'],[
 ['番号 A，村 西，数量 3','番号は必須で他と違い、数量は0以上の整数','表へ入れる'],
 ['番号なし，村 西，数量 3','番号を必須にする','確認待ちへ回す'],
 ['番号 B，村 東，数量 未定','数量は0以上の整数','確認待ちへ回す'],
 ['番号 A，村 西，数量 3 の再送','同じ報告番号を二度数えない','表の集計は変更しない'],
]);
const timestampTable=table('同じ四件を三つの時間窓で数える',['基準','0以上5未満','5以上10未満','10以上15未満'],[
 ['発生時刻',...streamCounts('event',streamRecords.length)],
 ['処理時刻',...streamCounts('processing',streamRecords.length)],
]);
const lagCases=[2,5];
const traceTrials={
 choices:['時刻の差を2とする。先に窓を閉じ、銀の報告は別の控えに残す','時刻の差を5とする。閉じるまでを長く取り、今回の銀の報告も窓に入れる'],
 answer:[0,1],
 run(selected){
  if(!selected.length||new Set(selected).size!==selected.length||selected.some(index=>lagCases[index]===undefined)){
   return {ok:false,lines:['比べる設定を選びましょう。']};
  }
  const windows=selected.map(index=>[lagCases[index],traceReports(lagCases[index])]);
  return {
   ok:selected.length===2,
   lines:windows.map(([lag,trace])=>'差 '+lag+'：最初の窓は '+trace.counts[0]+' 件。銀の報告は'+trace.rows.at(-1).at(-1)+'。'),
   plot:table('処理の進み具合で閉じた窓を調べる',['差と報告','発生／処理','進み具合','扱い'],
    windows.flatMap(([lag,trace])=>trace.rows.map(([name,...values])=>[`差 ${lag}・${name}`,...values]))),
  };
 },
};
const checkpoint=table('止まる前に赤と青を数え、残りを再開する',['復旧方法','最初の二件','四件の最終計'],[
 ['二件の状態と入力位置を一緒に戻す','二件の数を保存して、緑と金から処理する','4 件'],
 ['二件の状態だけ戻して最初から読む','保存した二件に、赤と青を再び加える','6 件'],
 ['何もない状態で三件目から読む','赤と青の数が残らない','2 件'],
]);
export const valleyStreamLedgerTrials={
 rows:trial([
  '同じ列の表にするなら、番号・数量を確かめ、欠けた札は確認へ、同じ番号の再送は二重に集計しない',
  'どんな文章も値としてそのまま積み上げ、数量に「未定」と書いてあれば0を加える',
  '時刻の欄があれば、数量の型と番号の重複は調べなくても正しい合計が出る',
 ],0,[
  '列の型や必須項目、番号の一意性を守り、報告にない値は確認します。同じ番号の内容が違う場合は、再送と決めつけず照合します。',
  '分からない数量を0と見なすと、合計を誤る場合があります。列ごとの条件で確かめます。',
  '時刻があっても、数量や番号が正しいとは限りません。表に入れる前に条件で確認します。',
 ],fields),
 clocks:trial([
  'どの時計を使っても窓の端が同じなら必ず同じ数になる',
  'いつ起きたかで数える窓と、係がいつ処理したかで数える窓は、届く順がずれたときに違いが出る',
  '受信後に記録を処理する場合、報告にあった発生時刻は自動的に消える',
 ],1,[
  '報告ごとに二つの時刻を比べると、別の窓に入る場合があります。',
  '発生で数えると2・2・0件、処理で数えると1・2・1件です。緑は発生3・処理7で、金は発生9・処理11です。',
  '両方の時刻を記録できます。何を数えるかに合わせて選びます。',
 ],timestampTable),
 late:traceTrials,
 restart:trial([
  '二件分の数を保ったまま、入力は最初に戻す。赤と青は重複して受け取るたび新しいものとして足す',
  '入力を三件目から読み、途中の集計は全部0にする',
  '入力の位置と窓ごとの集計を同じ時点から戻し、報告を再生できる場所から続きを扱う',
 ],2,[
  '再実行で最初の二件をまた加えるため、合計は6件になってしまいます。',
  '最初の二件の分が失われ、合計は2件です。',
  '二件分の状態と、その直後の入力位置の両方を戻せば、残る二件を処理して4件になります。',
 ],checkpoint),
 output:trial([
  '再開時に集計を同じ窓の番号で置き換えるか、処理の確定と一緒に結果を確定できるかを確かめる',
  '入力と処理中の数を戻せば、紙に追記した集計が再実行で重複することも自動で防げる',
  '紙に同じ窓の集計が何度載っても、設計ごとに重複の有無を調べない',
 ],0,[
  '入力の再生と状態の復元に加え、出力の確定方法も必要です。同じ窓の値を置き換えて結果が一つになる条件や、まとめて確定できる条件を確認します。',
  '出力した先に古い記録がある場合があります。再送や再実行しても結果が増えない書き方が必要です。',
  '集計を使う人が同じ窓を二度足さないように、書き方と確定を確認します。',
 ]),
};
