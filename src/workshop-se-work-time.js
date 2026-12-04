import { changingConditions, measurement } from './workshop-measurements.js';
import { workshopCanvasPicture } from './workshop-observation-charts-experiments.js';

const waiting = [
 {name:'アオ',arrive:0},{name:'ベニ',arrive:.5},{name:'コハク',arrive:1},{name:'ダイダイ',arrive:1.5},
];
function receive(order, guests, limit) {
 const pending=[...guests], handled=[];
 let time=0;
 while(pending.length) {
  const ready=pending.filter(guest=>guest.arrive<=time);
  if(!ready.length){time=pending[0].arrive;continue;}
  const guest=order==='fifo'?ready[0]:ready.at(-1);
  time+=2;
  if(time>limit)break;
  pending.splice(pending.indexOf(guest),1);
  handled.push({...guest,completed:time});
 }
 return {handled,pending};
}
const until={short:4,full:8};
function queueResult({order,stop='full',size='ordinary'}){
 const guests=size==='busy'?[...waiting,{name:'シロ',arrive:3},{name:'ミドリ',arrive:3.5}]:waiting;
 const limit=until[stop];
 const {handled,pending}=receive(order,guests,limit);
 return [
  ['終わった順',handled.map(guest=>guest.name+' '+guest.completed+'刻').join('、')||'まだいない'],
  ['来てから返事までの長さ',handled.map(guest=>guest.name+' '+(guest.completed-guest.arrive)+'刻').join('、')||'まだ返事がない'],
  ['測る間に受付を終えた人数',handled.length+'人 / '+limit+'刻'],
  ['最後の時点でまだ返事がない人',pending.map(guest=>guest.name).join('、')||'いない'],
 ];
}
function queuePicture({order,stop='full',size='ordinary'}){
 const guests=size==='busy'?[...waiting,{name:'シロ',arrive:3},{name:'ミドリ',arrive:3.5}]:waiting;
 const limit=until[stop], scale=26;
 const {handled}=receive(order,guests,limit);
 return workshopCanvasPicture('窓口へ来た刻から、返事が出るまでの時間',context=>{
  context.fillStyle='#244b46';
  for(let tick=0;tick<=limit;tick+=2)context.fillText(String(tick),95+tick*scale,14);
  for(const [i,guest] of guests.entries()) {
   const entry=handled.find(job=>job.name===guest.name), row=34+i*22;
   context.fillStyle='#244b46';
   context.fillText(guest.name,7,row+5);
   context.fillStyle=entry?'#257262':'#a65c34';
   context.fillRect(95+guest.arrive*scale,row-4,((entry?.completed??limit)-guest.arrive)*scale,7);
  }
 });
}
const orders={fifo:'先に来た人から受け付ける',lifo:'受付の切れ目に、最後に来た人から先に呼ぶ'};
const orderField=['order','呼ばれる順',orders];
const queue=measurement('四人が少しずつ遅れて港へ来ました。受付は一人2刻かかります。次に呼ぶ人を選ぶ決まりを変え、便が出るまでに終わる人数と一人ずつの待ち方を比べよう。',
 [orderField],queueResult,[{order:'fifo'},{order:'lifo'}],queuePicture);
const busy=measurement('舟が着いて二人の旅人も加わりました。途中の4刻と、最初の時から8刻たったところを比べ、終わった数とまだ待つ人を別に見よう。',
 [orderField,['stop','人数を控える時',{short:'最初から4刻',full:'最初から8刻'}],['size','来た旅人',{ordinary:'最初の四人',busy:'最初の四人と、舟で来た二人'}]],
 queueResult,[{order:'fifo',stop:'short',size:'ordinary'},{order:'fifo',stop:'full',size:'busy'},{order:'lifo',stop:'full',size:'busy'}],queuePicture);

function round(value) {return Number(value.toFixed(3));}
const work = measurement('一人で仕分けをすると100刻で、そのうち20刻は仕分ける前の共通の準備です。分担できる仕事を同じ量にするか、人数に合わせて荷を増やすかも決めて、何が速くなったか比べよう。',
 [['hands','働く人数',{one:'1人',four:'4人',eight:'8人'}],
  ['scope','荷の量',{fixed:'一人で仕分けていた分を、そのまま分担する',scale:'人数に合わせて、準備以外の荷を増やす'}]],
 ({hands,scope})=>{
  const workers={one:1,four:4,eight:8}[hands];
  const baseline=scope==='fixed'?100:20+80*workers;
  const elapsed=scope==='fixed'?20+80/workers:100;
  return [['同じ量の荷を一人ですべて分ける時間',baseline+'刻'],
   ['この人数で仕分けを終える時間',elapsed+'刻'],['一人に対する速さ',round(baseline/elapsed)+'倍']];
 },[{hands:'one',scope:'fixed'},{hands:'four',scope:'fixed'},{hands:'eight',scope:'fixed'},
  {hands:'four',scope:'scale'}]);

const modes={fixed:'一人で分けていた荷の量のまま',per:'四倍の荷を、同じ量ずつ各人が担当する'};
const comparisons = measurement('別の班は、一人だと100刻でした。四人にした日で、全体の荷を増やさないと40刻、一人分の荷を保つと125刻で終わりました。何をそろえた比べ方か読み取ろう。',
 [['mode','全体の荷の量',modes]],
 ({mode})=>{
  const time=mode==='fixed'?40:125;
  return [['一人で100刻だった仕事との時間の比',round(100/time)],
   ['この比の意味',mode==='fixed'?'全体の仕事を変えず、2.5倍の速さ':'一人が担当する荷の量は同じ。時間から見た効率は80％']];
 },[{mode:'fixed'},{mode:'per'}]);

export const seWorkTime = {
 'workshop-measure-throughput-and-individual-latency-under-two-queue-orders':changingConditions([queue,busy]),
 'workshop-calculate-fixed-work-and-scaled-work-speedups-and-efficiencies':changingConditions([work,comparisons]),
};
