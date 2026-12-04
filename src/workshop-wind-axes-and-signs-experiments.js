import {changingConditions, measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const ink = '#244b46', orange = '#88471d', violet = '#694780';
const pretty = n => String(Number(n.toFixed(3)));
const pair = values => '（'+values.map(pretty).join('、')+'）';
const paintPath = (ctx, points, color, dash = []) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.setLineDash(dash);
  ctx.beginPath();
  points.forEach(([x,y], i) => i === 0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y));
  ctx.stroke();
  ctx.setLineDash([]);
};
const xy = ([x,y]) => [160 + x*52, 108 - y*40];
const dots = (ctx, points, color) => {
  ctx.fillStyle = color;
  for(const [x,y] of points) {
    ctx.beginPath();
    ctx.arc(x,y,4,0,2*Math.PI);
    ctx.fill();
  }
};
const stations = {east:[1,0],north:[0,1],west:[-1,0]};
const flow = ([x,y]) => [-y,x];
const compass = ([x,y]) => x ? (x<0?'西':'東') : (y<0?'南':'北');
function windPicture(place) {
  return picture('三か所の風。調べた杭に輪を付ける', ctx => {
    for(const [name,at] of Object.entries(stations)) {
      const vector=flow(at), start=xy(at);
      const end=xy(at.map((value,i)=>value+vector[i]*.55));
      paintPath(ctx,[start,end],name===place?orange:ink);
      const angle=Math.atan2(end[1]-start[1],end[0]-start[0]);
      const wings=[-.55,.55].map(offset=>[end[0]-10*Math.cos(angle+offset),end[1]-10*Math.sin(angle+offset)]);
      paintPath(ctx,[wings[0],end,wings[1]],name===place?orange:ink);
      dots(ctx,[start],ink);
      if(name===place){
        ctx.beginPath();
        ctx.arc(start[0],start[1],9,0,2*Math.PI);
        ctx.stroke();
      }
    }
  });
}
function drift(step) {
  const points=[[1,0]];
  for(let i=0;i<2/step;i++) {
    const [x,y]=points.at(-1);
    const [dx,dy]=flow([x,y]);
    points.push([x+step*dx,y+step*dy]);
  }
  return points;
}
const routes = ['step','風を見る間隔',{1:'1刻ごと','0.5':'半刻ごと','0.25':'四分の一刻ごと'}];
const panes = ['sheet','広げる記録',{warm:'石床のぬくもり',slice:'結晶の断面',hill:'粘土の山',wind:'水辺の風',ward:'町ごとの知らせ'}];
const exhibits = {
  warm:{name:'同じ5目盛りになる線', desc:'左右の値から中央を通る線を描いた', points:[[2,8],[2,8]], cut:5},
  slice:{name:'結晶の真ん中の層', desc:'奥行き一つ分の色を並べた', points:[[1,3],[4,2]]},
  hill:{name:'同じ高さの線', desc:'向かい合う二辺で高さ5になる場所を結んだ', points:[[1,9],[1,9]], cut:5},
  ward:{name:'100戸あたりの連絡数', desc:'門町は8件、橋町は2件', points:[[8,2]]},
};
const breezes = changingConditions([
  measurement('川辺の風が、杭の場所によって違う向きに吹いています。東、北、西の杭を順に調べ、矢印の向きと長さを比べよう。',
    [['place','測る杭',{east:'東の杭',north:'北の杭',west:'西の杭'}]],
    ({place})=>{const vector=flow(stations[place]);return [['風が進む方角',compass(vector)],['風の速さ',Math.hypot(...vector)+'歩分']];},
    [{place:'east'},{place:'north'},{place:'west'}],({place})=>windPicture(place)),
  measurement('東の杭から小さな粒を放し、2刻後までの道を描きます。調べるたびに、その場所の風に沿って次の点を置きます。元の渦は中心から1歩の円です。風を確かめる間隔を変えると、どれだけ円に近づくかな。',
    [routes],({step})=>{const points=drift(Number(step));return [['通った目印',points.map(pair).join('、')],
      ['最後の位置',pair(points.at(-1))],['最後に中心から離れた距離',pretty(Math.hypot(...points.at(-1)))+'歩']];},
    [{step:1},{step:.5},{step:.25}],({step})=>picture('破線は円、実線は刻みごとの道筋',ctx=>{
      paintPath(ctx,Array.from({length:33},(_,i)=>xy([Math.cos(i*Math.PI/16),Math.sin(i*Math.PI/16)])),violet,[4,4]);
      const points=drift(Number(step)).map(xy);
      paintPath(ctx,points,ink);
      dots(ctx,points,ink);
    })),
  measurement('風のほかにも、窯のぬくもり、結晶の中、粘土の山、町の連絡を記した紙があります。作りたい図を一枚ずつ広げ、線や色が何を伝えるか見よう。',
    [panes],({sheet})=>sheet==='wind' ? [['描いたもの','風が進む向きと速さ'],['北の杭','西へ1歩分']] :
      [['描いたもの',exhibits[sheet].name],['図の読み方',exhibits[sheet].desc],['図に使った値',exhibits[sheet].points.map(pair).join('、')]],
    Object.keys(panes[2]).map(sheet=>({sheet})),({sheet})=>{
      if(sheet==='wind')return windPicture('north');
      const {name,points,cut}=exhibits[sheet];
      return picture(name,ctx=>{
        points.forEach((row,y)=>row.forEach((value,x)=>{
          ctx.fillStyle=value>4?'#dbad6c':'#efe0c5';
          ctx.fillRect(40+x*120,28+y*65,120,65);
          ctx.fillStyle=ink;
          ctx.fillText(String(value),90+x*120,65+y*65);
        }));
        if(cut){
          const mark=points.map(row=>100+120*(cut-row[0])/(row[1]-row[0]));
          paintPath(ctx,[[mark[0],60],[mark[1],125]],orange);
        }
      });
    }),
]);

const variances = [4,3,2,1];
const axes = ['ぬくもり','風','明るさ','音'];
const readings = [[2,8,4,2],[8,2,4,2],[5,5,4,9]];
const letters = ['門','泉','橋'];
const axisMode = ['axis','掲示の軸',{large:'最もばらつく二軸',alarm:'一番大きい軸と警告の軸',all:'四軸すべて'}];
const keeps = {large:[0,1],alarm:[0,3],all:[0,1,2,3]};
const styles = [[ink,[]],[orange,[9,5]],[violet,[3,4]]];
function axesPicture(keep) {
  return picture('門は実線、泉は長い破線、橋は短い破線。軸は0〜10',ctx=>{
    const xAt=i=>36+248*i/(keep.length-1);
    const yAt=value=>136-11*value;
    keep.forEach((axis,i)=>{
      paintPath(ctx,[[xAt(i),yAt(0)],[xAt(i),yAt(10)]],'#8a7658');
      ctx.fillStyle=ink;
      ctx.textAlign='center';
      ctx.fillText(axes[axis],xAt(i),158);
    });
    readings.forEach((row,i)=>paintPath(ctx,keep.map((axis,j)=>[xAt(j),yAt(row[axis])]),...styles[i]));
  });
}
const varied = changingConditions([
  measurement('観測値を四つの別々の目盛りに写しました。値の散らばりを表す数は、大きい順に4・3・2・1です。4番目は火花の見張りに使う目盛りです。掲示に残す軸を入れ替え、残る散らばりと火花の情報を比べよう。',
    [axisMode],({axis})=>{const kept=keeps[axis].reduce((sum,index)=>sum+variances[index],0);return [
      ['残る散らばり',100*kept/variances.reduce((sum,value)=>sum+value,0)+'%'],['火花の目盛り',keeps[axis].includes(3)?'残る':'省かれる']];},
    [{axis:'large'},{axis:'alarm'},{axis:'all'}],({axis})=>picture('左から第1〜第4軸。残す軸の棒だけを描く',ctx=>{
      variances.forEach((value,index)=>{
        ctx.fillStyle=ink;
        ctx.fillText(String(index+1),41+72*index,156);
        if(keeps[axis].includes(index))ctx.fillRect(32+72*index,131-24*value,27,24*value);
      });
    })),
  measurement('門、泉、橋で測った四つの値を、一か所ずつ線でつなぎます。ぬくもりと風で順が入れ替わるか、音の大きさはどこが目立つか、目盛りを選んで調べよう。',
    [['show','見る目盛り',{all:'四つすべて',wind:'ぬくもりと風',sound:'明るさと音'}]],
    ({show})=>{const keep={all:[0,1,2,3],wind:[0,1],sound:[2,3]}[show];
      return letters.map((label,i)=>[label,keep.map(j=>axes[j]+' '+readings[i][j]).join('、')]);},
    [{show:'wind'},{show:'sound'},{show:'all'}],
    ({show})=>axesPicture({all:[0,1,2,3],wind:[0,1],sound:[2,3]}[show])),
  measurement('朝は音が2から4、夕方は4から8に変わりました。二つの図を同じ目盛りで描く場合と、別々の目盛りでそれぞれ一番高い値まで描く場合を比べよう。同じ高さに見えたとき、音まで同じかな。',
    [['range','二枚の図の目盛り',{shared:'どちらも0から8',local:'朝は0から4、夕は0から8'}]],
    ({range})=>[['朝と夕の一番大きい音','朝4、夕8'],['朝の山が占める高さ',range==='shared'?'50%':'100%'],['夕の山が占める高さ','100%']],
    [{range:'local'},{range:'shared'}],({range})=>picture('左は朝、右は夕。数字は元の音の値',ctx=>{
      [[4,range==='shared'?8:4],[8,8]].forEach(([value,max],i)=>{
        const top=130-100*value/max;
        ctx.fillStyle=i?orange:ink;
        ctx.fillRect(70+145*i,top,49,130-top);
        ctx.fillText(String(value),87+145*i,top-8);
        ctx.fillText('0〜'+max,61+145*i,151);
      });
    })),
]);

const arrangements = {
  near:{marks:['●','●','▲','▲'],x:[45,88,225,268],frames:false,label:'近い二つずつが同じ形'},
  mixed:{marks:['●','▲','●','▲'],x:[45,88,225,268],frames:false,label:'左と右の組の中に違う形。形を見ると離れた印どうしが同じ'},
  frame:{marks:['●','▲','●','▲'],x:[45,115,204,274],frames:true,label:'丸と三角が同じ枠に入る'},
};
const roads = [['川の道','通れます','●'],['森の道','通れません','▲']];
function roadChart(keys, tone, size=1) {
  return picture(keys === 'mark' ? '丸は通れる、三角は通れない。文字も併記' : '二つの道の掲示を、色の見え方ごとに試す',ctx=>{
    roads.forEach(([name,status,shape],i)=>{
      ctx.fillStyle=ink;
      ctx.font=(15*size)+'px sans-serif';
      ctx.fillText(name,16,43+78*i);
      ctx.fillStyle=tone==='gray'?'#605e57':[ink,orange][i];
      ctx.fillRect(102,19+78*i,41,36);
      if(keys==='mark'){
        ctx.fillStyle=ink;
        ctx.fillText(shape+' '+status,157,43+78*i);
      }
    });
  });
}
const signs = changingConditions([
  measurement('案内係は四つの印を二組に見せたいそうです。近い場所に並べたり、形の順を入れ替えたり、枠を付けたりして、組の手掛かりが何になるか比べよう。',
    [['layout','四つの印の置き方',{near:'近い二つを同じ形にする',mixed:'違う形を近くに並べる',frame:'違う形を同じ枠に入れる'}]],
    ({layout})=>[['印の順番',arrangements[layout].marks.join(' ')],['まとまりの手掛かり',arrangements[layout].label]],
    [{layout:'near'},{layout:'mixed'},{layout:'frame'}],({layout})=>picture('左から右へ四つの印を並べた掲示',ctx=>{
      const {marks,x,frames}=arrangements[layout];
      ctx.font='34px sans-serif';
      ctx.fillStyle=ctx.strokeStyle=ink;
      marks.forEach((mark,i)=>ctx.fillText(mark,x[i]-15,96));
      if(frames){ctx.strokeRect(22,51,115,64);ctx.strokeRect(181,51,115,64);}
    })),
  measurement('川の道は通れますが、森の道は閉じています。色だけに頼る案内と、形と文字も添えた案内を作ります。二つの色を同じ灰色に置き換えても、通れる道が伝わるか確かめよう。',
    [['keys','道の状態の示し方',{color:'色だけ',mark:'色・形・文字'}],
      ['tone','色の見え方',{color:'色をそのまま出す',gray:'二つの色を同じ灰色にする'}]],
    ({keys,tone})=>keys==='mark'?roads.map(([name,status,shape])=>[name,shape+' '+status]):roads.map(([name],i)=>[name,tone==='gray'?'灰色':['緑','赤'][i]]),
    [{keys:'color',tone:'color'},{keys:'color',tone:'gray'},{keys:'mark',tone:'gray'}],({keys,tone})=>roadChart(keys,tone)),
  measurement('新しい案内を広げて、文字を大きくしても読み切れるか、図を見ずに道を選べるか試そう。文字の控えだけ見せるときは、図を外します。',
    [['read','案内を読む方法',{large:'文字を大きくする',text:'文字の控えだけを読む'}]],
    ()=>roads.map(([name,status])=>[name,status]),[{read:'large'},{read:'text'}],
    ({read})=>read==='large'?roadChart('mark','gray',1.25):undefined),
]);

export const workshopWindAxesAndSignsExperiments = {
  'workshop-read-vector-fields-and-identify-visualization-applications': breezes,
  'workshop-reduce-many-measurements-and-read-them-with-parallel-axes': varied,
  'workshop-group-a-chart-without-making-color-the-only-way-to-read-it': signs,
};
