import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const tabletInputs=['input','最初に読む印',{flower:'花',leaf:'葉'}];
const conditions=['rules','確かめる約束',{all:'最初の印・板どうしのつながり・最後の灯り',noStart:'最初の印は問わない',noEnd:'最後の灯りは問わない'}];
const inputs=['flower','leaf'];
const traceFor=input=>[input,input==='flower'?'花を覚えた':'葉を覚えた',input==='flower'?'点灯':'消灯'];
const traceLabel=marks=>marks.map(mark=>({flower:'花',leaf:'葉'}[mark]??mark)).join(' → ');
const acceptedRecords=({input,rules})=>inputs.map(traceFor).filter(record=>
  (rules==='noStart'||record[0]===input)&&(rules==='noEnd'||record[2]==='点灯'));

const findRecords=measurement('花の印を最初に読むと、三枚目で灯りがつきます。葉ではつきません。記録係は灯りがついた道筋だけを残したいそうです。最初の印や最後の灯りの約束を一つ外すと、どの記録が入るか試そう。',
  [tabletInputs,conditions],
  row=>{
    const records=acceptedRecords(row);
    return [['約束に合う記録',records.length+'件'],['通った記録',records.map(traceLabel).join(' ／ ')||'なし']];
  },
  [{input:'flower',rules:'all'},{input:'leaf',rules:'all'},{input:'leaf',rules:'noStart'},{input:'leaf',rules:'noEnd'}],
  row=>picture('確かめた約束に合う三枚の陶板',ctx=>{
    const [record]=acceptedRecords(row);
    ctx.fillStyle='#274337';
    ctx.fillText(record?'約束に合う陶板を残した':'この約束に合う陶板はない',27,44);
    if(!record)return;
    const labels=[tabletInputs[2][record[0]],record[1],record[2]];
    for(const [i,label] of labels.entries()){
      const x=27+i*98;
      ctx.fillStyle=i===2&&label==='点灯'?'#e0bc7e':'#d9c2ac';
      ctx.fillRect(x,63,81,50);
      ctx.fillStyle='#274337';
      ctx.fillText(label,x+7,92);
    }
  }));

const middleMarks=['mark','二枚目の印',{flower:'花を覚えた',leaf:'葉を覚えた',both:'花と葉を同時に覚えた'}];
const checkBoards=measurement('最初の板には読んだ印、二枚目には覚えた印、三枚目には灯りの様子を刻みます。二枚目を替え、どの約束で記録が止まるか見よう。',
  [tabletInputs,middleMarks],
  ({input,mark})=>{
    const labels=middleMarks[2];
    const one=mark!=='both';
    const follows=one&&mark===input;
    return [['二枚目の刻み',labels[mark]],['一枚に一つの印',one?'守った':'二つの印がある'],
      ['一枚目から二枚目へ',follows?'つながった':'前の板の印と合わない'],
      ['三枚目',follows?traceFor(input)[2]:'記録を止めた']];
  },
  [{input:'flower',mark:'flower'},{input:'flower',mark:'leaf'},{input:'flower',mark:'both'}]);

const countChecks=measurement('読み取り機の見本を大きくします。初めと終わりの確認は一つずつ。隣り合う行を比べるときは、台の場所ごとに一つの確認札を付けます。行や場所を増やして、札の枚数を比べよう。',
  [['rows','行',{3:'3行',5:'5行',9:'9行'}],['width','一行の場所',{2:'2か所',4:'4か所'}]],
  ({rows,width})=>{
    const joins=Number(rows)-1;
    const checks=joins*Number(width);
    return [['隣り合う行の組',joins+'組'],['行の間の確認札',checks+'枚'],['初めと終わりを含む確認札',(checks+2)+'枚']];
  },
  [{rows:3,width:2},{rows:5,width:2},{rows:9,width:4}]);

const routes={
  straight:{input:[1,2,3,4],work:[1,2,2,1,2,1],accept:true},
  first:{input:[1,2,3],work:[1,2,3,2,1],accept:false},
  second:{input:[1,2,3,4],work:[1,2,1,2,1,2,1,2],accept:true},
};
const cells=route=>new Set(route.work).size;
const routeLabels={straight:'決まった道',first:'分かれ道・左',second:'分かれ道・右'};
const countSpace=measurement('機械が読むお手本の帯と、印を書き足す帯を並べました。道順を変えて、書き足す帯のどこに立ち寄ったか見てね。同じ場所に戻ることもあります。',
  [['route','機械が通る道',routeLabels]],
  ({route})=>{
    const {input,work}=routes[route];
    return [['お手本で読んだ場所',input.join(' → ')],['書き足す帯で立ち寄った順',work.join(' → ')],
      ['書き足す帯で使った場所',cells(routes[route])+'か所'],['機械が進んだ回数',work.length+'回']];
  },
  [{route:'straight'},{route:'first'},{route:'second'}],
  ({route})=>picture('二本の帯で機械が立ち寄った場所',ctx=>{
    for(const [row,locations] of [routes[route].input,routes[route].work].entries()){
      const y=48+55*row;
      ctx.fillStyle='#274337';
      ctx.fillText(row?'印を書き足す帯':'お手本の帯',26,y-7);
      for(let index=1;index<=4;index++){
        const x=26+(index-1)*61;
        ctx.fillStyle=locations.includes(index)?(row?'#d7ad78':'#a4c4b0'):'#e8e3d7';
        ctx.fillRect(x,y,51,26);
        ctx.fillStyle='#274337';ctx.fillText(String(index),x+20,y+17);
      }
    }
  }));
const branchSpace=measurement('左と右の道を一つずつ動かし、灯りがつく道を探そう。どちらへ進んでも作業に困らない広さを決めるには、二つを続けて調べてね。',
  [['route','通る道',{first:'左だけ',second:'右だけ',both:'左右を一つずつ'}]],
  ({route})=>{
    const trials=(route==='both'?['first','second']:[route]).map(name=>routes[name]);
    return [['調べた道',trials.length+'本'],['灯り',trials.some(trial=>trial.accept)?'つく道を見つけた':'調べた道ではつかなかった'],
      ['一つの道で使った場所の最大',Math.max(...trials.map(cells))+'か所']];
  },
  [{route:'first'},{route:'second'},{route:'both'}]);

const snapshot=measurement('止めた機械を、別の係が続きから動かします。読み始める場所は二つあり、二枚の作業札にはそれぞれ丸か空欄が入ります。書き残す内容を変えると、同じ控えから復元できる場面はいくつになるかな。',
  [['notes','控えに残す内容',{full:'機械の様子・読む位置・書く位置・作業札',shape:'機械の様子・読む位置・書く位置',positions:'読む位置・書く位置・作業札'}]],
  ({notes})=>{
    const snapshots=[];
    for(const state of ['待つ','進む'])for(const read of [1,2])for(const write of [1,2])
      for(const marks of ['○○','○□','□○','□□'])snapshots.push({state,read,write,marks});
    const original=snapshots[0];
    const keys=Object.keys(original).filter(key=>(notes!=='shape'||key!=='marks')&&(notes!=='positions'||key!=='state'));
    const matches=snapshots.filter(candidate=>keys.every(key=>candidate[key]===original[key]));
    const label=({state,read,write,marks})=>[state,'読む'+read,'書く'+write,marks].join('・');
    return [['止めたとき',label(original)],['控えに合う場面',matches.length+'通り'],['復元できる候補',matches.map(label).join(' ／ ')]];
  },
  [{notes:'shape'},{notes:'positions'},{notes:'full'}]);

export const workshopTabletRecordExperiments={
  'workshop-encode-an-accepting-machine-record-as-conditions':changingConditions([findRecords,checkBoards,countChecks]),
  'workshop-count-work-cells-without-counting-the-read-only-input':changingConditions([countSpace,branchSpace,snapshot]),
};
