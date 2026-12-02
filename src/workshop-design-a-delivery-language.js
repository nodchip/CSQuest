import {deliveryLanguageCreate,deliveryLanguageHerbs,deliveryLanguagePlaces,deliveryLanguageReplay,deliveryLanguageStep} from './delivery-language.js';
const names=labels=>new Map(Object.entries(labels).map(([id,label])=>[label,id]));
const herbs=names(deliveryLanguageHerbs);
const places=names(deliveryLanguagePlaces);
export function parse(source){
 const [operation,herb,place,...rest]=source.trim().split(/\s+/u);
 if(operation!=='届ける'||!herbs.has(herb)||!places.has(place)||rest.length)return null;
 return {herb:herbs.get(herb),place:places.get(place)};
}
export function run(source){
 const command=parse(source);
 if(!command)return ['受け付けない','実行なし'];
 const state=deliveryLanguageCreate();
 state.mode='domain';
 const attempt=state.trials['river:domain'];
 Object.assign(attempt,command);
 deliveryLanguageStep(state,'deliver');
 const mismatch=command.place==='river'?'品が違う':'行き先が違う';
 return ['受け付ける',attempt.seen?'川の村の依頼と一致':'川の村の依頼と'+mismatch];
}
const tasks={
 caption:'配達の仕事で、人が指定することと、道具が行うこと',
 columns:['方法','指定する札','指定の後で行うこと'],
 rows:[
  ['配達用の言葉','届ける 月草 川の村','品を選び、包み、移動し、渡す'],
  ['小さい操作を並べる','取る、包む、移動する、渡す','必要なら包んだ直後の点検も選べる'],
 ],
};
const grammar={
 caption:'書き方は「届ける」、品、村の順',
 columns:['札','文の形の判定'],
 rows:['届ける 月草 川の村','届ける 川の村 月草','届ける 星草','届ける 星草 山の村'].map(text=>[text,parse(text)?'受け付ける':'受け付けない']),
};
const trace={
 caption:'形に合えば、配達の決まりを適用して依頼と照合する',
 columns:['札','文の形','実行後の判定'],
 rows:['届ける 月草 川の村','届ける 星草 川の村','届ける 月草 山の村','届ける 川の村 月草'].map(text=>[text,...run(text)]),
};
const actions={take:'取る',pack:'包む',travel:'移動する',give:'渡す'};
const rule={
 caption:'一つの命令を、同じ順番の四つの動きで実行する',
 columns:['順','操作'],
 rows:deliveryLanguageReplay('domain',['deliver']).map((action,i)=>[String(i+1),actions[action]]),
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopDesignADeliveryLanguageTrials={
 tasks:step([
  'よく使う配達なら、品と行き先を指定する一つの命令を選び、必要なときに点検できる形を考えます。',
  'すべての仕事で、配達の命令だけを使えれば足ります。',
  '品と行き先を省き、どの配達も同じ場所へ向かわせます。',
 ],0,[
  '配達でよく使う情報と、詳しく指定したい仕事を区別できました。',
  '配達以外の仕事や途中の点検で、別の操作が必要な場合があります。',
  '配達には、何をどこへ届けるかという情報が必要です。',
 ],tasks),
 grammar:step([
  '村を先に書いても、品を省いても同じ文です。',
  '品か村が一つあれば、次の単語は自由です。',
  '「届ける」の後に品と村がこの順にそろうと、文の形に合います。',
 ],2,[
  '品と村はそれぞれ違う位置に書く規則です。',
  'この文では品と村の両方が必要です。',
  '決めた文法で、書ける札と書けない札を区別できました。',
 ],grammar),
 rule:step([
  '文法に合えば、途中の処理がどう動いても同じ意味になります。',
  '文を読んだ後で、取る、包む、移動する、渡すの順に実行する意味を与えます。',
  '文の意味は、品と村の並び方だけで決まります。道具の動きはありません。',
 ],1,[
  '形に合うことと、何が実行されるかは別々に定めます。',
  '文を受け付けた後の実行規則を確かめられました。',
  '文法の規則に加え、どんな順に実行するかを定めます。',
 ],rule),
 trace:step([
  '月草と川の村の札は依頼に合います。星草と川の村は同じ文法ですが、頼まれた品とは異なります。',
  '文法に合う指示は、どの依頼も必ず達成します。',
  '品と村が逆でも、決めた規則を無視して実行します。',
 ],0,[
  '言語の形と実行する意味、依頼の結果を分けて評価できました。',
  '書き方が正しくても、頼まれた品や村が違う場合があります。',
  'この言語の文法に合わない場合、実行は始めません。',
 ],trace),
};
