import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const moves = {left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
const keys = {ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'};
const controls = {left:'左へ',right:'右へ',up:'上へ',down:'下へ',run:'今の位置を記す'};
const target = {x:2,y:1};
const position = ({x,y}) => (x+1)+'列目、'+(y+1)+'行目';
const atFlag = ({x,y}) => x===target.x&&y===target.y;
const conditions = [
  [['旗のマスに着いた位置を記す',atFlag]],
  [['右端でさらに右へ進もうとして記す',s=>s.x===3&&s.last==='right-edge'],
   ['押し続けの合図を送って記す',s=>s.last==='held']],
];
const clamp = value => Math.max(0,Math.min(3,value));
function move(state,action) {
  if(action==='held')return {...state,last:'held'};
  const [dx,dy]=moves[action];
  const x=clamp(state.x+dx),y=clamp(state.y+dy);
  return {...state,x,y,last:x===state.x&&y===state.y?action+'-edge':'move'};
}
const eventDescription = state => state.last==='held'?'押し続けの合図では進まなかった':
  state.last?.endsWith('-edge')?'盤の端なので進まなかった':atFlag(state)?'旗に着いた':'駒を動かした';
function board(state) {
  return picture('左上が１列目、１行目。旗は３列目、２行目',ctx=>{
    for(let y=0;y<4;y++)for(let x=0;x<4;x++){
      ctx.fillStyle=(x+y)%2?'#f5e8cf':'#e4d4b4';
      ctx.fillRect(82+39*x,9+39*y,38,38);
    }
    ctx.fillStyle='#32684d';
    ctx.fillRect(176,53,4,24);
    ctx.fillRect(180,53,14,10);
    ctx.fillStyle='#884223';
    ctx.beginPath();
    ctx.arc(101+39*state.x,28+39*state.y,9,0,2*Math.PI);
    ctx.fill();
  });
}
const missing = (stage,state) => conditions[stage].filter(([label])=>!state.checked.includes(label));
const quest = {
  prompts:[
    '駒を左上から旗まで運ぼう。旗は左から３列目、上から２行目です。操作のボタンに移ったら、矢印キーでも動かせます。',
    '駒を右端まで運び、さらに右へ動かしてみよう。矢印キーを押し続けるか、「押し続けの合図を試す」を押し、動かずに同じマスに残ることも確認します。',
  ],
  controls:stage=>stage===0?controls:{...controls,held:'押し続けの合図を試す'},
  keys,
  repeatKeyAction:stage=>stage===1?'held':undefined,
  start:stage=>({x:stage===0?0:2,y:0,last:null,checked:[]}),
  apply(state,action,stage){
    if(action==='run'){
      const checks=missing(stage,state).filter(([,test])=>test(state)).map(([label])=>label);
      return [{...state,checked:[...state.checked,...checks]},position(state)+'。'+(state.last?eventDescription(state)+'。':'駒はまだ動いていない。')];
    }
    const next=move(state,action);
    return [next,position(next)+'。'+eventDescription(next)+'。'];
  },
  view:state=>[['今の位置',position(state)],['旗の位置',position(target)]],
  pending:(stage,state)=>missing(stage,state).map(([label])=>label),
  complete:(stage,state)=>missing(stage,state).length===0,
  picture:(_,state)=>state.last!==null?board(state):undefined,
};

export const workshopFlagMoves = {
  'workshop-move-a-game-piece-to-the-flag-with-buttons-or-arrow-keys':quest,
};
