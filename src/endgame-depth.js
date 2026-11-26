const pair=[{id:'near',name:'青の灯り',depth:2,cell:0},{id:'far',name:'赤の灯り',depth:5,cell:0}];
const ties=[{id:'blue',name:'青の灯り',depth:2,cell:0},{id:'red',name:'赤の灯り',depth:2,cell:0}];
export const depthCases={
 painter:[{fragments:pair,order:['near','far']},{fragments:pair,order:['far','near']}],
 buffer:[{fragments:pair,order:['near','far']},{fragments:pair,order:['far','near']}],
 equal:[{fragments:ties,order:['blue','red']},{fragments:ties,order:['red','blue']},{fragments:[{id:'blue',name:'青の灯り',depth:4,cell:0},{id:'red',name:'赤の灯り',depth:3,cell:1},{id:'gold',name:'金の灯り',depth:2,cell:0}],order:['blue','red','gold']}]
};
export const crossingDepths=[{blue:3,red:5},{blue:6,red:2}];
export const visibilityQuestions=[
 {title:'面全体を一つの順番で描ける？',
  prompt:'面を分割せず、面全体を一度ずつ塗ります。両方の画素で正しく手前の色を残せる描画順はどれですか？',
  options:[['blue-first','青を描いてから赤'],['red-first','赤を描いてから青'],['neither','どちらの順でも片方の画素が合わない']],
  answer:'neither',review:'画素によって手前の面が違います。面を丸ごと奥から手前へ並べるだけでは、このように前後が入れ替わる例を描けません。'},
 {title:'ラスタライズした画素を深度で判定する',
  prompt:'２枚の面を画面へ投影し、各画素を覆う部分を求めました。深度バッファは各画素に最も小さい深さを残します。このとき見える色はどれですか？',
  options:[['red-red','画素１は赤、画素２も赤'],['blue-red','画素１は青、画素２は赤'],['red-blue','画素１は赤、画素２は青']],
  answer:crossingDepths.map(({blue,red})=>blue<red?'blue':'red').join('-'),
  review:'投影して各面が覆う画素を見つけ、画素ごとに手前の面を残します。この例では青と赤が一つずつ残ります。'},
 {title:'画素から伸ばしたレイで最初に当たる面を選ぶ',
  prompt:'今度は画素２を通るレイをカメラから伸ばします。この模型では、レイが赤に当たる距離は２、青に当たる距離は６です。どの面が見えますか？',
  options:[['blue','青の面'],['red','赤の面'],['both','両方の面']],
  answer:'red',review:'レイトレーシングでは、カメラから伸ばしたレイと各面の交点を調べ、最も近い交点を選びます。この例では距離２の赤が見えます。'},
 {title:'二つの方法が何から調べ始めるか比べる',
  prompt:'この場面では二つの方法で同じ色が見えました。可視性を調べるとき、どこから始めるかの組み合わせはどれですか？',
  options:[['project-ray','ラスタライズは面を投影し、レイトレーシングは画素を通るレイを伸ばす'],['ray-project','ラスタライズはレイを伸ばし、レイトレーシングは面を投影する']],
  answer:'project-ray',review:'ラスタライズは面が覆う画素を、レイトレーシングは画素を通るレイが当たる面を調べます。どちらも不透明な面なら手前を選べます。'}
];
export function replayDepth(kind,history){
 const cases=depthCases[kind];if(!cases||!Array.isArray(history))return null;let scene=0,drawn=[],pixels=[null,null],results=[];
 for(const action of history){const c=cases[scene];if(typeof action!=='string')return null;
  if(!c){
   const question=kind==='equal'?visibilityQuestions[scene-cases.length]:null;
   if(!question||action!==`visibility:${question.answer}`)return null;
   scene++;
   continue;
  }
  if(action==='reset'){drawn=[];pixels=[null,null];continue;}
  if(action.startsWith('draw:')){const id=action.slice(5),fragment=c.fragments.find(x=>x.id===id);if(!fragment||drawn.includes(id)||c.order[drawn.length]!==id)return null;drawn.push(id);const old=pixels[fragment.cell];if(kind==='painter'||old===null||fragment.depth<old.depth)pixels[fragment.cell]={id,name:fragment.name,depth:fragment.depth};continue;}
  if(action==='check'&&drawn.length===c.order.length){results.push(pixels.map(x=>x?{...x}:null));scene++;drawn=[];pixels=[null,null];continue;}
  return null;
 }
 return {scene,drawn,pixels,results,done:scene===cases.length+(kind==='equal'?visibilityQuestions.length:0)};
}
