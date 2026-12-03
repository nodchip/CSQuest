import {groverReplay} from './grover-search.js';
import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const readable=value=>Number(value.toFixed(6));
const percentage=value=>Number((100*value).toFixed(2))+'%';
const roomSize=512,divisor=21;
function powers(base){
  const numbers=[1];
  for(let i=1;i<roomSize;i++)numbers.push(numbers.at(-1)*base%divisor);
  return numbers;
}
function roomProbability(bits,index,only=null){
  const groups=new Map();
  for(const [i,value] of bits.entries()){
    if(only!==null&&i!==only)continue;
    const theta=2*Math.PI*i*index/roomSize,[re,im]=groups.get(value)??[0,0];
    groups.set(value,[re+Math.cos(theta),im-Math.sin(theta)]);
  }
  return [...groups.values()].reduce((sum,[re,im])=>sum+re*re+im*im,0)/(only===null?roomSize**2:roomSize);
}
const mirrorKeys={'0':'0番','85':'85番','171':'171番','256':'256番'};
const estimates={0:[0,1],85:[1,6],171:[1,3],256:[1,2]};
const walkOrder=measurement('五百十二枚の札を鏡の前に置きます。初めに札を一枚だけ残した場合と、余りの同じ札を合わせた場合で、後ろの鏡の光り方はどう違うかな。',
  [['mode','鏡に入れる札',{single:'最初の札一枚だけ',all:'余りを調べた五百十二枚'}],['sample','光を見る番号',{'0':mirrorKeys[0],'85':mirrorKeys[85]}]],({mode,sample})=>{
    const bits=powers(2);
    const only=mode==='single'?0:null;
    return [['最初に残した札',only===null?roomSize:1],['選んだ鏡の出やすさ',percentage(roomProbability(bits,Number(sample),only))]];
  },[{mode:'single',sample:0},{mode:'all',sample:0},{mode:'all',sample:85}]);
const readOrder=measurement('光った番号を五百十二で割り、近い分数を探した帳面があります。分母をそのまま答えにせず、その回数だけ数を重ねて余りが戻るか試そう。',
  [['sample','光った鏡',mirrorKeys]],({sample})=>{
    const bits=powers(2),[numerator,denominator]=estimates[sample];
    return [['その鏡に出る割合',percentage(roomProbability(bits,Number(sample)))],['近い分数',numerator+'/'+denominator],['余り',bits[denominator]],
      ['使える間隔',bits[denominator]===1?'確かめられた':'別の記録を使う']];
  },Object.keys(mirrorKeys).map(sample=>({sample})));
function greatest(a,b){
  while(b)[a,b]=[b,a%b];
  return a;
}
const finishOrder=measurement('二十一個の箱を同じ大きさの組に分けたいんだ。光から得た間隔6を半分にして数を重ねたら8が出たよ。8、その一つ前、一つ後を二十一と比べよう。',
  [['neighbor','二十一と共通の組を探す数',{'7':'8の一つ前','8':'8そのもの','9':'8の一つ後'}]],({neighbor})=>{
    const count=greatest(divisor,Number(neighbor));
    return [['両方を同じ数で分ける組',count],['二十一を分けた組の数',divisor/count]];
  },[7,8,9].map(neighbor=>({neighbor})));
const retryOrder=measurement('数を重ねるときの初めの印を替えます。余りが1に戻る最初の回を見て、半分に分ける作業ができるか判定しよう。',
  [['base','重ねる印',{'2':'2','4':'4'}]],({base})=>{
    const bits=powers(Number(base)),period=bits.findIndex((value,i)=>i>0&&value===1);
    return [['余りが1へ戻る最初の回',period],['次にすること',period%2?'別の印で試す':'ちょうど半分の回を調べる']];
  },[{base:2},{base:4}]);

const groverProgress={start:[],mark:['oracle'],spread:['oracle','diffuse']};
const groverStages={start:'四つを等しく照らす',mark:'印がある棚の向きを逆にする',spread:'平均を挟んで向きを変える'};
const testShelves=measurement('四つの棚に同じ強さで光を当てます。印がある棚だけ向きを逆にしてから、全体の平均を中心に向きを変え、光がどこに集まるか見てね。',
  [['step','光の動かし方',groverStages]],({step})=>{
    const result=groverReplay('00',groverProgress[step]);
    return [['印のある棚の光の強さ',readable(result.amplitudes[0])],['当たりが出る割合',percentage(result.probabilities[0])]];
  },Object.keys(groverStages).map(step=>({step})));
const shelfCases={few:[16,1],many:[16,4],wide:[64,4]};
const shelfLabels={few:'十六棚に印一つ',many:'十六棚に印四つ',wide:'六十四棚に印四つ'};
function shelfAmp(which,rounds){
  const [size,marked]=shelfCases[which];
  let amplitudes=Array(size).fill(1/Math.sqrt(size));
  for(let iter=0;iter<rounds;iter++){
    const flipped=amplitudes.map((x,i)=>i<marked?-x:x);
    const mean=flipped.reduce((a,b)=>a+b,0)/size;
    amplitudes=flipped.map(x=>2*mean-x);
  }
  return amplitudes.map(x=>x*x);
}
const roundLabels={0:'まだ向きを変えない',1:'一回',2:'二回',3:'三回',4:'四回'};
const traceShelves=({shelf})=>workshopCanvasPicture('繰り返し回数ごとの当たる割合',ctx=>{
  const marked=shelfCases[shelf][1];
  for(let i=0;i<=4;i++){
    const probability=shelfAmp(shelf,i).slice(0,marked).reduce((a,b)=>a+b,0);
    ctx.fillStyle='#60716c';ctx.fillRect(43+53*i,100-80*probability,26,80*probability);
    ctx.fillStyle='#263b2a';ctx.font='11px sans-serif';ctx.fillText(i+'回',43+53*i,117);
  }
});
const loopShelves=measurement('棚と印の数を替え、向きを合わせる作業を何回するか決めます。多く繰り返すと、いちばんよく当たる回を通り過ぎることもあるよ。',
  [['shelf','棚の並び',shelfLabels],['round','向きを合わせる回数',roundLabels]],({shelf,round})=>{
    const total=shelfAmp(shelf,Number(round)).slice(0,shelfCases[shelf][1]).reduce((a,b)=>a+b,0);
    return [['どれかの印が見つかる割合',percentage(total)]];
  },[{shelf:'few',round:0},{shelf:'few',round:3},{shelf:'few',round:4},{shelf:'many',round:1},{shelf:'wide',round:3}],traceShelves);
const seeShelf=measurement('光が止まった棚に、印があるか最後に札を開いて確かめよう。外れが出る場合もあるので、札を開く手間と向きを変える手間を両方数えてね。',
  [['sample','使う見本の観測記録',{hit:'一番目の光が残った記録',miss:'十五番目の光が残った記録'}]],({sample})=>{
    const index=sample==='hit'?0:14;
    const probability=shelfAmp('few',3)[index];
    return [['その棚が出る割合',percentage(probability)],['開いた札',index===0?'当たりの印':'外れの札'],['調べた回数','向きを変える三回と、札を開く一回']];
  },[{sample:'hit'},{sample:'miss'}]);

const workshops={cold:'冷やした板',cage:'浮かべた粒',neutral:'細い光で留めた粒',spin:'向きを変えられる小さな石',light:'一つずつ通す光'};
const instrument={wave:'波で合図を送る器',ray:'細い光を当てる器',spark:'力で向きを変える器',pane:'光の向きを分けるガラス'};
const sensors={echo:'戻る波を読む',glow:'粒が返す光を読む',load:'力の変化を読む',arrival:'届いた光を読む'};
const devices={cold:['wave','echo'],cage:['ray','glow'],neutral:['ray','glow'],spin:['spark','load'],light:['pane','arrival']};
const deviceLight=measurement('五つの作業台はどれも二つの状態を作れます。どうやって合図を送り、何を読めばどちらの状態か分かるか、台の道具を一つずつ合わせよう。',
  [['room','用意する台',workshops],['tool','合図の器',instrument]],({room,tool})=>{
    const matched=devices[room][0]===tool;
    return [['台の様子',matched?'指図どおりに動いた':'この器では動かなかった'],
      ['読める合図',matched?sensors[devices[room][1]]:'まだ読めない']];
  },Object.entries(devices).map(([room,[tool]])=>({room,tool})));
const readDevice=measurement('用意できた台で0と1を読みます。光が届かなかったときだけは、0と書かずに未着の欄へ記してね。',
  [['room','使う台',workshops],['read','読み取り方',sensors],['signal','届いた結果',{zero:'最初の合図が届いた',one:'次の合図が届いた',lost:'合図が届かなかった'}]],({room,read,signal})=>{
    const valid=read===devices[room][1];
    return [['帳面に書く印',!valid?'合う道具が要る':signal==='lost'?'まだ届いていない':signal==='one'?1:0]];
  },[{room:'cold',read:'echo',signal:'zero'},{room:'cage',read:'glow',signal:'one'},
    {room:'neutral',read:'glow',signal:'zero'},{room:'spin',read:'load',signal:'one'},
    {room:'light',read:'arrival',signal:'lost'}]);
const countDevice=measurement('用意した印0を200回、印1を200回、同じ台で読みます。間違って反対に出た数を、二つの印で別々に、届かなかった数も別に記録しよう。',
  [['prepared','用意した印',{'0':'0','1':'1'}],['loss','試す条件',{good:'全部届いた記録',lost:'一部が届かなかった記録'}]],({prepared,loss})=>{
    const errors=prepared==='0'?20:30;
    const missing=loss==='lost'?10:0;
    const readings=Array(200-errors-missing).fill(Number(prepared)).concat(Array(errors).fill(1-Number(prepared)),Array(missing).fill(null));
    const detected=readings.filter(value=>value!==null).length;
    return [['届かなかった数',missing],['反対の印を読んだ数',errors],['届いた印で反対を出した割合',percentage(errors/detected)]];
  },[{prepared:0,loss:'good'},{prepared:1,loss:'good'},{prepared:1,loss:'lost'}]);

const delayChoices={close:'そばで決める',line:'向こうの列に並んでから決める'};
const controlTime=measurement('最初に二つの印を読むのに六刻、考えるのに三刻、門を動かすのに二刻使います。待ちがある台とない台で、十二刻の約束に間に合うかを確かめよう。',
  [['place','考える場所',delayChoices]],({place})=>{
    const waiting=place==='line'?4:0;
    const total=6+waiting+3+2;
    return [['列で待つ刻',waiting],['門を通すまでの刻',total],['十二刻の約束',total<=12?'間に合った':'過ぎた']];
  },[{place:'close'},{place:'line'}]);
const calibrate=measurement('印0を1と読むことも、印1を0と読むこともあります。二方向の読み違えを使い、二百件のうち百十件が1だった記録を見直そう。',
  [['method','記録の読み方',{raw:'帳面の割合を読む',calibrated:'二方向の読み違えを数える',changed:'読み違えが増えた道具で見直す'}]],({method})=>{
    const observed=110/200;
    if(method==='raw')return [['帳面で1になった割合',percentage(observed)]];
    const zeroAsOne=method==='changed'?.2:.1,oneAsZero=.15;
    return [['帳面で1になった割合',percentage(observed)],['元の印に1が含まれる割合の見込み',percentage((observed-zeroAsOne)/(1-zeroAsOne-oneAsZero))]];
  },[{method:'raw'},{method:'calibrated'},{method:'changed'}]);
const flipPatterns={clean:'どこも変わらない',l:'左だけ変わる',m:'中央だけ変わる',r:'右だけ変わる',two:'左と中央が変わる'};
const trailPatterns={clean:[0,0,0],l:[1,0,0],m:[0,1,0],r:[0,0,1],two:[1,1,0]};
function repairLight(error){
  const current=trailPatterns[error].slice();
  const parity=(current[0]^current[1])+''+(current[1]^current[2]);
  const slot={10:0,11:1,'01':2}[parity];
  if(slot!==undefined)current[slot]^=1;
  return [['二つの見張りの印',parity],['直そうとした場所',slot===undefined?'なし':['左','中央','右'][slot]],
    ['最後の三つの印',current.join('')],['元の三つの印と照合',current.every(v=>v===0)?'同じ':'違う']];
}
const restoreFlips=measurement('三つの灯りは最初は同じ印です。中身そのものをのぞかず、隣と違うかだけ知らせる見張りを二つ置きます。印が一つ変わった場合と、二つ変わった場合を試そう。',
  [['error','途中で変わった場所',flipPatterns]],({error})=>repairLight(error),Object.keys(flipPatterns).map(error=>({error})));
const longerLight=measurement('灯りが五回に一回のように印を変えたら、同じ仕掛けではどうなるかな。いつもの少ない変化と、何度も確かめる場合を比べて、二つ以上が変わる場面を数えよう。',
  [['chance','一つの灯りが変わる割合',{'0.05':'5%','0.2':'20%'}],['epochs','三つを調べる回数',{'1':'一回','5':'五回'}]],({chance,epochs})=>{
    const rate=Number(chance);
    const fail=3*rate*rate*(1-rate)+rate**3;
    const extended=1-(1-fail)**Number(epochs);
    return [['一回で二つ以上が変わる割合',percentage(fail)],
      ['調べた間に二つ以上が変わる回を含む割合',percentage(extended)]];
  },[{chance:.05,epochs:1},{chance:.2,epochs:1},{chance:.05,epochs:5}]);

export const workshopSearchAndCorrections={
  'workshop-build-a-period-trial-for-the-boxes':changingConditions([walkOrder,readOrder,finishOrder,retryOrder]),
  'workshop-make-the-marked-shelves-easier-to-find':changingConditions([testShelves,loopShelves,seeShelf]),
  'workshop-match-the-qubit-to-the-signal-it-leaves':changingConditions([deviceLight,readDevice,countDevice]),
  'workshop-read-the-two-checks-before-correcting-the-light':changingConditions([controlTime,calibrate,restoreFlips,longerLight]),
};
