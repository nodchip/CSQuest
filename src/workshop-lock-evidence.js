import {locksetAnalyze,locksetCases} from './lockset-inspection.js';
const traces={
 caption:'二人が同じ一つの記録に触れた結果を調べる',
 columns:['記録','アオの操作','ビオの操作','共通の鍵','鍵だけで見た警告'],
 rows:Object.entries(locksetCases).map(([id,{name,accesses}])=>{
  const result=locksetAnalyze(id);
  const format=({op,locks})=>`${op==='write'?'書く':'読む'}、${locks.length?'鍵'+locks.join('・'):'鍵なし'}`;
  return [name,...accesses.map(format),result.common.join('・')||'なし',result.warn?'あり':'なし'];
 }),
};
const handoff={
 caption:'合図が、書込みと読取りを順序付けるか',
 columns:['書き手アオ','受け手ビオ','結果'],
 rows:[
  ['記録を書き、準備の合図を送る','合図を受け取ってから同じ記録を読む','合図により書込みが先に完了'],
  ['記録を書く','合図が届く前に同じ記録を読む','その合図で順序付けできない'],
 ],
};
const tool={
 caption:'鍵が必要と宣言した書込みを、Clang で実行前に検査',
 columns:['調査した操作','Clang の警告','判断の根拠'],
 rows:[
  ['鍵を取り、記録を更新し、鍵を返す','なし','更新の時点で指定の鍵を保持'],
  ['鍵を取らず、記録を更新する','あり','書込みに鍵の排他的な保持が必要'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.some(i=>choices[i]===undefined)||new Set(selected).size!==selected.length)return {ok:false,lines:['選び直しましょう。']};
  const expected=[answer].flat();
  const ok=selected.length===expected.length&&expected.every(i=>selected.includes(i));
  return {ok,lines:[ok?feedback[0]:feedback[1]],plot};
 }};
}
export const workshopLockEvidenceTrials={
 traces:step(
  Object.values(locksetCases).map(({name})=>name),
  Object.keys(locksetCases).map((id,i)=>locksetAnalyze(id).warn?i:null).filter(i=>i!==null),
  ['書込みを含み、共通の鍵がない二つの記録を選べました。','どちらかが書き、共通の鍵がない組をすべて選びます。'],
  traces,
 ),
 handoff:step([
  '同じ鍵を使っていない以上、合図の有無で読み書きの順序は変わりません。',
  '先に記録を書き、それから送った合図を受けて読むなら、その読み書きは順序付けられます。',
  'いつか合図が届けば、届く前に読んでも書込みとの順序を保証できます。',
 ],1,['合図に従った読取りが、書込みの後に行われることを確かめられました。','合図を送った時点と、受け手が読んだ時点を比べます。'],handoff),
 tool:step([
  'この宣言で、鍵を取らずに更新する箇所を検査できます。別の合図や全経路の安全性には別の根拠が必要です。',
  '実行前に警告が出れば、どの実行でも二人が同時に書くと証明できます。',
  '共通の鍵がない組は、二人が読むだけでも必ずデータ競合です。',
 ],0,['警告の根拠と、この調査では確かめられない範囲を区別できました。','宣言した鍵と、実行時にどのような順序でアクセスするかは別の検査です。'],tool),
};
