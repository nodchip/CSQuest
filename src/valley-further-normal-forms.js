import {multiJoin} from './multivalued.js';
import {joinOriginal,joinPlans,joinProjection} from './join-dependency.js';

const table=(caption,columns,rows)=>({caption,columns,rows});
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
function countRows(mask){return Array.from({length:8},(_,i)=>i).filter(i=>(mask&(1<<i))!==0).length;}
const multi=table('一人の薬師の組を二つに分けて結ぶ',['元の約束','元の組','結んだ組','余分な組'],
 [['採る草と届け先は独立',15],['草ごとに届け先が決まる',9]].map(([label,mask])=>[
  label,countRows(mask),countRows(multiJoin(mask)),countRows(multiJoin(mask))-countRows(mask),
 ]));
const joins=table('三人の組のうち元に戻る分け方',['残した二者関係','元の組の数','結んだ組の数','余分な組'],
 Object.entries(joinPlans).map(([id,{name}])=>{
  const mask=joinProjection(joinOriginal,id);
  return [name,countRows(joinOriginal),countRows(mask),countRows(mask)-countRows(joinOriginal)];
 }));
const comparison=table('元の約束と分解の結果',['条件','元の行','三つの二者関係からの結合'],
 [[joinOriginal,'三つの二者関係があれば取引が成立'],[127,'特定の三者の取引だけが成立しない']].map(([mask,label])=>[
  label,countRows(mask),countRows(joinProjection(mask,'all')),
 ]));
export const valleyFurtherNormalFormsTrials={
 independent:single([
  '採る草の一覧と届け先はいつも独立と考え、元の約束を確かめず二表に分ける',
  '一人について草と届け先が独立なら四通りすべてを復元できます。二つの組だけでよい場合は二表の結合で余分な組が現れます',
  '元が二組ならどんな分け方でも結合すると二組のままです',
 ],1,[
  '独立している場合だけ、草と届け先の全組を使えます。',
  '多値従属性は、条件にする列ごとに二種類の値が独立して組み合わさる規則です。対応がずれると余分な行が生まれます。',
  '残した二表では、どの草をどこへ届けるかの対応が消える場合があります。',
 ],multi),
 fourth:single([
  '独立な草と届け先を一緒に持つ表で、薬師だけで一行を決められないなら、薬師と草の表、薬師と届け先の表に分けてその依存を除く',
  '草と届け先が独立なら、薬師の名前を知れば一行が必ず決まるので、何も見直さない',
  '三つの列に値がある表では、一人から各二種類以上を持てる場合も必ず第4正規形です',
 ],0,[
  '第4正規形では、表の中で独立な組を生む非自明な多値従属性があるとき、その左側がスーパーキーであるかを調べます。',
  '一人で草と届け先の組を複数持てるため、薬師だけはキーになりません。',
  '各欄が一つの値でも、独立な組の繰り返しを検査する必要があります。',
 ],multi),
 fifth:single([
  '三つの列なら、二者関係を二組だけ保てば必ず元の全部が分かる',
  '三つの二者関係から一度だけ元の行が出たので、業務の規則も必ず同じだと確かめられた',
  'この取引の規則では三つの二者関係がそろえば組が成立します。この例で二つだけ残すと余分な組が出るので、三つの射影で比べます',
 ],2,[
  '二つだけでは、使わなかった二者の条件を満たさない組も入る場合があります。',
  '一つの現在の台帳だけでは、今後のすべての正しい記録で同じ結果になると確かめられません。',
  '結合従属性は、どの射影の結合で元を取り戻せるかを表す制約です。第5正規形では非自明な結合従属性が候補キーから従うかを調べます。',
 ],joins),
 evidence:single([
  '三列を全部合わせた組の重複がなくても、三つの二者関係の制約を満たすと決まりません。七組からは結合で八組になり、元にない組が増えます',
  'ある表から三つの二者関係を作れれば、結合で余分な組はできません',
  '元の七組の台帳で三列の組の重複がないので、三つの二者関係でいつも元に戻ります',
 ],0,[
  '三列で行を一意にする規則を守っていても、結合すると新しい一組が増えました。規則を確認してから分けます。',
  'すべての二者関係が存在しても、三者を同時に選べると決まらない場合があります。',
  'キーによる一意性と、射影を結合して新しい行が出ないことをそれぞれ確認します。',
 ],comparison),
};
