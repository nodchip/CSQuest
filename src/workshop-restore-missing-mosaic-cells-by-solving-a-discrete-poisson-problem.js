function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const repairMosaicBoundary={
 solve:step(["周りを固定し、9マスを同じ時刻の近隣値から更新する。32回で中央は約80","欠けていない周りも毎回平均し、全体を変える","一度だけ平均すれば、どのマスも必ず元の値80に戻る"],0,["既知の境界を保ち、欠けたマスだけを更新します。最初の1回では中央の近くも初期値0なので、中央は変わりません。値は繰り返すうちに周りから伝わります。","観測済みのマスは未知の領域の条件として固定します。","一回目で境界の値が中央まで届くとは限りません。"],{caption:"中央9マスが欠けた7×7画像。端の濃淡はそのまま",columns:["部分","最初の値","1回ごとの更新"],rows:[["欠けた9マス","0に初期化","上下左右の4値を平均"],["周りの既知のマス","観測した値","変更しない"],["元の見本の中央","80","結果と比べるためだけに使う"]]}),
 poisson:step(["bがどんな値でも平均するだけで、模様の継ぎ目はいつでも戻る","b=0なら平均で更新。勾配からbを指定した場合は、隣の和からbを引いて4で割る","bは境界の画素を全部消去する数。既知の値も0へ変更する"],1,["欠けた部分だけでは本当の模様を観測できない場合があります。","周囲の平均は、右辺が0のポアソン方程式です。残したい勾配があれば右辺に反映し、外側の値と両立するように内部を求めます。","境界に記録された画素は解くときの条件です。"],{caption:"別の模様では、隣の明るさの差を手がかりにしたい",columns:["計算","与えられるもの","調べること"],rows:[["この見本","欠けた領域の外の値","領域内で周囲の平均に合う"],["勾配を使う例","保存したい隣との差と外側の値","差に沿う値を欠けた中で求める"],["離散方程式","隣の和−4×中央＝b","b=0なら4近傍の平均"]]}),
 verify:step(["既知の境界が変わらないかを調べ、既知の元の絵がある試験では誤差も比べる。実物の未知の模様は推定として伝える","32回で誤差が小さいので、欠けたどんな写真も本来の絵が必ず戻る","違う計算法を比べるときは、どの画素を隠したかをそろえなくてもよい"],0,["見本が分かる例なら同じマスを隠して誤差を測れます。実物は欠けた元の値を知らないので、つながり方や別の証拠を調べます。","滑らかな勾配の見本では正解に近づきましたが、別の模様でも同じとは限りません。","隠す場所や面積が違うと、誤差をそのまま比べにくくなります。"],{caption:"補完後の記録。今回は欠ける前の見本が分かる",columns:["繰り返し数","中央の画素","9マスの誤差（RMSE）"],rows:[["0","0","約80.86"],["8","72.50","約4.86"],["32","約80","約0.0012"]]}),
};
import {drawNoticeLogicTable} from "./garden-notice-logic.js";

const tileSize=7;
const damagedTile=Array.from({length:tileSize**2},(_,i)=>{
  const x=i%tileSize,y=Math.floor(i/tileSize);
  return x>=2&&x<=4&&y>=2&&y<=4;
});
const intactTile=Array.from({length:tileSize**2},(_,i)=>20+12*(i%tileSize)+8*Math.floor(i/tileSize));

export function repairWorkshopTile(iterations,{guide=false,raisedCenter=false}={}) {
  const sample=intactTile.map((value,i)=>raisedCenter&&i===24?value+20:value);
  const laplacian=(values,i)=>values[i-1]+values[i+1]+values[i-tileSize]+values[i+tileSize]-4*values[i];
  const guidance=sample.map((_,i)=>guide&&damagedTile[i]?laplacian(sample,i):0);
  let pixels=sample.map((value,i)=>damagedTile[i]?0:value);
  for(let step=0;step<iterations;step++) {
    pixels=pixels.map((value,i)=>damagedTile[i]?
      (pixels[i-1]+pixels[i+1]+pixels[i-tileSize]+pixels[i+tileSize]-guidance[i])/4:value);
  }
  const squared=pixels.reduce((sum,value,i)=>sum+(damagedTile[i]?(value-sample[i])**2:0),0);
  const boundaryChanges=pixels.filter((value,i)=>!damagedTile[i]&&value!==sample[i]).length;
  const residual=Math.max(...pixels.map((_,i)=>damagedTile[i]?Math.abs(laplacian(pixels,i)-guidance[i]):0));
  return {pixels,error:Math.sqrt(squared/9),boundaryChanges,residual};
}

export function drawMissingTile(container,plot) {
  drawNoticeLogicTable(container,plot);
  const figure=document.createElement("figure");
  figure.className="garden-output-example";
  const caption=document.createElement("figcaption");
  caption.textContent="中央の9マスだけを置き換えます。元の灰色が分かっている見本で、直した値との違いを測ります。";
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=154;
  canvas.className="garden-projection-example";
  canvas.setAttribute("aria-hidden","true");
  const context=canvas.getContext("2d");
  const actions=document.createElement("div");
  actions.className="actions";
  const status=document.createElement("p");
  status.setAttribute("role","status");
  const counts=[0,1,8,32];
  const buttons=[];
  function show(iterations){
    const {pixels,error}=repairWorkshopTile(iterations);
    if(context){
      pixels.forEach((value,i)=>{
        const shade=Math.round(value);
        context.fillStyle="rgb("+shade+" "+shade+" "+shade+")";
        context.fillRect(22*(i%tileSize),22*Math.floor(i/tileSize),22,22);
      });
    }
    status.textContent=iterations+"回。中央の補完値 "+pixels[24].toFixed(2)+"。欠けた9マスの元の値との誤差（RMSE） "+error.toFixed(2)+"。";
    buttons.forEach((button,i)=>button.setAttribute("aria-pressed",String(iterations===counts[i])));
  }
  for(const iterations of counts){
    const button=document.createElement("button");
    button.type="button";
    button.textContent=iterations===0?"補完する前":iterations+"回補完";
    button.addEventListener("click",()=>show(iterations));
    buttons.push(button);
    actions.append(button);
  }
  figure.append(caption);
  if(context)figure.append(canvas);
  figure.append(actions,status);
  container.append(figure);
  show(0);
}
