import {changingConditions, measurement} from './workshop-measurements.js';
import {relativeLuminance} from './endgame-text-contrast.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const ink = '#25483e', orange = '#8b482e';
const number = (value, digits = 2) => String(Number(value.toFixed(digits)));
const line = (ctx, points, color) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  points.forEach(([x,y],i)=>i===0?ctx.moveTo(x,y):ctx.lineTo(x,y));
  ctx.stroke();
};

const lens = ['lens','光を曲げる強さ',{fit:'奥の幕で集める',weak:'弱く曲げる'}];
const film = ['screen','光を受ける幕',{ready:'据え付ける',off:'取り外す'}];
const lensCases = {fit:6, weak:12};
function traceLens(lens,screen) {
  const focal = lensCases[lens], distance = 6, heights = [-2,0,2];
  const atWall = heights.map(height=>height*(1-distance/focal));
  return {atWall,spot:atWall.at(-1)-atWall[0],screen};
}
function eyePicture(lens,screen) {
  const trace = traceLens(lens,screen);
  return picture('左から来た光が曲がり、右の幕に届く。幕を外した場合は右の縦線を消す',ctx=>{
    line(ctx,[[112,22],[112,146]],ink);
    if(trace.screen==='ready')line(ctx,[[270,22],[270,146]],ink);
    trace.atWall.forEach((height,i)=>{
      const y=85+(i-1)*35;
      line(ctx,[[16,y],[112,y],[270,85+height*17.5]],orange);
    });
    ctx.fillStyle=ink;
    ctx.fillText('曲げる所',83,160);
    if(trace.screen==='ready')ctx.fillText('受ける幕',241,160);
  });
}
const rgb = {
  red:[255,0,0],
  blue:[0,0,255],
  cream:[255,247,217],
  night:[29,34,47],
  pale:[145,145,145],
};
const rgbCss = color => 'rgb('+rgb[color].join(',')+')';
const light = color => relativeLuminance(rgb[color]);
function contrast(fg,bg) {
  const values = [light(fg),light(bg)];
  return (Math.max(...values)+.05)/(Math.min(...values)+.05);
}
const board = ['board','掲示の背景',{cream:'薄い紙',night:'夜色の板'}];
function wordPicture(mark,board,size) {
  return picture('同じ「橋」の印を、選んだ色と大きさで描く',ctx=>{
    ctx.fillStyle=rgbCss(board);
    ctx.fillRect(20,12,280,151);
    ctx.fillStyle=rgbCss(mark);
    ctx.textAlign='center';
    ctx.font=(size==='large' ? 66 : 30)+'px sans-serif';
    ctx.fillText('橋',160,108);
  });
}
const seeing = changingConditions([
  measurement('夕暮れの掲示を作る前に、目をまねた箱で光の行方を調べます。光を曲げる仕掛けを替え、奥の幕に集まる光の幅を見よう。幕を外すと、光を受けた知らせはどうなるかな。',
    [lens,film],({lens,screen})=>{
      const trace=traceLens(lens,screen);
      return [['幕の位置での光の幅',trace.spot+'目盛り'],
        ['光を受けた知らせ',screen==='off'?'幕がなく知らせは出ない':trace.spot===0?'中央に集まった':'左右に広がった']];
    },[{lens:'fit',screen:'ready'},{lens:'weak',screen:'ready'},{lens:'fit',screen:'off'}],({lens,screen})=>eyePicture(lens,screen)),
  measurement('「橋」の字を、薄い紙と夜色の板に描きます。同じ灰色の字を、小さく描いた場合と大きくした場合で見比べよう。大きさを変えたとき、背景との明暗の比も変わるかな。',
    [board,['size','橋の字',{small:'小さく描く',large:'大きく描く'}]],
    ({board,size})=>[['字の目盛り',size==='large'?66:30],['字と背景の明暗の比',number(contrast('pale',board))+'対1']],
    [{board:'cream',size:'small'},{board:'cream',size:'large'},{board:'night',size:'large'}],
    ({board,size})=>wordPicture('pale',board,size)),
  measurement('今度は赤と青の字です。白を1とした明るさの目安と、実際に使う板との明暗の比を比べよう。薄い紙と夜色の板では、どちらの色の差が大きいかな。',
    [['mark','字の色',{red:'赤い墨',blue:'青い墨'}],board],
    ({mark,board})=>[['白を1とした字の明るさ',number(light(mark),4)],['字と背景の明暗の比',number(contrast(mark,board))+'対1']],
    [{mark:'red',board:'cream'},{mark:'blue',board:'cream'},{mark:'red',board:'night'},{mark:'blue',board:'night'}],
    ({mark,board})=>wordPicture(mark,board,'large')),
]);

const daily = [46,43,48,50];
const stores = [['西の倉',48],['東の倉',50]];
const purpose = ['purpose','掲示を読む相手',{worker:'在庫を調べる係',neighbor:'受け取りに来る住民',festival:'祭りで見に来た人'}];
function storagePicture(start) {
  return picture('西の倉48箱、東の倉50箱。棒は'+start+'から始まる',ctx=>{
    const scale = value => (value-start)/(55-start);
    stores.forEach(([name,value],i)=>{
      const y=36+i*58;
      ctx.fillStyle=ink;
      ctx.fillText(name,10,y+15);
      ctx.fillRect(76,y,197*scale(value),22);
      ctx.fillText(String(value),83+197*scale(value),y+16);
    });
    line(ctx,[[76,145],[273,145]],ink);
    ctx.fillStyle=ink;
    ctx.fillText(String(start),73,163);
    ctx.fillText('55箱',260,163);
  });
}
function stockHistory(ornate) {
  return picture('四日の在庫は46、43、48、50箱。二日目が最も少ない',ctx=>{
    const points=daily.map((value,i)=>[40+i*75,137-(value-38)*8]);
    line(ctx,points,ornate?orange:ink);
    ctx.fillStyle=ink;
    points.forEach(([x,y],i)=>{
      ctx.fillRect(x-3,y-3,6,6);
      ctx.fillText(String(daily[i]),x-8,y-12);
      ctx.fillText(String(i+1)+'日目',x-14,157);
    });
  });
}
function testTrial(order) {
  // Two fictitious pairs of readers with the same abilities. Second reading is faster.
  const attempts = [
    {full:14,cut:16,fullRight:true,cutRight:false},
    {full:12,cut:12,fullRight:true,cutRight:true},
    {full:14,cut:16,fullRight:true,cutRight:false},
    {full:12,cut:12,fullRight:true,cutRight:true},
  ];
  const pairs = attempts.map((row,i)=>({row,cutFirst:order==='balanced'&&i>=2}));
  return ['full','cut'].map(view=>{
    const time = pairs.reduce((total,{row,cutFirst})=>total+row[view]-(cutFirst===(view==='full')?4:0),0)/pairs.length;
    const correct = pairs.filter(({row})=>row[view+'Right']).length;
    return [view==='full'?'0からの図':'45からの図',correct+' / '+pairs.length+'人が正答、平均'+time+'拍'];
  });
}
const trialOrder = ['order','図を読む順',{same:'全員が同じ順',balanced:'半数は逆の順'}];
const reports = changingConditions([
  measurement('倉の係は箱が少ない日、住民は東西の箱の差、祭りの来客は最近の変化を知りたいそうです。読む人を選ぶと、その人に渡す掲示が描かれます。どの数が読めるか確かめよう。',
    [purpose],({purpose})=>purpose==='neighbor' ? [['箱の数','西48箱、東50箱'],['箱の差',Math.abs(stores[0][1]-stores[1][1])+'箱']] :
      [['各日の箱の数',daily.join('、')],purpose==='worker' ? ['一番少ない日',daily.indexOf(Math.min(...daily))+1+'日目'] :
        ['最初の日からの変化',(daily.at(-1)-daily[0])+'箱増えた']],
    [{purpose:'worker'},{purpose:'neighbor'},{purpose:'festival'}],({purpose})=>purpose==='neighbor'?storagePicture(0):stockHistory(purpose==='festival')),
  measurement('西には48箱、東には50箱あります。棒の始まりを0か45にして描こう。倉の箱の比と、図で伸びている部分の長さの比を見比べます。箱そのものは動かしません。',
    [['start','棒が始まる目盛り',{0:'0から',45:'45から'}]],
    ({start})=>{const lengths=stores.map(([,value])=>value-Number(start));return [['示す箱の数','西48箱、東50箱'],['棒の長さ',lengths.join('と')],
      ['東の棒は西の何倍か',number(lengths[1]/lengths[0])+'倍']];},
    [{start:0},{start:45}],({start})=>storagePicture(start)),
  measurement('四人の読み手を想定した練習をします。同じ「西と東は何箱違うか」という問いを二枚の図で読みます。同じ問いを二度読むと、慣れて二度目が4拍早くなるとします。全員が同じ順の場合と、半数が逆の順の場合で、正答数と時間を集計しよう。',
    [trialOrder],({order})=>testTrial(order),[{order:'same'},{order:'balanced'}]),
  measurement('読み手に渡す報告を作ります。箱の差を読んだ試験の結果と、箱が減った日を探す報告の両方を開こう。試したことと、次に試すことを分けて書きます。',
    [['task','報告に書く問い',{difference:'東西の箱の差',trend:'箱が少ない日'}]],
    ({task})=>task==='difference'?[['試した問い','東西の箱の差'],...testTrial('balanced')]:
      [['試した問い','この問いの試験はまだない'],['次に出す問い','同じ日数の記録から、箱が最も少ない日を探す']],
    [{task:'difference'},{task:'trend'}]),
]);

export const workshopLightAndReadingExperiments = {
  'workshop-follow-light-through-the-eye-and-compare-color-luminance': seeing,
  'workshop-check-what-a-graph-shows-and-plan-a-test-with-its-readers': reports,
};
