import { changingConditions, measurement } from './workshop-measurements.js';
import { execute, meaning, orderVariants, program } from './workshop-lantern-meanings.js';

const layout=measurement('油が二杯以上なら二杯使って点灯し、少なければ待ちます。待つ札と点灯の札を、油を確かめる印の左右に置いて試そう。',
 [['layout','確かめた後の仕事',{reversed:'二杯あったら待つ、足りなければ灯す',ready:'二杯あったら灯す、足りなければ待つ'}],
  ['oil','試しの油の札',{one:'1杯',two:'2杯'}]],
 ({layout,oil})=>{
  const rule=layout==='ready'?program:{...program,then:program.otherwise,otherwise:program.then};
  const initial=oil==='two'?2:1;
  const result=execute(rule,initial);
  return [['二杯あるか',initial>=2?'ある':'足りない'],['係へ届く知らせ',result.events.join('、')],['油の札に残った数',String(result.oil)]];
 },[{layout:'reversed',oil:'one'},{layout:'ready',oil:'one'},{layout:'ready',oil:'two'}]);

const showSteps=measurement('二杯ある台と、一杯の台が来ました。油を読んでから、何を書き、何を知らせるか、巻物の手順に沿って確かめよう。',
 [['oil','最初の油',{one:'1杯',two:'2杯',five:'5杯'}]],
 ({oil})=>{
  const initial={one:1,two:2,five:5}[oil];
  const result=execute(program,initial);
  const turns=[initial>=2?'二杯ある':'二杯に足りない',...(initial>=2?['残りの数 '+result.oil+' を控える']:[]),...result.events.map(event=>'係に「'+event+'」と送る')];
  return [['行った順番',turns.join(' → ')],['終わった時の油',result.oil+'杯']];
 },[{oil:'one'},{oil:'two'},{oil:'five'}]);
const compare=measurement('油を入れた数に対して、最後の数と知らせを控えで先に読みます。そのあと、巻物の手順を動かした結果と照らそう。',
 [['oil','最初の油',{empty:'0杯',two:'2杯',five:'5杯'}]],
 ({oil})=>{
  const initial={empty:0,two:2,five:5}[oil];
  const display=result=>result.oil+'杯、'+result.events.join('、');
  return [['控えの見込み',display(meaning(initial))],['巻物を動かした結果',display(execute(program,initial))]];
 },[{oil:'empty'},{oil:'two'},{oil:'five'}]);

const invariant=measurement('油の数の札に0、5、書き誤った−1の三枚があります。油が本当に0杯以上なら、使った後の札がどうなるか見よう。',
 [['oil','最初の札',{empty:'正しい札 0',five:'正しい札 5',wrong:'書き誤った札 −1'}]],
 ({oil})=>{
  const initial={empty:0,five:5,wrong:-1}[oil],result=execute(program,initial);
  return [['最初の札は0以上か',initial>=0?'はい':'いいえ'],['残った札の数',String(result.oil)],['残った札は0以上か',result.oil>=0?'はい':'いいえ']];
 },[{oil:'empty'},{oil:'five'},{oil:'wrong'}]);
const notices=measurement('二枚の巻物は、3杯から始めてどちらも油が1杯残ります。受け手に届く知らせの順は同じか調べよう。',
 [['order','使う巻物',{first:'点灯を知らせてから確認する巻物',second:'確認してから点灯を知らせる巻物'}]],
 ({order})=>{
  const plan=orderVariants[order==='first'?0:1][1],result=execute(plan,3);
  return [['巻物を使ったあとの油',result.oil+'杯'],['受け手への知らせの順',result.events.join(' → ')]];
 },[{order:'first'},{order:'second'}]);

export const workshopLanternMeaningPlay={
 'workshop-lantern-meanings':changingConditions([layout,showSteps,compare,invariant,notices]),
};
