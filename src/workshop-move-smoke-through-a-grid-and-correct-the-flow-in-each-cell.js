function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const smokePressureLoop={
 inspect:step(["煙を入れて進め、投影後に出入りのずれが小さくなることを確かめる","投影で煙の色を直接変えるので、出入りのずれの数値は変わらない","マスに濃さしか保存せず、風の向きは使わない"],0,["流れの出入りの差を調べ、圧力差で速度を直します。煙の濃さはその速度で運ばれます。","投影するのは速度の場です。濃さは次の移流で更新します。","煙の移動を見せるには、速度の場と濃さを別々に持ちます。"],{caption:"舞台の霧を格子でモデルにする",columns:["処理","どこに値があるか","操作して見るもの"],rows:[["濃さ","マスの中央","煙を左・右から入れ、どこが濃くなるか"],["横と縦の速度","マスを取り囲む面","流れの出入りが合わないときのずれ"],["圧力の投影","隣り合うマスの圧力差で面の速度を直す","投影前と後のずれを比較"]]}),
 project:step(["中央を1+1＝2に直す。出入りのずれが増える","中央は1に保つ。代わりに両側の壁を開く","中央を1−1＝0に直す。両方のマスで正味の出入りが0"],2,["圧力差は速度から引いて、出入りの差を減らします。","外へ出ない箱という境界条件を守ります。","外壁から流れ出ない条件を保ち、中央の面だけを直します。この二マスの例では、両方の正味の出入りが0になります。"],{caption:"二つのマスの箱。外壁の流れは0、中央だけ右へ1流れる",columns:["場所","投影前の流れの出入り","圧力差"],rows:[["左のマス","流出+1","中央面で右の圧力−左の圧力が+1"],["右のマス","流入−1","外へ出る面は0のまま"],["中央の面","速度+1","右の圧力−左の圧力を引く"]]}),
 order:step(["毎回圧力で濃さを0にする。煙と風を加える場所は関係ない","煙と風を加え、速度を移流して投影し、その速度で濃さを移流する","最後に速度を直すが、濃さは何もしなくても同じ方向へ進む"],1,["圧力で直すものは流れで、霧の濃さを消しません。","濃さと速度は別のデータです。直した速度で濃さを前の場所から補間し、煙を動かします。源と風を変えて動きの違いを確かめます。","更新した速度を使い、濃さの値も更新します。"],{caption:"一回の更新で使う操作",columns:["操作","変わるもの","確認すること"],rows:[["煙や風を加える","濃さや速さ","煙の出る位置と風向き"],["移流と圧力投影","速度を運び、出入りのずれを減らす","投影後の残りのずれ"],["煙の移流","直した速度で濃さを運ぶ","時間を進めたときの濃さの位置"]]}),
};
const size=8;
const dt=0.6;
const cell=(x,y)=>x+y*size;
const horizontal=(x,y)=>x+y*(size+1);

export function initialSmokeState() {
  return {
    density:new Float64Array(size*size),
    u:new Float64Array((size+1)*size),
    v:new Float64Array(size*(size+1)),
    iteration:0,
    initialDivergence:0,
    projectedDivergence:0,
  };
}

function sample(field,width,height,x,y) {
  const sx=Math.max(0,Math.min(width-1,x));
  const sy=Math.max(0,Math.min(height-1,y));
  const x0=Math.floor(sx), y0=Math.floor(sy);
  const x1=Math.min(width-1,x0+1), y1=Math.min(height-1,y0+1);
  const fx=sx-x0, fy=sy-y0;
  const top=(1-fx)*field[x0+y0*width]+fx*field[x1+y0*width];
  const bottom=(1-fx)*field[x0+y1*width]+fx*field[x1+y1*width];
  return (1-fy)*top+fy*bottom;
}

function backtrace(u,v,x,y) {
  return [
    x-dt*sample(u,size+1,size,x+0.5,y),
    y-dt*sample(v,size,size+1,x,y+0.5),
  ];
}

function velocityDivergence(u,v) {
  const field=new Float64Array(size*size);
  for(let y=0;y<size;y++) for(let x=0;x<size;x++) {
    field[cell(x,y)]=u[horizontal(x+1,y)]-u[horizontal(x,y)]+v[cell(x,y+1)]-v[cell(x,y)];
  }
  return field;
}

function rms(field) {
  return Math.sqrt(field.reduce((sum,value)=>sum+value*value,0)/field.length);
}

function project(u,v) {
  const divergence=velocityDivergence(u,v);
  let p=new Float64Array(size*size), next=new Float64Array(size*size);
  for(let step=0;step<96;step++) {
    for(let y=0;y<size;y++) for(let x=0;x<size;x++) {
      const i=cell(x,y);
      let neighbors=0, count=0;
      if(x>0) {neighbors+=p[i-1];count++;}
      if(x<size-1) {neighbors+=p[i+1];count++;}
      if(y>0) {neighbors+=p[i-size];count++;}
      if(y<size-1) {neighbors+=p[i+size];count++;}
      const update=(neighbors-divergence[i])/count;
      next[i]=p[i]+(2/3)*(update-p[i]);
    }
    [p,next]=[next,p];
  }
  for(let y=0;y<size;y++) for(let x=1;x<size;x++) u[horizontal(x,y)]-=p[cell(x,y)]-p[cell(x-1,y)];
  for(let y=1;y<size;y++) for(let x=0;x<size;x++) v[cell(x,y)]-=p[cell(x,y)]-p[cell(x,y-1)];
  return [rms(divergence),rms(velocityDivergence(u,v))];
}

export function advanceSmoke(state,sourceColumn,wind=0) {
  const density=state.density.slice();
  const lastU=state.u.slice(), lastV=state.v.slice();
  if (sourceColumn!==undefined) density[cell(sourceColumn,1)]=1;
  for(let y=1;y<size;y++) for(let x=0;x<size;x++) {
    lastV[cell(x,y)]+=0.26*(density[cell(x,y)]+density[cell(x,y-1)]);
  }
  for(let y=1;y<=3;y++) for(let x=1;x<size;x++) lastU[horizontal(x,y)]+=wind*0.28;
  const u=new Float64Array(lastU.length), v=new Float64Array(lastV.length);
  for(let y=0;y<size;y++) for(let x=1;x<size;x++) {
    const [sx,sy]=backtrace(lastU,lastV,x-0.5,y);
    u[horizontal(x,y)]=sample(lastU,size+1,size,sx+0.5,sy);
  }
  for(let y=1;y<size;y++) for(let x=0;x<size;x++) {
    const [sx,sy]=backtrace(lastU,lastV,x,y-0.5);
    v[cell(x,y)]=sample(lastV,size,size+1,sx,sy+0.5);
  }
  const [initialDivergence,projectedDivergence]=project(u,v);
  const result=new Float64Array(size*size);
  for(let y=0;y<size;y++) for(let x=0;x<size;x++) {
    const [sx,sy]=backtrace(u,v,x,y);
    result[cell(x,y)]=0.985*sample(density,size,size,sx,sy);
  }
  return {u,v,density:result,iteration:state.iteration+1,initialDivergence,projectedDivergence};
}


import {drawNoticeLogicTable} from "./garden-notice-logic.js";

export function drawSmokeGrid(container,plot) {
  drawNoticeLogicTable(container,plot);
  const figure=document.createElement("figure");
  figure.className="garden-output-example";
  const caption=document.createElement("figcaption");
  caption.textContent="煙の濃さを8×8のマスに表示します。1回ずつ進め、風を入れる前後を比べます。";
  const canvas=document.createElement("canvas");
  canvas.width=208;
  canvas.height=208;
  canvas.className="garden-projection-example";
  canvas.setAttribute("aria-hidden","true");
  const context=canvas.getContext("2d");
  const description=document.createElement("p");
  description.setAttribute("role","status");
  const actions=document.createElement("div");
  actions.className="actions";
  const details=document.createElement("details");
  const summary=document.createElement("summary");
  summary.textContent="マスごとの濃さ";
  const rows=document.createElement("ol");
  details.append(summary,rows);
  let state=initialSmokeState();
  const controls=[
    ["左に煙を入れる",()=>advanceSmoke(state,2)],
    ["右に煙を入れる",()=>advanceSmoke(state,5)],
    ["そのまま進める",()=>advanceSmoke(state)],
    ["右へ風を送る",()=>advanceSmoke(state,undefined,1)],
    ["はじめから",initialSmokeState],
  ];
  for(const [name,next] of controls) {
    const button=document.createElement("button");
    button.type="button";
    button.textContent=name;
    button.addEventListener("click",()=>{
      state=next();
      display();
    });
    actions.append(button);
  }

  function display() {
    const {density,iteration,initialDivergence,projectedDivergence}=state;
    const rowElements=[];
    let maxIndex=0, total=0, weightedX=0;
    for(let y=size-1;y>=0;y--) {
      const row=document.createElement("li");
      const values=[];
      for(let x=0;x<size;x++) {
        const index=cell(x,y);
        const value=density[index];
        if(value>density[maxIndex])maxIndex=index;
        total+=value;
        weightedX+=x*value;
        values.push(value.toFixed(2));
        if(context) {
          const shade=Math.round(240-170*Math.sqrt(value));
          context.fillStyle="rgb("+shade+" "+(shade+10)+" "+(shade+14)+")";
          context.fillRect(26*x,26*(size-1-y),25,25);
        }
      }
      row.textContent="下から"+(y+1)+"段目、左から "+values.join("、");
      rowElements.push(row);
    }
    rows.replaceChildren(...rowElements);
    const densityText=total>0 ?
      " 最も濃いマスは左から"+(1+maxIndex%size)+"、下から"+(1+Math.floor(maxIndex/size))+"。横の濃さの重心は"+(1+weightedX/total).toFixed(2)+"列目。" :
      " 煙はありません。";
    description.textContent=iteration+"回進めた状態。"+densityText+" 流れの出入りのずれ（RMS）は投影前"+
      initialDivergence.toFixed(4)+"、後"+projectedDivergence.toFixed(4)+"。";
  }

  figure.append(caption);
  if(context) figure.append(canvas);
  figure.append(actions,description,details);
  container.append(figure);
  display();
}
