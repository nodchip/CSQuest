import { changingConditions, measurement } from './workshop-measurements.js';
import { direct, partial, supplies, update } from './workshop-stored-steps.js';

const editions=measurement('東の欄を2から4へ直します。元の帳面と新しい帳面を両方残す時、どこを写せば前の数も残るか確かめよう。',
 [['rule','数字を直す前に写す範囲',{inplace:'同じ帳面をそのまま使う',shallow:'帳面の目次だけを写す',path:'目次と、書き換える東の頁を写す'}]],
 ({rule})=>{
  const [oldCount,newCount,east,west]=update(rule);
  return [['古い帳面の東',oldCount],['新しい帳面の東',newCount],
   ['東の頁',east==='共有'?'同じ頁を使う':'別々に残る'],['西の頁',west==='共有'?'同じ頁を使う':'別々に残る']];
 },[{rule:'inplace'},{rule:'shallow'},{rule:'path'}]);
const copies=measurement('記録係は写すものを減らしたいそうです。もとの東へ書いても古い版が読めるか、新しい東だけを写した時はどうか見よう。',
 [['rule','直す場所',{shallow:'元の東の頁を、新旧どちらの目次からも開く',path:'今の目次からは写した東の頁を開く'}]],
 ({rule})=>{
  const [oldCount,newCount]=update(rule);
  return [['古い帳面から読める東',oldCount],['新しい帳面から読める東',newCount],
   ['元の東の2が残ったか',oldCount==='2'?'残った':'書き替わった']];
 },[{rule:'shallow'},{rule:'path'}]);
const additions=measurement('瓶の数が2、3、4、1と並んでいます。最初の三つの合計を一度だけ聞く人と、三つ、二つ、三つの合計を続けて聞く人で必要な手間を比べよう。',
 [['work','頼まれた控え',{once:'最初の三つを一度だけ',repeat:'最初の三つ、二つ、三つを順に'}],
  ['rule','数え方',{direct:'頼まれるたび足す',partial:'先頭からいくつまでの合計を先に控える'}]],
 ({work,rule})=>{
  const requests=work==='once'?[3]:[3,2,3];
  const {totals,additions,stored}=rule==='direct'?direct(supplies,requests):partial(supplies,requests);
  return [['頼まれた合計',totals.join('、')],['足した回数',additions+'回'],['残した途中の合計',stored?.join('、')??'なし']];
 },[{work:'once',rule:'direct'},{work:'once',rule:'partial'},{work:'repeat',rule:'partial'},{work:'repeat',rule:'direct'}]);
const outOfDate=measurement('最初の瓶を取り替えたので、帳面の最初の数が2から5に変わりました。先頭三つを数えた古い控えと、いまの瓶を数えた控えを比べよう。',
 [['rule','今の合計に使う控え',{stale:'前の版で数えた合計',new:'最初の数を直して数えた合計'}]],
 ({rule})=>{
  const updated=[5,...supplies.slice(1)];
  const current=direct(updated,[3]).totals[0],given=partial(rule==='stale'?supplies:updated,[3]).totals[0];
  return [['渡した合計',String(given)],['今の合計と合うか',given===current?'合う':'合わない']];
 },[{rule:'stale'},{rule:'new'}]);

export const workshopStoredStepsPlay={
 'workshop-stored-steps':changingConditions([editions,copies,additions,outOfDate]),
};
