import {changingConditions, measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';
import {panoramaView} from './panorama-parallax.js';
import {ibrCapture, ibrWarp} from './image-view-synthesis.js';

const ink='#284f45', blue='#375e91', clay='#9c542b', paper='#e6d0a6';
const fmt = value => String(Number(value.toFixed(2)));
const windowSize = ['field','見る窓の幅',{narrow:'狭い窓',wide:'広い窓'}];
const responseTime = ['delay','手をまねる速さ',{slow:'三つ数えてから',fast:'一つ数えてから'}];
const experience = {
  'narrow:slow':'窓の外から見ているように感じた',
  'wide:fast':'部屋の中にいるように感じた',
};
function hands(field,delay) {
  return picture('窓の縁と、来客の手に追いつく影',ctx=>{
    const margin=field==='narrow'?81:24;
    ctx.fillStyle=paper;
    ctx.fillRect(margin,24,320-2*margin,119);
    for(const [x,color] of [[162,ink],[delay==='fast'?151:124,clay]]){
      ctx.fillStyle=color;
      ctx.fillRect(x,75,17,44);
      ctx.fillRect(x-3,68,23,17);
    }
  });
}
const order = ['order','試す順',{same:'全員、遅い方から',mixed:'半数は早い方から'}];
function presenceTrial(order) {
  const guests = [{slow:2,fast:3},{slow:3,fast:3},{slow:2,fast:3},{slow:3,fast:3}];
  return ['slow','fast'].map((key,index)=>{
    const responses=guests.map((guest,i)=>{
      const fastFirst=order==='mixed'&&i>=2;
      const second=fastFirst===(key==='slow');
      return {rating:guest[key]+Number(second),hits:(key==='fast'?4:3)+Number(second)};
    });
    const mean=responses.reduce((sum,row)=>sum+row.rating,0)/guests.length;
    const hits=responses.reduce((sum,row)=>sum+row.hits,0);
    return [index?'早くまねる窓':'遅くまねる窓','感想の平均 '+fmt(mean)+' / ５、目印に届いた回数 '+hits+' / 20'];
  });
}
const presence = changingConditions([
  measurement('手の動きを影がまねる窓があります。狭い窓では影が遅く、広い窓では影が早いときの感想が残っています。窓の幅と影の速さを別々に替え、どの組でまだ感想が分からないか確かめよう。',
    [windowSize,responseTime],({field,delay})=>[['試した窓',field==='narrow'?'狭い':'広い'],['影がまねるまで',delay==='fast'?'一つ数える':'三つ数える'],
      ['来客の感想',experience[field+':'+delay]??'この組み合わせでは、まだ感想を聞いていない']],
    [{field:'narrow',delay:'slow'},{field:'wide',delay:'fast'},{field:'wide',delay:'slow'}],({field,delay})=>hands(field,delay)),
  measurement('窓の幅をそろえ、影が早いときと遅いときに、同じ五つの目印へ手を伸ばす試しを考えます。四人の来客を仮定し、二度目は慣れて感想が１点、目印に届く回数が１回増えるとします。試す順を入れ替えて結果を見よう。',
    [order],({order})=>presenceTrial(order),[{order:'same'},{order:'mixed'}]),
]);

const path = ['path','選ぶ道',{fall:'左の滝',mill:'右の水車'}];
const pathNames = {fall:'滝',mill:'水車'};
const prepare = ['prepare','映し始める絵をそろえる時刻',{after:'道を選ぶとき',early:'選ぶ0.3秒前から両方'}];
const loads = {fall:.6,mill:.3};
function wait(path,prepare) {
  const starts = prepare==='early'?.7:.4;
  return Math.max(0,loads[path]-starts);
}
const film = changingConditions([
  measurement('幻灯の旅人が分かれ道に来ました。次の場面まで0.4秒で、滝の最初の絵は0.6秒、水車は0.3秒かかります。選んだ道だけを用意する場合と、二つの窓で両方を0.3秒前から読める場合を試そう。',
    [path,prepare],({path,prepare})=>[['選んだ道',pathNames[path]],['場面が変わる刻に',wait(path,prepare)>0?'間に合わない':'間に合う'],['追加の待ち時間',fmt(wait(path,prepare))+'秒']],
    [{path:'fall',prepare:'after'},{path:'mill',prepare:'after'},{path:'fall',prepare:'early'}],
    ({path,prepare})=>picture('縦線は場面の切り替わり。棒が線より先へ出るとその分だけ待つ',ctx=>{
      const start=prepare==='early'?.7:.4;
      ctx.fillStyle=ink;
      ctx.fillRect(213,24,2,118);
      ctx.fillText('切り替わり',179,159);
      ctx.fillStyle=path==='fall'?blue:clay;
      ctx.fillRect(213-250*start,74,250*loads[path],31);
    })),
  measurement('先に水車の絵が届きました。道を選んだあと、届いた絵を切り替えて、幻灯の窓に何が映るか確かめよう。待つ間も、選んだ道を残し、案内役が話す内容を文字で出します。',
    [path,['arrival','届いた絵',{right:'水車だけ届いた',both:'滝も水車も届いた'}]],
    ({path,arrival})=>{
      const ready=path==='mill'||arrival==='both';
      const place=pathNames[path];
      return [['選んだ道',place],['窓に映す絵',ready?place+'へ進む':'分かれ道で待つ'],
        ['声と文字の案内',place+'への道は'+(path==='fall'?'左':'右')+'です']];
    },
    [{path:'fall',arrival:'right'},{path:'fall',arrival:'both'},{path:'mill',arrival:'right'}]),
]);

const heading = ['angle','見る向き',{0:'正面',90:'右へ90度',180:'反対側',270:'270度回る'}];
const instant = ['frame','どの時刻の絵',{1:'最初の絵',2:'次の絵'}];
const column = angle => ((Number(angle)+180)%360)*2;
const panorama = changingConditions([
  measurement('ひとつの場所から撮った景色を、横720ますの帯につなぎました。正面は中央で、反対側が両端につながります。向きと時刻を変えて、どの位置の絵が窓に入るか調べよう。',
    [heading,instant],({angle,frame})=>{
      const i=column(angle);
      return [['帯の左から',i+'ます'],['映す刻',frame+'枚目'],['窓に入る目印',i===540?(frame==='1'?'右で鳥が止まっている':'右で鳥が羽ばたく'):i===0?'帯の継ぎ目の木':'島のあかり']];
    },[{angle:90,frame:1},{angle:90,frame:2},{angle:180,frame:2}],
    ({angle,frame})=>picture('帯の両端がつながる。選んだ向きに線を付ける',ctx=>{
      ctx.fillStyle=paper;
      ctx.fillRect(22,50,276,63);
      const x=22+276*column(angle)/720;
      ctx.fillStyle=ink;
      ctx.fillRect(x,38,3,87);
      ctx.fillText('帯の左端',22,141);
      ctx.fillText(frame+'枚目',139,141);
      ctx.fillText('帯の右端',244,141);
      if(column(angle)===540)ctx.fillText(frame==='1'?'鳥':'羽ばたく鳥',x-25,80);
    })),
  measurement('手前の赤い旗と奥の青い旗を、左と右から見比べます。一点から撮った帯、別の位置から描ける模型、左右の絵と奥行きから真ん中の絵を作る方法を選ぼう。元の絵のどちらにも写らない場所も調べてください。',
    [['kind','窓に使う記録',{panorama:'一か所で撮った帯',geometry:'奥行きのある模型',depth:'二枚の絵と奥行き'}],
      ['seat','見る場所',{left:'左の窓',right:'右の窓'}]],
    ({kind,seat})=>{
      if(kind==='depth'){
        const pixels=ibrWarp(ibrCapture('hidden',-1),ibrCapture('hidden',1));
        return [['作った中央の絵',pixels.join('、')],['写っていない場所',pixels.filter(pixel=>pixel==='未確定').length+'ます']];
      }
      const view=panoramaView(kind,seat);
      return [['赤い旗の横の位置',fmt(view.points[0].u)],['青い旗の横の位置',fmt(view.points[1].u)],['二つの旗の間隔',fmt(view.gap)]];
    },[{kind:'panorama',seat:'left'},{kind:'panorama',seat:'right'},{kind:'geometry',seat:'left'},
      {kind:'geometry',seat:'right'},{kind:'depth'}]),
]);

export const workshopExhibitChoicesExperiments = {
  'workshop-compare-two-exhibits-and-work-out-what-affects-presence': presence,
  'workshop-prepare-both-branches-before-the-museum-film-reaches-a-fork': film,
  'workshop-watch-an-all-around-recording-and-compare-moving-in-a-modeled-room': panorama,
};
