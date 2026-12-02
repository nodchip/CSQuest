import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const venues={plaza:'明るい広場',shade:'日陰の道',empty:'人が渡らない道'};
const dials=[['setting','荷車の見張り方',{original:'もとの仕掛け',cautious:'早めに止まる仕掛け'}]];
const fields=[['place','試す場所',venues],...dials];
const readings={
  plaza:[...Array(2).fill(1),...Array(98).fill(4)],
  shade:[1,2,2,2,2,...Array(15).fill(4)],
  empty:[...Array(44).fill(1),...Array(5).fill(2),4],
};
function inspect({place,setting}){
  const samples=readings[place];
  const cutoff=setting==='original'?3:2;
  const stops=samples.filter(score=>score>=cutoff).length;
  return {size:samples.length,errors:place==='empty'?stops:samples.length-stops};
}
function tally(row){
  const {errors,size}=inspect(row);
  return [['試した回数',size],[row.place==='empty'?'不要な停止':'横断の見落とし',errors+' / '+size+'回（'+(100*errors/size)+'％）']];
}
function drawTrial(row){
  const {size,errors}=inspect(row);
  return picture('試した回数と見落とし、または不要な停止の割合',ctx=>{
    ctx.fillStyle='#c6dccd';ctx.fillRect(27,60,266,37);
    ctx.fillStyle='#a25f43';ctx.fillRect(27,60,266*errors/size,37);
    ctx.fillStyle='#29463d';
    ctx.fillText(venues[row.place],27,42);
    ctx.fillText(errors+' / '+size+'回',27,136);
  });
}
const first=measurement('横断する人を見つけると、荷車は止まります。同じ仕掛けで広場と日陰を調べ、渡った人数に対して何回見落としたか比べよう。',
  [['place','試す場所',{plaza:venues.plaza,shade:venues.shade}]],
  row=>tally({...row,setting:'original'}),[{place:'plaza'},{place:'shade'}],
  row=>drawTrial({...row,setting:'original'}));
const notice=measurement('住民向けの立て札を作ろう。見落としの件数だけを書く場合と、試した場所、全体の回数、再試験と連絡先も書く場合を並べてみよう。',
  [['numbers','立て札に書く数',{counts:'見落としの件数',rates:'場所ごとの回数と割合'}],
    ['plan','これからのこと',{none:'試したことだけ書く',follow:'日陰での対応と連絡先も書く'}]],
  row=>{
    const text=['plaza','shade'].map(place=>{
      const {errors,size}=inspect({place,setting:'original'});
      return venues[place]+' '+(row.numbers==='counts'?errors+'件':errors+' / '+size+'回（'+100*errors/size+'％）');
    }).join('、');
    const plan=row.plan==='follow'?'日陰の運行は保留。工房が再試験し、市場の受付で連絡を受ける':'再試験と連絡先の記載なし';
    return [['結果の立て札',text],['案内',plan]];
  },
  [{numbers:'counts',plan:'none'},{numbers:'rates',plan:'none'},{numbers:'rates',plan:'follow'}]);
const crossing=changingConditions([first,notice]);

const compare=measurement('前に使った見張りと、早めに止まる見張りを、同じ場面で試します。広場と日陰では横断の見落とし、人が渡らない道では止まりすぎにも注目しよう。',
  fields,tally,[{place:'plaza',setting:'original'},{place:'plaza',setting:'cautious'},
    {place:'shade',setting:'original'},{place:'shade',setting:'cautious'},
    {place:'empty',setting:'original'},{place:'empty',setting:'cautious'}],drawTrial);
const notes={workshop:{label:'市場の荷車の試験',tested:'広場、日陰、人が渡らない道'},
  academy:{label:'学院の仕分け人形の記録',tested:'決まった言葉と絵札で、箱を選ぶ仕事'}};
const audience=measurement('学院の人形は、言葉に合う絵札の箱を選ぶ仕掛けです。札の絵によって選ばれる割合に違いがあったそうです。学院と工房の帳面から、どの仕事や場所の話まで書けるか確かめよう。',
  [['record','読む帳面',{academy:notes.academy.label,workshop:notes.workshop.label}],
    ['claim','確かめる話',{market:'市場の荷車の見落とし',sort:'絵札で箱を選ぶ仕分け',all:'どんな場所でも使えるか'}]],
  row=>{
    const confirmed=(row.record==='academy'&&row.claim==='sort')||(row.record==='workshop'&&row.claim==='market');
    return [['帳面で試したこと',notes[row.record].tested],
      ['確かめられる範囲',confirmed?'この試験で使った条件の結果が分かる':'この帳面だけでは答えが出ない']];
  },
  [{record:'academy',claim:'market'},{record:'academy',claim:'sort'},{record:'workshop',claim:'market'},{record:'workshop',claim:'all'}]);
const audit=changingConditions([compare,audience]);

export const workshopCrossingExperiments={
  'workshop-measure-crossing-detection-fairness-and-publish-a-useful-explanation':crossing,
  'workshop-compare-condition-specific-robot-tests-and-interpret-a-published-bias-audit':audit,
};
