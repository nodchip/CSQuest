import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const base={length:40,width:25,height:8},hole={x:14,y:12,radius:4};
const mm=n=>n+' mm';
function buildTray({shape,depth}){
  return {base,hole:{...hole,depth:Number(depth)},shape};
}
function inspectTray(tray){
  const {base:{length,width,height},hole:{depth,radius},shape}=tray;
  const cut=shape==='cut',added=shape==='join',cutDepth=cut?Math.min(depth,height):0;
  const volume=length*width*height+Math.PI*radius**2*(added?depth:-cutDepth);
  return {volume:Number(volume.toFixed(2)),baseLeft:height-cutDepth,totalHeight:height+(added?depth:0),
    pocket:cutDepth,through:cutDepth===height};
}
function crossSection(tray){
  const {base:{length,height},hole:{depth,radius,x},shape}=tray;
  const rows=height+8;
  const colors=Array.from({length:length*rows},(_,i)=>{
    const column=i%length+0.5,z=rows-Math.floor(i/length)-0.5;
    const atHole=Math.abs(x-column)<radius;
    const material=(z<height&&!(shape==='cut'&&atHole&&z>=height-depth))||
      (shape==='join'&&atHole&&z>=height&&z<height+depth);
    return material?[202,146,89]:[35,47,61];
  });
  const {pocket,baseLeft,through}=inspectTray(tray);
  const caption='土台を横から切った図。くぼみ '+mm(pocket)+'、底の厚み '+mm(baseLeft)+(through?'。底まで穴が通っています。':'。');
  return colorGrid(colors,length,caption,7);
}
function reopenedTray({revision,record}){
  const initial=buildTray({shape:'cut',depth:4});
  const updated=buildTray({shape:'cut',depth:6});
  const expected=revision==='new'?updated:initial;
  const reopened=JSON.parse(JSON.stringify(record==='current'?expected:initial));
  const {totalHeight,baseLeft,pocket}=inspectTray(reopened);
  const exactBase=Object.keys(base).every(key=>reopened.base[key]===expected.base[key]);
  const correct=exactBase&&totalHeight===expected.base.height&&pocket===expected.hole.depth&&baseLeft>0;
  return {reopened,expected,totalHeight,baseLeft,pocket,correct};
}
export const workshopTrayExperiment=changingConditions([
  measurement('リラは、札が転がらないように小物入れに丸いくぼみを作りたいそうです。丸い形を上に足す場合と、土台から丸いところを取り除く場合で、断面を比べましょう。深すぎると底に穴が開くかも確かめます。',
    [['shape','丸い形の扱い',{flat:'土台だけ',join:'土台の上に足す',cut:'土台からくり抜く'}],
      ['depth','丸い形の深さ',{4:'4 mm',8:'8 mm'}]],settings=>{
      const {volume,baseLeft,pocket,through}=inspectTray(buildTray(settings));
      return [['残った材料の体積',volume+' mm³'],['くぼみの深さ',mm(pocket)],['底の厚み',mm(baseLeft)],
        ['底まで通った穴',through?'あり':'なし']];
    },[{shape:'flat',depth:4},{shape:'join',depth:4},{shape:'cut',depth:4},{shape:'cut',depth:8}],
    settings=>crossSection(buildTray(settings))),
  measurement('浅いくぼみの型紙を一度しまいます。その後、深さを4 mmから6 mmに変えてほしいと頼まれました。しまったままの古い型紙と、変更を保存し直した型紙を開き、注文どおりに作れるか確かめましょう。',
    [['revision','注文の深さ',{original:'最初の4 mm',new:'変更後の6 mm'}],
      ['record','開く型紙',{old:'最初にしまった型紙',current:'今の注文で保存し直した型紙'}]],settings=>{
      const {expected,reopened,totalHeight,baseLeft,pocket,correct}=reopenedTray(settings);
      return [['型紙から読み直した外寸',[reopened.base.length,reopened.base.width,totalHeight].join('×')+' mm'],
        ['注文の深さ',mm(expected.hole.depth)],['型紙の深さ',mm(pocket)],['底の厚み',mm(baseLeft)],
        ['注文と照合した結果',correct?'寸法が合う':'くぼみの深さが合わない']];
    },[{revision:'original',record:'old'},{revision:'new',record:'old'},{revision:'new',record:'current'}],
    settings=>crossSection(reopenedTray(settings).reopened)),
]);
