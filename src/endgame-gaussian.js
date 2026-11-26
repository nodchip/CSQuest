const cases=[
  {name:'三つの荷の補正量',initial:[[0,2,2,8],[1,1,0,3],[1,0,1,5]],
    solutions:['(3, 1, 2)','(2, 1, 3)','(2, 3, 1)'],correct:1},
  {name:'同じ合計を示す報告',initial:[[1,1,0,3],[0,1,1,4],[1,2,1,7]],
    solutions:['(−1 − t, 4 + t, t)','(t, 4 − t, −1 + t)','(−1 + t, 4 − t, t)'],correct:2},
  {name:'合計が食い違う報告',initial:[[1,1,0,3],[0,1,1,4],[1,2,1,8]],solutions:[]},
];

const key=([kind,...args])=>[kind,...args].join(':');

function reduction(initial){
  let rows=initial.map(row=>[...row]),pivot=0;
  const steps=[];
  const apply=(operation,col,position)=>{
    steps.push({rows,operation,col,position});
    const [kind,target,source,factor]=operation;
    rows=rows.map((row,i)=>{
      if(kind==='swap')return i===target?rows[source]:i===source?rows[target]:row;
      if(i!==target)return row;
      if(kind==='divide')return row.map(value=>value/source);
      return row.map((value,j)=>value-factor*rows[source][j]);
    });
  };
  for(let col=0;col<3&&pivot<rows.length;col++){
    const source=rows.findIndex((row,i)=>i>=pivot&&row[col]!==0);
    if(source===-1)continue;
    if(source!==pivot)apply(['swap',pivot,source],col,pivot);
    const value=rows[pivot][col];
    if(value!==1)apply(['divide',pivot,value],col,pivot);
    rows.forEach((row,i)=>{
      if(i!==pivot&&rows[i][col]!==0)apply(['subtract',i,pivot,rows[i][col]],col,pivot);
    });
    pivot++;
  }
  const type=rows.some(row=>row.slice(0,3).every(value=>value===0)&&row[3]!==0)
    ?'none':pivot===3?'one':'many';
  return {steps,rows,type};
}

export const gaussianCases=cases.map(example=>({...example,...reduction(example.initial)}));
const maxActions=gaussianCases.reduce((sum,example)=>sum+example.steps.length+(example.type==='none'?1:2),0);

export function gaussianChoices(step){
  const [kind,a,b,k]=step.operation;
  const choices=kind==='swap'?[step.operation,['swap',a,3-a-b],['divide',a,0]]
    :kind==='divide'?[step.operation,['divide',a,-b],['divide',a,0]]
    :[step.operation,['subtract',a,b,-k],['subtract',b,a,k]];
  const offset=(step.col+a)%choices.length;
  return [...choices.slice(offset),...choices.slice(0,offset)].map(operation=>({value:key(operation),operation}));
}

export function replayGaussian(history){
  if(!Array.isArray(history)||history.length>maxActions)return null;
  let scene=0,step=0,classified=false;
  for(const action of history){
    const example=gaussianCases[scene];
    if(!example)return null;
    if(step<example.steps.length){
      if(action!==key(example.steps[step].operation))return null;
      step++;
    }else if(!classified&&action===`type:${example.type}`){
      if(example.type==='none'){
        scene++;
        step=0;
      }else classified=true;
    }else if(classified&&action===`solution:${example.correct}`){
      scene++;
      step=0;
      classified=false;
    }else return null;
  }
  return {scene,step,classified,done:scene===gaussianCases.length};
}
