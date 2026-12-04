import {changingConditions, measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const ink='#224f46', gold='#a15b32', tan='#b88859';
const pretty = (value, digits=2) => String(Number(value.toFixed(digits)));
const fronts = [[.1,1],[.3,1.2],[.45,1.1]];
const sides = [[.3,1],[.4,1.2],null];
const frontFrame = ['front','正面から写した絵',{1:'一つ目',2:'二つ目',3:'三つ目'}];
const sideFrame = ['side','横から写した絵',{1:'一つ目',2:'二つ目',3:'三つ目'}];
const ruler = ['ruler','横からの絵の目盛り',{matched:'舞台の目盛りに合わせる',raw:'絵の目盛りをそのまま読む'}];
const frameAt = (front,side) => [fronts[Number(front)-1],sides[Number(side)-1]];
function capture(front,side,ruler) {
  const [[across,height],over] = frameAt(front,side);
  const depth = over ? (ruler==='matched' ? (over[0]-.2)/2 : over[0]) : null;
  return {across,height,depth,delta:over ? over[1]-height : null};
}
function markerPicture(front,side,ruler='matched') {
  return picture('左は正面、右は横。かくれた印の位置は空欄',ctx=>{
    const {across,height,depth,delta}=capture(front,side,ruler);
    ctx.strokeStyle='#8c664b';
    for(const x of [16,166])ctx.strokeRect(x,25,137,121);
    const dots = [[25+across*180,125-(height-1)*150],depth===null?null:[175+depth*260,125-(height+delta-1)*150]];
    dots.forEach((dot,i)=>{
      ctx.fillStyle=ink;
      ctx.fillText(i?'横から':'正面から',29+i*150,166);
      if(!dot)return;
      ctx.beginPath();
      ctx.arc(...dot,6,0,2*Math.PI);
      ctx.fill();
    });
  });
}
const markers = changingConditions([
  measurement('正面の絵には横の位置と高さ、横からの絵には奥行きと高さが写ります。両方に写った同じ印を探し、同じ刻と違う刻の絵を組にしてみよう。',
    [frontFrame,sideFrame], ({front,side})=>{
      const {across,height,depth,delta}=capture(front,side,'matched');
      return [['正面の横と高さ',pretty(across)+'、'+pretty(height)],
        ['横から読んだ奥行き',depth===null?'印がかくれている':pretty(depth)],
        ['合わせた記録',front!==side?(delta===null?'刻も違い、横の絵では印がかくれている':'刻が違う。高さの差 '+pretty(Math.abs(delta))):
          depth===null?'奥行きは未測定':'横 '+pretty(across)+'、奥行き '+pretty(depth)+'、高さ '+pretty(height)]];
    },[{front:2,side:1},{front:2,side:2},{front:3,side:3}],({front,side})=>markerPicture(front,side)),
  measurement('最初に物差しを写すと、横から見る絵では舞台の0が0.2、舞台の1が2.2に写りました。この目盛りを直す前と後で、2枚目の奥行きを比べよう。3枚目では衝立が印をかくしています。',
    [sideFrame,ruler],({side,ruler})=>{
      const {depth}=capture(side,side,ruler);
      return [['奥行き',depth===null?'未測定':pretty(depth)+'目盛り'],
        ['帳面の扱い',depth===null?'かくれていたと記す':ruler==='raw'?'絵の0と1を舞台に合わせ直す':'舞台の目盛りに直して記す']];
    },[{side:2,ruler:'raw'},{side:2,ruler:'matched'},{side:3,ruler:'matched'}],
    ({side,ruler})=>markerPicture(side,side,ruler)),
]);

const views = ['view','展示の見せ方',{label:'部屋に名前だけ添える',table:'机の上に幻の印を置く',dream:'部屋ごと幻に替える'}];
const seats = ['seat','のぞく場所',{front:'机の正面',behind:'机の向こう側'}];
function exhibit(view,seat) {
  const room = view==='dream'?'幻の部屋':'いまいる部屋';
  const hidden = view==='table'&&seat==='behind';
  const name = view==='label'?'名前は窓の隅に残る':view==='dream'?'幻の机に印を置く':hidden?'机にかくれる':'机の上に印が見える';
  return {room,hidden,name};
}
function roomPicture(view,seat,narrow=false) {
  const data=exhibit(view,seat);
  return picture('展示の見本。机に印を置く方式では、のぞく位置によって印がかくれる',ctx=>{
    ctx.fillStyle=data.room==='幻の部屋'?'#b7b4d6':'#e1c59b';
    ctx.fillRect(16,16,288,144);
    const x=seat==='front'?115:160, top=seat==='front'?84:56;
    ctx.fillStyle=tan;
    ctx.fillRect(x,top,96,17);
    ctx.fillRect(x+8,top+17,8,36);
    ctx.fillRect(x+79,top+17,8,36);
    ctx.fillStyle=ink;
    if(view==='label')ctx.fillText('古い机',244,41);
    else if(!data.hidden){
      ctx.beginPath();
      ctx.arc(x+48,top-12,7,0,2*Math.PI);
      ctx.fill();
    }
    if(narrow){
      ctx.fillStyle='#3f362f';
      ctx.fillRect(16,16,64,144);
      ctx.fillRect(240,16,64,144);
    }
  });
}
const show = changingConditions([
  measurement('展示室の机に案内を付けます。窓の隅に名前を出す、机に幻の印を置く、部屋ごと幻を映す、の三つを試そう。のぞく場所を変えると、何が動き、何がかくれるかな。',
    [views,seats],({view,seat})=>{const example=exhibit(view,seat);return [['見える部屋',example.room],['案内の印',example.name]];},
    [{view:'label',seat:'front'},{view:'label',seat:'behind'},{view:'table',seat:'front'},{view:'table',seat:'behind'},
      {view:'dream',seat:'front'}],({view,seat})=>roomPicture(view,seat)),
  measurement('二人の来客が、同じ広い窓で部屋ごとの幻を見ました。窓を狭めると見える範囲は変わりますが、その窓での感想はまだ聞いていません。窓を替えて、記録に分かることだけを残そう。',
    [['opening','窓の幅',{wide:'広い窓',narrow:'狭い窓'}]],
    ({opening})=>[['見える窓の幅',opening==='wide'?'広い':'狭い'],
      ['二人の感想',opening==='wide'?'甲は中にいるように感じ、乙は外から見ているように感じた':'この窓での感想はまだ聞いていない']],
    [{opening:'wide'},{opening:'narrow'}],({opening})=>roomPicture('dream','front',opening==='narrow')),
]);

const stages = [['動きを拾う',3],['動きを景色に反映',5],['景色を描く',4],['窓が光るまで待つ',7]];
const pace = ['rate','窓が景色を取り替える速さ',{60:'1秒に60枚',90:'1秒に90枚',120:'1秒に120枚'}];
function timeline(rate) {
  return picture('上段は動きから窓が光るまで。下段は絵一枚分の間隔',ctx=>{
    const colors=['#205e52','#996121','#554177','#703c29'];
    let start=24;
    stages.forEach(([,time],i)=>{
      ctx.fillStyle=colors[i];
      ctx.fillRect(start,50,time*12,29);
      ctx.fillText(pretty(time),start+5,42);
      start+=time*12;
    });
    ctx.fillStyle=ink;
    ctx.fillRect(24,113,12000/Number(rate),29);
    ctx.fillText(pretty(1000/Number(rate)),24,105);
  });
}
const detail = ['detail','遠くの塔の描き方',{full:'細かい石も描く',reduced:'輪郭を残して石を省く'}];
const moment = ['moment','頭を動かす時刻',{0:'窓の取り替えと同時',3:'取り替えから3目盛り後',6:'取り替えから6目盛り後'}];
function timing(detail,moment) {
  const draw=detail==='full'?4:1, frame=1000/90;
  const ready=Number(moment)+3+5+draw;
  const shown=Math.ceil(ready/frame)*frame;
  return {draw,delay:shown-Number(moment),wait:shown-ready};
}
function towers(detail) {
  return picture('左に近い塔、右に遠い塔。近い塔の模様は両方の条件で描く',ctx=>{
    for(const [i,x] of [62,222].entries()){
      const scale=i===0?1:.55, top=145-93*scale;
      ctx.fillStyle=tan;
      ctx.fillRect(x,top,53*scale,93*scale);
      ctx.strokeStyle=ink;
      ctx.strokeRect(x,top,53*scale,93*scale);
      if(i===0||detail==='full'){
        ctx.fillStyle=ink;
        for(let j=0;j<4;j++)ctx.fillRect(x+5,top+(12+18*j)*scale,42*scale,2);
      }
    }
  });
}
const windowScene = changingConditions([
  measurement('1秒を千に分けた時計で、振り向いてから幻が光るまで、四つの区間を測ります。窓を取り替える速さを選び、一枚と次の一枚の間の目盛りと、四つを合わせた長さを比べよう。まず四つの測った値は同じまま試します。',
    [pace],({rate})=>[...stages.map(([name,value])=>[name,value+'目盛り']),
      ['動いてから光るまで',stages.reduce((sum,[,value])=>sum+value,0)+'目盛り'],
      ['絵一枚分の間隔',pretty(1000/Number(rate))+'目盛り']],
    [{rate:60},{rate:90},{rate:120}],({rate})=>timeline(rate)),
  measurement('窓は1秒に90枚の絵を出します。描き終えた絵は、次の取り替えまで待ちます。遠くの塔の石を省き、同時に振り向いた場合と、少し遅れて振り向いた場合を比べよう。近くの塔は細かいままです。',
    [detail,moment],({detail,moment})=>{const {draw,delay,wait}=timing(detail,moment);return [
      ['景色を描く',draw+'目盛り'],['次に窓が取り替わるまで待つ',pretty(wait)+'目盛り'],
      ['動いてから光るまで',pretty(delay)+'目盛り'],['遠くの塔',detail==='full'?'石まで描いた':'石を省いた']];},
    [{detail:'full',moment:0},{detail:'reduced',moment:0},{detail:'full',moment:3},{detail:'reduced',moment:3}],
    ({detail})=>towers(detail)),
]);

export const workshopStageMirrorsExperiments = {
  'workshop-synchronize-two-views-and-reconstruct-a-spirit-marker': markers,
  'workshop-compare-real-overlaid-and-fully-virtual-views-of-a-museum': show,
  'workshop-measure-a-view-update-from-motion-to-light-and-reduce-its-cost': windowScene,
};
