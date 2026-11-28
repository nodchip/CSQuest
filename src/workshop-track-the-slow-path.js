import {conflictAccess,conflictCases} from './cache-conflict.js';
import {createInstructionTrial,tickInstruction} from './instruction-pipeline.js';

function traceReads(reads){
 let cache=[null,null];
 return reads.map(({address})=>{
  const result=conflictAccess(cache,address);
  cache=result.cache;
  return result;
 });
}
const paths={
 caption:'近くの写しを使える時と、取り寄せる時の負担',
 columns:['置き方','四回の読取り','引っかかった回数','周期の合計'],
 rows:Object.values(conflictCases).map(({name,trace})=>{
  const events=traceReads(trace);
  return [name,events.map(event=>event.hit?'命中':'ミス').join('・'),String(events.filter(event=>!event.hit).length),
   String(events.reduce((sum,event)=>sum+event.cycles,0))];
 }),
};
const instructions={
 caption:'次の命令が、前の命令の結果を使う時の待ち',
 columns:['方式','待ちが入った回数','終了までの周期','青の値'],
 rows:[['unsafe','対策なし'],['stall','結果を待つ'],['forward','準備できた値をすぐ渡す']].map(([mode,label])=>{
  let state=createInstructionTrial(mode);
  while(!state.done)state=tickInstruction(state);
  return [label,String(state.stalls),String(state.cycle),String(state.blue)];
 }),
};
const page={
 caption:'値が見つからない場所により、探す層が変わる',
 columns:['起きたこと','どこで見つけるか','すぐ続きができるか'],
 rows:[
  ['手元のキャッシュで見つかる','そのキャッシュ','すぐ使う速い経路'],
  ['キャッシュでは見つからず、主記憶にある','下のキャッシュや主記憶','取寄せてから続ける'],
  ['必要なページが主記憶になく、保存装置にある','OSがページを読み、割当てを更新','この依頼は読み終えてから再開する'],
 ],
};
const events=[
 ['手元の写しに命中',998,10],
 ['写しにミス、主記憶から読む',1,200],
 ['ページフォールト、保存装置から読む',1,1000000],
];
const cost={
 caption:'各読取りがどれか一種類の経路を通った千件の例',
 columns:['経路','回数','一件の費用','合計'],
 rows:[
  ...events.map(([name,count,cycles])=>[name,String(count),String(cycles),String(count*cycles)]),
  ['平均','1000','1010.18',String(events.reduce((sum,[,count,cycles])=>sum+count*cycles,0))],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopTrackTheSlowPathTrials={
 paths:step([
  '別の棚に置けば初回からすべて命中し、四回で4周期です。',
  '同じ棚に交互に入れると毎回ミスして20周期。置き場を分けると最後の二回が命中し12周期です。',
  '同じ四回の読取りなら、どの棚でもかかる周期は同じです。',
 ],1,[
  '最初の棚は空です。初回の取寄せが終わると、同じ棚で見つかります。',
  'どの読取りで遅い経路に入り、置き場を変えると何回減るか確かめました。',
  '近くの棚に残っているかで、一回の費用が変わります。',
 ],paths),
 instructions:step([
  '新しい値を待っても同じ時刻に終わるので、待ちが時間に影響することはありません。',
  '青が1でも、終わるのが早ければ正しい命令だとします。',
  '対策なしでは青が1です。待つと5周期で3、間に合う値を渡せば4周期で3になります。',
 ],2,[
  '正しい値2が使えるまで待つと、この例では一周期増えます。',
  '前に計算した2へ1を足すので、青が3になったかも確認します。',
  '正しさを保ち、待つ場合と値を渡す場合で周期の違いを確かめました。',
 ],instructions),
 page:step([
  'ページが主記憶になければ、この例ではOSが保存装置から読み、対応を作ってから再開します。',
  'キャッシュで見つからない時はすべて、OSが保存装置へ読みに行きます。',
  'ページフォールトでも、いつも近くのキャッシュだけで読み終えられます。',
 ],0,[
  'キャッシュのミスと、OSがページを用意する経路の違いを分けました。',
  '主記憶にあればすぐ受け取れる場合もあります。ページがないこととは別です。',
  '主記憶にないデータを使えるようにしてから、その命令を再開します。',
 ],page),
 cost:step([
  '遅い経路は一件だけなので、何周期でも全体から外して評価します。',
  '回数と一回の費用を掛けると、少ないページフォールトでも時間の大部分を占めます。',
  '命中が多ければ、残る経路を調べなくても一件10周期で終わると報告します。',
 ],1,[
  'まれでも一回の費用がとても大きいことがあります。',
  '頻度と費用を掛けて、速い経路と遅い経路が全体に与える影響を比べられました。',
  '速く終わる割合と、長く待つ人の時間の両方を見ます。',
 ],cost),
};
