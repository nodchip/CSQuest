import {arrayRecordCases,arrayRecordExpected} from './array-record-slice.js';
import {nestedDecode,nestedOffsets,nestedValidity} from './nested-offsets.js';
import {decodeDictionary,nestedDictionaries,nestedCodes} from './nested-dictionary.js';

const array={
 caption:'指定した矩形の観測値',
 columns:['切り出す所','残る形','値が分かる欄','分かる値の合計'],
 rows:Object.entries(arrayRecordCases).map(([id,{name}])=>{
  const {values,known,sum}=arrayRecordExpected(id);
  return [name,values.map(row=>row.map(n=>n===null?'欠測':n).join('・')).join(' ／ '),known,sum];
 }),
};
const listText=list=>list===null?'欠測（null）':list.length?list.join('・'):'空（0個）';
const lists={
 caption:'境界と有効性からリストを復元する',
 columns:['札の組','境界','有効性','復元したリスト'],
 rows:[['境界と有効性','correct','correct'],['全部有効とする','correct','all'],['違う境界','shifted','correct']].map(([label,offset,valid])=>[
  label,nestedOffsets[offset].join('・'),nestedValidity[valid].map(v=>Number(v)).join('・'),
  nestedDecode(offset,valid).map(listText).join(' ／ '),
 ]),
};
const dictionaries={
 caption:'辞書と番号の組を変える',
 columns:['札の組','辞書の順','値を置き換える番号','復元したリスト'],
 rows:[['元の辞書','red','first'],['順と番号を交換','blue','reverse'],['辞書だけ反転','blue','first']].map(([label,dict,code])=>[
  label,nestedDictionaries[dict].join('・'),nestedCodes[code].join('・'),decodeDictionary(dict,code).map(listText).join(' ／ '),
 ]),
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const valleyArrayAndListsTrials={
 crop:single([
  '2行2列を保ち、上が4と6、下が欠測と5。分かる値は3欄で、合計は15です',
  '欠測を詰めて、4、6、5の横一列にします',
  '欠測は0なので、4欄すべて値が分かります',
 ],0,[
  '行と列という二つの添字をそろえて残します。欠測は、観測した数の0とは違います。',
  '矩形の切出しでは、切った先でも元の場所に対応する行と列を保てます。',
  '第二日の切出しでは、観測された0もあります。値がない場合とは区別します。',
 ],array),
 shape:single([
  '配列型を使うと、列数や行数に関係なく、いつでも一つの添字で切り出します',
  '行と列の範囲を指定します。大きい配列を区画に分けて持てば、必要な矩形に重なる区画だけを読む設計ができます',
  '配列データベースでも全ての区画を読み終わるまで、座標で切り出せません',
 ],1,[
  '日付、行、列というように配置や添字を考え、欲しい範囲の次元を指定します。',
  '配列型は値と位置の対応を保てます。配列データベースでは、範囲の切出しに合わせて保存を区画に分けることがあります。',
  '区画の位置を調べれば、範囲と交わらない区画を読む必要はありません。',
 ],array),
 nulls:single([
  '境界が同じ長さなら、空も欠測も必ず同じになります',
  '境界だけがあれば、値が無いリストはいつでも欠測に戻せます',
  '境界で各リストの値を切り、有効性の札で、0個のリストと欠測を分けます',
 ],2,[
  '境界が同じでも、二番目は空、三番目は欠測として残せます。',
  '境界は値の区切りです。0個という長さだけでは、値がないことと区別できません。',
  '0・2・2・2・3 と、有効・有効・欠測・有効で、二番目と三番目の違いも戻せます。',
 ],lists),
 codes:single([
  '赤と青の辞書の順を入れ替えたら、各値の番号も入れ替えます。値以外の境界や有効性は残します',
  '番号さえあれば、どんな順の辞書でも同じ値を取り出せます',
  '辞書で置き換えれば必ず容量を半分にでき、境界や有効性も不要です',
 ],0,[
  '辞書と番号列を組で使います。値二バイト・番号一バイトなら、五個の値は10バイト、辞書の二色を含む番号列は9バイトです。',
  'どの番号が何を表すかを辞書で決めます。番号の列はその辞書に対応させます。',
  '辞書本体も保存し、区切りなどの情報も必要です。値の種類や数によって必要な容量が変わります。',
 ],dictionaries),
};
