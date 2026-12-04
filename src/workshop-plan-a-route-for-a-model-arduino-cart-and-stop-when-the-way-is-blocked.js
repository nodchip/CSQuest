function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const arduinoModelMazeRoute={
 observe:step(["観測、計画、動作の順に確認し、道がなければ止まって知らせる","一度考えた道なら障害が見つかっても最後まで進める","壁と通路を区別せず、到着の方へ直線方向だけを選ぶ"],0,["計画では通れる場所だけを使います。観測や計画が成り立たない場合は進みません。","新しい観測で計画が変わることがあります。","物理的な壁を通れない条件として扱います。"],{caption:"模型の仕事",columns:["部品","役割"],rows:[["床と障害を測る部品","通れると確かめたマス、観測が新しいかを渡す"],["Arduinoを想定する制御部","今の位置から通れる経路を調べ、次の指示を決める"],["車への指示","計画と観測が合えば次の一マスへ。道や状態を確認できなければ停止を伝える"]]}),
 review:step(["7歩で行けた記録があるので、条件が変わっても同じ方へ進む","普通の道では7歩。ふさがれた場合は別の道を調べ、見つからなければ止まる","障害が一つなら、どんな地図にも必ず別の道が残る"],1,["前の条件と、今通れる条件を分けます。","一歩の費用が同じなら、近い場所から調べて最少の歩数を求めます。行き先まで通れる道がないこともあります。","地図のつながりに依存します。"],{caption:"実際に探索した結果",columns:["条件","道順"],rows:[["普通に通れる","(1,1)から(5,2)まで最小7歩"],["(3,3)に障害物","この図では出発から到着への経路がなくなる"],["進む前に再確認","道が残るかと、次に通るマスを調べる"]]}),
};


export const cartMaze=['#######','#S#...#','#.#.#G#','#.....#','#######'];
const cartDirections=[[1,0],[0,1],[-1,0],[0,-1]];

export function traceCartMaze(blocked,start=[1,1],barriers=blocked?['3,3']:[]){
 const queue=[[start]];
 const checked=new Set([start.join(',')]);
 for(let index=0;index<queue.length;index++){
  const path=queue[index];
  const [x,y]=path.at(-1);
  if(x===5&&y===2)return path;
  for(const [dx,dy] of cartDirections){
   const nextX=x+dx;
   const nextY=y+dy;
   const cell=cartMaze[nextY]?.[nextX];
   const key=nextX+','+nextY;
   if(!cell||cell==='#'||checked.has(key)||barriers.includes(key))continue;
   checked.add(key);
   queue.push([...path,[nextX,nextY]]);
  }
 }
 return null;
}
