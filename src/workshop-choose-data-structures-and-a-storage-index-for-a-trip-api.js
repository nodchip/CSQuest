function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const tripApiDataStructuresAndPersistentIndex={
 observe:step(["一件には番号のキー、一覧には門と時刻の索引を選び、永続保存からの読み戻しを確認する","便の名前をすべて順番に読み、番号で探すことと同じだとする","一時的な辞書があるので、画面を閉じた後に正式な記録がなくてもよい"],0,["必要な操作に合わせてデータ構造や保存の方法を考えます。索引は探索に使えますが、更新と保存の費用もあります。","一件と一覧で必要となる比較や並べ方は異なります。","消える状態と、後から復元する正式な記録を区別します。"],{caption:"APIで使う二つの読み方",columns:["呼び出し","取り出す内容","向く記録"],rows:[["番号で一件を得る","指定した便のIDと時刻","一意のIDをキーにする表、または番号で参照する辞書"],["門と時刻で一覧","同じ門にある便を時刻順に返す","門を先、時刻を次にする索引を検討"],["やり直した後も読む","保存した正式な予約や便を読み戻す","一時のメモリーと永続保存を区別"]]}),
 review:step(["一回の例で索引を使ったので、どんなデータでもすべての処理が速くなると結論にする","索引があるので保存ファイルを開き直す試験は不要とする","同じ結果を取り出せることを確認し、読む手順が変わったことと実際の速度を区別する"],2,["索引の効果はデータや問い合わせによって異なります。","データ構造と永続保存・復旧の検査を分けます。","問い合わせの計画はどの方法が選ばれたかを示します。データの量、更新の費用、読んだ結果や実際の時間は別に確かめます。"],{caption:"SQLiteの短い記録で比較",columns:["使った条件","処理の道筋","結果"],rows:[["索引を作る前","表を走査し、時刻順のために一時の木を使った","東：便3 14時、便4 16時、便1 18時"],["門と時刻の索引を使う","指定した門から索引を探索","同じ便3、4、1を返した"],["ファイルを閉じて開き直す","保存した正式な記録と索引を使用","同じ便と時刻を返した"]]}),
};
import {drawNoticeLogicTable} from './garden-notice-logic.js';

const results={"sqlite":"3.53.4","scan":["SCAN trips","USE TEMP B-TREE FOR ORDER BY"],"index":["SEARCH trips USING COVERING INDEX trips_gate_hour (gate=?)"],"restored":[[3,14],[4,16],[1,18]]};
export function drawStoredTripQueryEvidence(container,plot){
 drawNoticeLogicTable(container,plot);
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const caption=document.createElement('figcaption');
 caption.textContent='一つの保存ファイルで、SQLiteが選んだ方法を選んで読み比べます。';
 const controls=document.createElement('div');
 controls.className='actions';
 const status=document.createElement('p');
 status.setAttribute('role','status');
 for(const [label,text] of [
  ['索引がないときの計画',results.scan.join(' ／ ')],
  ['索引を作ったあとの計画',results.index.join(' ／ ')],
  ['開き直した結果',results.restored.map(([id,hour])=>'便'+id+' '+hour+'時').join('、')]
 ]){
  const b=document.createElement('button');
  b.type='button';
  b.textContent=label;
  b.addEventListener('click',()=>{status.textContent=text;});
  controls.append(b);
 }
 figure.append(caption,controls,status);
 container.append(figure);
}
