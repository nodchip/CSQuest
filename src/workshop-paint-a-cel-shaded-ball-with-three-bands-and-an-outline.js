function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const paintInkBands={
 illustrate:step(["明るさを三段階に丸め、境界の近くは別の色で塗る","表面を粗くして明るさを無作為に変える","光源を三つに増やせば、明るさは三段階になる"],0,["同じ光から得た明るさを、決めた二つの境目で三色に割り当てます。輪郭の条件を別にすると、ふちを独立して描けます。","表面のざらつきでは明るさの帯と輪郭を指定できません。","光源の個数と、画素が取り得る明るさの段階は独立です。"],{caption:"二つの絵に使った光と形",columns:["絵","明暗の特徴","輪郭"],rows:[["滑らかな絵","明るさが連続","輪郭の内側まで塗る"],["絵札風","三つの帯に分かれる","ふち2画素を濃くする"]]}),
 fragment:step(["Aは明色、Bは輪郭色、Cは暗色","Aは明色、Bは中色、Cは暗色","Aは中色、Bは輪郭色、Cは明色"],0,["形の外は背景、ふち2画素は輪郭、その内側は明るさで三色のいずれかを選びます。その順で各画素を塗ります。","Bは明るさだけなら中色ですが、境界から1画素なので輪郭を優先します。","Aは上の境目以上、Cは下の境目未満です。"],{caption:"絵札風に塗る画素の記録",columns:["画素","光との向きの一致度","円の境界から内側への距離"],rows:[["A","0.80","6画素"],["B","0.60","1画素"],["C","0.20","8画素"],["規則","0.35未満は暗色、0.35以上0.70未満は中色、0.70以上は明色","2画素未満は輪郭色を優先"]]}),
 recognize:step(["色の帯が三つなので、処理の命令と順序を一通りに決められる","外周が暗いので、光源の反射だけで描いたと断定する","段階化と輪郭描画を候補にする。手塗りなどでも同じ見た目は作れる"],2,["同じ見た目に至る手順は複数あります。","輪郭線は光と独立して加えられます。","境目の配置と線を手がかりにします。画像から制作手順を特定するには、工程の記録など別の証拠も要ります。"],{caption:"別の衣装札に見える造形",columns:["観察対象","特徴","観察できた範囲"],rows:[["領域内","同じ色の帯が三つ","完成画像だけ"],["外周","暗い線が続く","完成画像だけ"],["元ファイル","処理手順の記録なし","調べられない"]]}),
};
import {drawNoticeLogicTable} from "./garden-notice-logic.js";

export function spherePixels(size,banded,outline=banded?2:0,side=1) {
  const radius=size*3/7;
  const pixels=new Uint8ClampedArray(size*size*4);
  for (let y=0;y<size;y++) {
    for (let x=0;x<size;x++) {
      const dx=x+0.5-size/2;
      const dy=y+0.5-size/2;
      const distance=Math.hypot(dx,dy);
      let color=[249,240,223];
      if (distance<radius) {
        const nz=Math.sqrt(1-(distance/radius)**2);
        const light=Math.max(0,(-0.36*side*dx-0.48*dy)/radius+0.8*nz);
        if (radius-distance<outline) color=[48,33,31];
        else {
          const level=banded ? (light<0.35 ? 0 : light<0.70 ? 0.5 : 1) : light;
          color=[Math.round(109+122*level),Math.round(54+119*level),Math.round(65+85*level)];
        }
      }
      const offset=(y*size+x)*4;
      pixels.set(color,offset);
      pixels[offset+3]=255;
    }
  }
  return pixels;
}

function fillSphere(canvas,banded) {
  const context=canvas.getContext("2d");
  if (!context) return false;
  const size=canvas.width;
  const frame=context.createImageData(size,size);
  frame.data.set(spherePixels(size,banded));
  context.putImageData(frame,0,0);
  return true;
}

export function drawInkBands(container,plot) {
  drawNoticeLogicTable(container,plot);
  for (const [banded,label] of [[false,"連続した明暗"],[true,"三段階の明暗と輪郭線"]]) {
    const figure=document.createElement("figure");
    const caption=document.createElement("figcaption");
    caption.textContent=label;
    const canvas=document.createElement("canvas");
    canvas.className="garden-projection-example";
    canvas.width=112;
    canvas.height=112;
    canvas.setAttribute("aria-hidden","true");
    if (fillSphere(canvas,banded)) {
      figure.append(caption,canvas);
      container.append(figure);
    }
  }
}
