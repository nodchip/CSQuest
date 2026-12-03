import {changingConditions,measurement,playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const entries=[[11,21,31],[12,22,32],[13,23,33],[14,24,34]];
const lengths={record:'一人の札をまとめて並べる',category:'同じ欄をまとめて並べる'};
const taskOptions={quantity:'四人の三番目の値を読む',visitor:'最初の人の三つの値を読む'};
function tray({method,task}){
 const rows=method==='record';
 const values=new Uint16Array(rows?entries.flat():[0,1,2].flatMap(index=>entries.map(entry=>entry[index])));
 const indices=task==='quantity'?(rows?[2,5,8,11]:[8,9,10,11]):(rows?[0,1,2]:[0,4,8]);
 return {values,indices,groupCount:new Set(indices.map(index=>Math.floor(index/4))).size};
}
function showTray(condition){
 const {values,indices}=tray(condition);
 return workshopCanvasPicture('札の並びと、開いて読んだ区画',ctx=>{
  values.forEach((value,i)=>{
   const x=70+(i%4)*55,y=18+Math.floor(i/4)*50;
   ctx.fillStyle=indices.includes(i)?'#d3e9d6':'#f3e5c7';ctx.fillRect(x,y,52,38);
   ctx.fillStyle='#244b46';ctx.fillText(String(value),x+15,y+25);
  });
  ctx.fillStyle='#244b46';
  [1,2,3].forEach((value,i)=>ctx.fillText('区画'+value,11,45+i*50));
 });
}
const transfer=measurement('四人それぞれの三つの値を、札の盆に入れます。同じ人の札を並べる場合と、同じ欄の札を並べる場合で、どの区画を読むことになるでしょう。',
 [['method','札を並べる方法',lengths],['task','頼まれた読み方',taskOptions]],condition=>{
  const {values,indices,groupCount}=tray(condition);
  return [['読む場所',indices.join('、')],['読んだ数',indices.map(i=>values[i]).join('、')],['読む区画の個数',groupCount]];
 },[{method:'record',task:'quantity'},{method:'category',task:'quantity'},{method:'category',task:'visitor'},{method:'record',task:'visitor'}],showTray);

const frequent=measurement('人ごとに届ける日と、同じ欄の数を全員から集める日があります。よく頼まれる仕事と盆の並べ方を合わせ、何区画読むか数えよう。',
 [['method','盆の並べ方',lengths],['day','一日の仕事',{single:'一人分を4回、全員の三番目を1回',all:'一人分を1回、全員の三番目を4回'}]],({method,day})=>{
  const one=tray({method,task:'visitor'}).groupCount,all=tray({method,task:'quantity'}).groupCount;
  return [['各仕事で読む区画',one+'と'+all],['一日で開く区画の延べ数',day==='single'?4*one+all:one+4*all]];
 },[{method:'record',day:'single'},{method:'category',day:'single'},{method:'category',day:'all'},{method:'record',day:'all'}]);

const doors={square:'広場の倉庫',port:'港の倉庫'};
const storage=measurement('灯りは港の倉庫に一つ、広場の倉庫にはありません。貸し出しの札をどちらに渡し、残りをどのように確かめるか試そう。',
 [['model','倉庫が持つ控え',{separate:'倉庫それぞれの残りを記す',shared:'二つの倉庫で、港にある一つを共通の残りとする'}],
  ['door','借りに行く場所',doors]],({model,door})=>{
  const available=model==='shared'||door==='port';
  return [['係の返事',available?'貸し出した':'残りがないので断った'],
   ['港の倉庫に残った数',available?0:1],['広場の倉庫が貸したと記録するか',available&&door==='square'?'そこにない灯りを貸したと記録':'その記録はない']];
 },[{model:'separate',door:'square'},{model:'separate',door:'port'},{model:'shared',door:'square'}]);
const guard=measurement('港に灯りが一つあります。一度貸したあとに同じ人がもう一つ頼むこともあります。係に確認を頼む場合と、台帳の数を直接減らす場合を比べよう。',
 [['where','依頼を届ける場所',doors],['how','係の扱い',{direct:'何個あるか見ずに一つ減らす',check:'倉庫の係が残りを確かめ、一つ以上なら貸す'}],
  ['round','依頼を出す回数',{single:'一回',twice:'同じ倉庫へ二回'}]],({where,how,round})=>{
  const remaining={port:1,square:0};
  let handed=0;
  for(let i=0;i<(round==='single'?1:2);i++)if(how==='direct'||remaining[where]>0){remaining[where]--;handed++;}
  return [['貸し出したと書いた数',handed],['港の残り',remaining.port],['広場の残り',remaining.square]];
 },[{where:'square',how:'direct',round:'single'},{where:'square',how:'check',round:'single'},
    {where:'port',how:'check',round:'twice'},{where:'port',how:'direct',round:'twice'}]);

const addresses={both:'掲示の係と帳面の係',report:'帳面の係だけ',notice:'掲示の係だけ'};
function publish({where,to}){
 const deliveries=[],board=new EventTarget();
 if(to!=='report')board.addEventListener('close',event=>deliveries.push(['掲示',event.detail]));
 if(to!=='notice')board.addEventListener('close',event=>deliveries.push(['帳面',event.detail]));
 board.dispatchEvent(new CustomEvent('close',{detail:where==='west'?'西門':'南門'}));
 return {posted:deliveries.find(([who])=>who==='掲示')?.[1]??'届いていない',recorded:deliveries.find(([who])=>who==='帳面')?.[1]??'届いていない'};
}
const people=measurement('西門を閉めたという札を出します。旅人への掲示と、門番の帳面で誰が札を受け取るか替え、南門の札も送り、受け取った門の名を読もう。',
 [['where','閉めた門',{west:'西門',south:'南門'}],['to','札を受け取る係',addresses]],row=>{
  const {posted,recorded}=publish(row);
  return [['掲示の係が受け取った門',posted],['帳面の係が受け取った門',recorded]];
 },[{where:'west',to:'both'},{where:'south',to:'both'},{where:'south',to:'report'},{where:'south',to:'notice'}]);
const absent=measurement('西門を閉めた時に、掲示の係はいませんでした。続いて南門の札を出す時には係が戻りました。戻る前に出した札が届くか、控えを置く場合と置かない場合で比べよう。',
 [['leave','受け取れなかった札の扱い',{none:'その場にいる係にその時だけ渡す',copy:'未着の控えを置き、戻った係が読む'}]],({leave})=>{
  const first=publish({where:'west',to:'report'}),next=publish({where:'south',to:'both'});
  const posted=leave==='copy'?[first.recorded,next.posted]:[next.posted];
  return [['帳面に届いた札',first.recorded+'、'+next.recorded],['掲示に届いた札',posted.join('、')],
   ['戻った係に西門の知らせも届いたか',posted.includes('西門')?'控えから届いた':'南門の知らせだけ届いた']];
 },[{leave:'none'},{leave:'copy'}]);

export const workshopPartsExperiments={
 'workshop-compare-contiguous-row-and-column-layouts-for-real-typed-arrays':changingConditions([transfer,frequent]),
 'workshop-model-two-lantern-stores-with-independent-state-and-checked-operations':changingConditions([storage,guard]),
 'workshop-send-gate-closure-events-to-independent-subscribers':changingConditions([people,absent]),
};
