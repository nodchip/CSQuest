import {ariesReplay} from './aries-recovery.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const actions=['analysis','redo','redo','redo','undo','crash','analysis','redo','redo','redo','redo','undo','finish'];
const sample=length=>ariesReplay(actions.slice(0,length));
const pages=state=>[['Aの頁に残った数',state.A.value],['Bの頁に残った数',state.B.value]];
const start=measurement('蔵の帳面が止まりました。残った頁だけを見た場合と、番人が別に取っておいた控えも見た場合で、どの仕事が済んでいたと言えるか比べよう。',
 [['clue','先に見る物',{pages:'棚に残った帳面の頁',copies:'頁と番人の控え'}]],
 ({clue})=>{
  const state=sample(0);
  return [...pages(state),['完了の印',clue==='pages'?'頁に数があっても、どちらが済んだか分からない':
   state.log.some(record=>record.text==='甲 確定')?'甲の仕事だけ完了の印が残る':'完了の印は残っていない']];
 },[{clue:'pages'},{clue:'copies'}]);
const commands={
 review:['まず残った控えを調べる','new','reviewed'],
 replay:['控えにある変更を頁に移す','reviewed','matches'],
 undo:['済んでいない仕事の変更だけを戻す','matches','undoing'],
};
const order=measurement('どの仕事が済んでいたか、控えを読んでから頁を整えます。三つの札の順を入れ替え、どこまで復旧したか比べよう。',
 [['before','最初に',Object.fromEntries(Object.entries(commands).map(([key,[label]])=>[key,label]))],
  ['next','次に',{replay:commands.replay[0],undo:commands.undo[0]}],
  ['last','最後に',{undo:commands.undo[0],replay:commands.replay[0]}]],
 ({before,next,last})=>{
  let phase='new';
  for(const command of [before,next,last]){
   const [,needed,changes]=commands[command];
   if(phase===needed)phase=changes;
  }
  const amount={new:0,reviewed:1,matches:4,undoing:5}[phase];
  return [...pages(sample(amount)),['この手順で進んだ所',{new:'先に残った控えを調べる必要がある',reviewed:'控えは読めた。まだ頁は整っていない',matches:'頁は控えと合う。済まなかった仕事が残る',undoing:'済まなかった仕事を戻し始めた'}[phase]]];
 },[{before:'undo',next:'replay',last:'undo'},{before:'review',next:'undo',last:'replay'},{before:'review',next:'replay',last:'undo'}]);
const redo=measurement('復旧係が控えを一枚ずつ開きます。残った頁にはどこまで変更が入っているかな。甲の控えと乙の控えを順に読み、頁の数を確かめよう。',
 [['length','読み終えた控え',{'1':'まだ控えを開いていない','2':'甲がＡを12にした控え','3':'乙がＢを25にした控え','4':'乙がＢを28にした控え'}]],
 ({length})=>{
  const state=sample(Number(length));
  return [...pages(state),['Bの頁に入った最後の控え',state.B.lsn?state.B.lsn+'番':'まだない']];
 },[1,2,3,4].map(length=>({length})));
const repeat=measurement('戻し始めたところで、蔵の灯がまた消えました。暗くなる前の頁は失われ、戻し始めたという控えが残っています。控えを読み直し、甲と乙の頁がどうなるか追おう。',
 [['length','二度目の復旧',{'6':'灯が消えた直後','10':'前の変更をもう一度写す','11':'先に書き残した取り消しの控えを写す','13':'最後の取り消しを済ませる'}]],
 ({length})=>{
  const state=sample(Number(length));
  return [...pages(state),['二度目の復旧',state.done?'完了':'途中']];
 },[6,10,11,13].map(length=>({length})));

export const valleyRecoveryPlay={
 'valley-recovery-twice':changingConditions([start,order,redo,repeat]),
};
