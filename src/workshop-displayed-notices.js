import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const paperSize={narrow:160,wide:355};
const noticeOptions={plan:'道順の図と、読める短い案内',diagram:'図の中にだけ道順を書いた案内'};
const noticeWords='西門は閉鎖中です。東門へ回ってください。';
const directions='広場 → 果樹園の角 → 東門';
function planElement({size='wide',copy='plan',picture='available'}){
 return {
  caption:'紙の幅と、道順の見せ方を変えた案内',
  render(document){
   const panel=document.createElement('div');
   panel.dataset.noticeLayout=copy;
   panel.className='garden-output-example';
   Object.assign(panel.style,{
    inlineSize:'min(100%, '+paperSize[size]+'px)',
    display:'grid',gap:'0.75rem',
    gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 140px),1fr))',
   });
   if(copy==='plan'){
    const line=document.createElement('p');
    line.textContent=noticeWords;
    panel.append(line);
   }
   if(picture==='available'){
    const route=document.createElement('p');
    route.textContent=directions;
    panel.append(route);
   }
   return panel;
  }
 };
}
const width=measurement('広場には広い札を置けますが、分かれ道の柱に置ける札は細長いです。同じ案内を両方の幅で広げ、紙の外へはみ出さず行き先が読めるか確かめよう。',
 [['size','案内の紙の幅',{narrow:'分かれ道の細い札',wide:'広場の広い札'}]],({size})=>[
  ['閉じている門と次の行き先',noticeWords],
  ['図に書いた道順',directions],
  ['並べ方',size==='narrow'?'狭い札では文が上、道順が下':'場所があれば文と道順を横に並べ、狭ければ折り返す']
 ],[{size:'narrow'},{size:'wide'}],planElement);
const missing=measurement('地図が見えなくなったとき、先へ進む門が分かるでしょうか。紙の見本から図を外し、図にだけ書いた案内と、文もある案内を確かめよう。',
 [['copy','用意した道案内',noticeOptions],
  ['picture','旅人が使えるもの',{unavailable:'道順の図が見えない',available:'道順の図も見える'}]],({copy,picture})=>{
  const usable=copy==='plan'||picture==='available';
  return [['通れる門が分かるか',usable?'東門へ向かえる':'この札からは門が分からない'],
   ['案内の文',copy==='plan'?noticeWords:'図以外に道順が書いていない']];
 },[{copy:'plan',picture:'unavailable'},{copy:'diagram',picture:'unavailable'},
    {copy:'diagram',picture:'available'},{copy:'plan',picture:'available'}],planElement);

const panPoints={left:-0.75,middle:0,right:0.75};
const panLabels={left:'左寄り',middle:'まんなか',right:'右寄り'};
function pans(name){
 const angle=(panPoints[name]+1)*Math.PI/4;
 return [Math.cos(angle),Math.sin(angle)];
}
function showBars(left,right,caption,listen){
 return {...workshopCanvasPicture(caption,ctx=>{
  for(const [i,[label,value]] of [['左',left],['右',right]].entries()){
   const y=35+i*68;
   ctx.fillStyle='#244b46';ctx.fillText(label,20,y+21);
   ctx.fillStyle='#086f65';ctx.fillRect(46,y,200*value,28);
   ctx.fillStyle='#244b46';ctx.fillText(value.toFixed(3),257,y+21);
  }
 }),listen};
}
async function playBell(position){
 const audio=new AudioContext();
 try{
  await audio.resume();
  const note=audio.createOscillator(),gain=audio.createGain(),pan=audio.createStereoPanner();
  const now=audio.currentTime;
  note.frequency.value=523;
  gain.gain.setValueAtTime(0.04,now);
  gain.gain.exponentialRampToValueAtTime(0.001,now+0.34);
  pan.pan.value=panPoints[position];
  note.connect(gain);gain.connect(pan);pan.connect(audio.destination);
  const end=new Promise(resolve=>note.onended=resolve);
  note.start(now);note.stop(now+0.35);
  await end;
 }finally{await audio.close();}
}
const bell=measurement('一つの鐘を、舞台の左右に置いた響き板から聞かせます。どちらに寄せるか選び、左と右へ届く強さを比べてみよう。音は試聴したときだけ鳴ります。',
 [['place','鐘を寄せたい位置',panLabels]],({place})=>{
  const [left,right]=pans(place);
  return [['左へ送る音の強さ',left.toFixed(3)],['右へ送る音の強さ',right.toFixed(3)],
   ['強く届く方',place==='middle'?'両方が同じ':place==='left'?'左の響き板':'右の響き板']];
 },[{place:'left'},{place:'middle'},{place:'right'}],({place})=>showBars(...pans(place),'左と右の響き板から出る強さ',()=>playBell(place)));
const directionsWithTime=measurement('祭りの合図では、左の響き板に強く聞こえても、音が近いか遠いかは分かりません。同じ強さのまま音が遅れて届く場合や、音を聞けない人の案内も確かめよう。',
 [['sound','同じ左寄りの合図',{direct:'二つの板へ同じ時に届く',path:'右の板には少し後で届く'}],
  ['signals','鐘のほかに出す知らせ',{bell:'鐘だけ',card:'どちらの門か書いた札も出す'}]],({sound,signals})=>{
  const [left,right]=pans('left');
  return [['左と右の強さ',left.toFixed(3)+'と'+right.toFixed(3)],['右に音が届く遅れ',sound==='direct'?'なし':'四拍遅れて届く'],
   ['音を聞かずに門を選べるか',signals==='card'?'札を見て左の門へ行ける':'鐘だけでは門が分からない']];
 },[{sound:'direct',signals:'bell'},{sound:'path',signals:'bell'},{sound:'path',signals:'card'}]);
export const workshopDisplayedNotices={
 'workshop-adapt-the-same-map-notice-to-wide-and-narrow-layouts':changingConditions([width,missing]),
 'workshop-render-a-mono-signal-on-two-channels-and-compare-spatial-cues':changingConditions([bell,directionsWithTime]),
};
