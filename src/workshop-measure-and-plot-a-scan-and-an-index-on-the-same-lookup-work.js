function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const benchmarkScanAndIndexedLookup={
 observe:step(["件数が一致することを確認し、同じ条件・単位で調べる時間を複数回測る","二つの道具で問い合わせの数を変え、早い方を選ぶ","結果が合うか確かめず、小さい時間だけを比べる"],0,["指標と測定範囲を決め、同じ仕事をしたと確認します。索引を作る時間や記憶量も別の比較項目です。","仕事や件数をそろえて解釈します。","結果の正しさが性能の比較に必要です。"],{caption:"何を同じ条件にするか",columns:["記録","測る条件"],rows:[["入力","同じ8192件の札と2048件の問い合わせ"],["期待","両方で1024件を見つける"],["指標","調べる時間。ここでは索引を作る時間は別"]]}),
 review:step(["この中央値を、索引を作る時間や実際のサービスの時間として扱う","共通の尺度の図と数値で８回と中央値を比べ、索引を作る費用と測った環境を分ける","短い方を見せるときだけ尺度を大きくし、同じ長さに見せる"],1,["今回の指標がどの範囲かを明示します。","結果は繰り返しと中央値、測定条件を併記します。軸や単位をそろえ、測っていない部分も記録します。","同じ時間を比較できる尺度を保ちます。"],{caption:"Node.jsの一度の計測（各８回）",columns:["方式","中央値","計測した範囲"],rows:[["一覧を走査","8.248 ms","同じ2048件の確認"],["索引から確認","0.075 ms","同じ2048件の確認。索引は事前に作成"],["見せ方","時間は共通の尺度と単位","全８回と中央値を併記"]]}),
};
import {drawNoticeLogicTable} from './garden-notice-logic.js';

export function drawLookupBenchmark(container,plot){
 if(plot)drawNoticeLogicTable(container,plot);
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const caption=document.createElement('figcaption');
 caption.textContent='棚を端から見る台と、場所の控えを読む台を8回ずつ測れます。図が右に長いほど時間がかかりました。表にも同じ時間が出ます。';
 const action=document.createElement('button');
 action.type='button';
 action.textContent='同じ伝票で二つの台を測る';
 const status=document.createElement('p');
 status.setAttribute('role','status');
 const results=document.createElement('div');
 const canvas=document.createElement('canvas');
 canvas.width=190;
 canvas.height=152;
 canvas.className='garden-projection-example';
 canvas.setAttribute('aria-hidden','true');
 canvas.hidden=true;
 const context=canvas.getContext('2d');
 const meanOfMiddle=values=>{
  const ordered=values.toSorted((a,b)=>a-b);
  return (ordered[3]+ordered[4])/2;
 };
 function plotRuns(values){
  if(!context)return;
  const max=Math.max(0.01,...values.flat());
  context.fillStyle='#f6edd3';
  context.fillRect(0,0,190,152);
  context.font='10px sans-serif';
  values.forEach(([scan,indexed],i)=>{
   const y=8+i*17;
   context.fillStyle='#3c4636';
   context.fillText(String(i+1),4,y+9);
   context.fillStyle='#31594b';
   context.fillRect(18,y,166*scan/max,5);
   context.fillStyle='#77463d';
   context.fillRect(18,y+7,166*indexed/max,5);
  });
  canvas.hidden=false;
 }
 let running=false;
 action.addEventListener('click',async()=>{
  if(running)return;
  running=true;
  action.setAttribute('aria-disabled','true');
 status.textContent='札を探す時間を測っています。';
  results.replaceChildren();
  canvas.hidden=true;
  try{
   const records=Array.from({length:8192},(_,i)=>i*2);
   const requests=Array.from({length:2048},(_,i)=>(i*37)%16384);
   const index=new Set(records);
   const work=[()=>requests.reduce((total,x)=>total+Number(records.includes(x)),0),
               ()=>requests.reduce((total,x)=>total+Number(index.has(x)),0)];
   for(const search of work)for(let i=0;i<3;i++)search();
   const values=[];
   const time=async search=>{
    await new Promise(resolve=>setTimeout(resolve,0));
    const before=performance.now();
    const found=search();
    const elapsed=performance.now()-before;
    if(found!==1024)throw new Error('検索結果が一致しません。');
    return elapsed;
   };
   for(let n=0;n<8;n++){
    const order=n%2===0?[0,1]:[1,0];
    const row=[];
    for(const method of order)row[method]=await time(work[method]);
    values.push(row);
   }
   plotRuns(values);
   const rows=values.map(([scan,indexed],i)=>[String(i+1),scan.toFixed(3),indexed.toFixed(3)]);
   rows.push(['中央値',...work.map((_,i)=>meanOfMiddle(values.map(row=>row[i])).toFixed(3))]);
   drawNoticeLogicTable(results,{caption:'札を探す時間。図は各回の上が棚、下が場所の控え。',columns:['回','棚（ミリ秒）','場所の控え（ミリ秒）'],rows});
   status.textContent='8回ずつ測り、どちらも各回1,024枚を見つけました。場所の控えを作る時間は別です。';
  }catch{
   status.textContent='時間を測れませんでした。表で、札を読んだ回数は確認できます。';
  }finally{
   running=false;
   action.removeAttribute('aria-disabled');
  }
 });
 figure.append(caption,action,status);
 if(context)figure.append(canvas);
 figure.append(results);
 container.append(figure);
}
