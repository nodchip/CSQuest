import {subsetNext,subsetRun,subsetStates} from './subset-automaton.js';

const marks=['a','b'];
const colors={a:'赤',b:'青'};
const states={1:'始',3:'始・赤',5:'始・終'};
const table=Object.fromEntries(subsetStates.flatMap(mask=>marks.map(mark=>[mask+':'+mark,subsetNext(mask,mark)])));
const branching={
 caption:'選べる行き先が複数ある有限状態機械',
 columns:['今いる場所','赤を読む','青を読む'],
 rows:[
  ['始','始へ戻る、または赤へ進む','始へ戻る'],
  ['赤','行き先なし','終へ進む'],
  ['終','行き先なし','行き先なし'],
 ],
};
const deterministic={
 caption:'前の候補全体を一つの状態として、次の候補を決める',
 columns:['今の候補の組','赤の後','青の後','ここで読み終えると受理するか'],
 rows:subsetStates.map(mask=>[states[mask],...marks.map(mark=>states[table[mask+':'+mark]]),mask&4?'する':'しない']),
};
const sequences={
 caption:'分かれる道と、候補の組を使う表で、同じ印を読む',
 columns:['印','候補の組の変化','最後が赤・青か','組の表の判定'],
 rows:['','ab','aab','aba','bab','baa'].map(word=>{
  const {path,accept}=subsetRun(table,word);
  return [[...word].map(mark=>colors[mark]).join('・')||'印なし',path.map(mask=>states[mask]).join(' → '),
   word.endsWith('ab')?'はい':'いいえ',accept?'受理':'受理しない'];
 }),
};
const words=[''];
let sameLength=[''];
for(let length=1;length<=6;length++){
 sameLength=sameLength.flatMap(word=>marks.map(mark=>word+mark));
 words.push(...sameLength);
}
const accepted=words.filter(word=>subsetRun(table,word).accept).length;
const matches=words.filter(word=>subsetRun(table,word).accept!==word.endsWith('ab')).length;
const checks={
 caption:'長さ0から6までのすべての印で、条件と判定を比べる',
 columns:['調べること','結果'],
 rows:[['試した列の数',String(words.length)],['受理した列の数',String(accepted)],['「末尾が赤・青」と異なる判定の数',String(matches)]],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopOneStateFromManyTrailsTrials={
 branching:step([
  '始から赤を読むと、一つは始へ戻り、もう一つは赤の状態へ進めます。',
  '始から赤を読むと、どの道も終へ進みます。',
  '始から赤を読む道が二つなら、いつも片方を捨てて記録します。',
 ],0,[
  'いくつか行き先があるとき、受理につながり得る候補をすべて残せました。',
  '終に移れるのは、赤の状態で青を読んだ道だけです。',
  '片方に絞ると、後の印で受理できる道を捨てることがあります。',
 ],branching),
 deterministic:step([
  '候補「始・赤」で青を読んだら、始から出る道だけを残して「始」にします。',
  '候補「始・赤」で青を読んだら、両方の行き先を合わせて「始・終」にします。',
  '候補「始・赤」で青を読んだら、行き先にかかわらず今の候補を保ちます。',
 ],1,[
  '赤から青を読んだ道は終へ進みます。始の行き先と合わせます。',
  '候補の組ごとに、一つの印で次の候補の組が一つ決まりました。',
  'どの印でどの道を進めるか、今いる候補それぞれについて調べます。',
 ],deterministic),
 sequences:step([
  '途中で終を含んだら、その後で赤が来ても必ず受理します。',
  '最後に終を含む組で終わっても、始が一緒に候補なら受理しません。',
  '最後の候補に終を含むときだけ受理します。赤・青・赤は最後が終ではありません。',
 ],2,[
  'すべて読んだ最後の状態を見ます。赤・青・赤では最後の赤で変化します。',
  '最後に終へ届く道が一つでもあれば受理とします。',
  '同じ印を読んだ道を追い、最後に残った候補で判定できました。',
 ],sequences),
 checks:step([
  '長さ0から6までをすべて比べて一致を確かめ、さらに表の各遷移が元の道と一致することを見ます。',
  '代表の赤・青が受理されれば、長さの異なる列は調べなくても同じです。',
  'ある列で候補が一つでも残れば、条件に関係なく受理が正解です。',
 ],0,[
  '短い列の比較に加え、一文字ずつ行き先を合わせる規則も確認できました。',
  '例えば赤・青・赤では、途中と最後で同じ判定になるかを見る必要があります。',
  '候補の組に受理の状態が含まれる必要があります。',
 ],checks),
};
