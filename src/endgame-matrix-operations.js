import {multiplyMatrices} from './matrix-product.js';

const a=[[1,2,0],[0,1,-1]];
const b=[[1,0],[0,1],[1,1]];
export const matrixOperationCases=[
  {op:'add',a,b:[[2,-1,3],[-2,1,1]]},
  {op:'add',a,b},
  {op:'scale',a,factor:-2},
  {op:'transpose',a},
  {op:'multiply',a,b},
  {op:'multiply',a:b,b:a},
  {op:'multiply',a,b:[[2,0],[0,1]]},
];

export const matrixOperationLabels={add:'A + B',scale:'−2 × A',transpose:'A の転置',multiply:'A × B'};

export function matrixOperationResult({op,a,b,factor}){
  switch(op){
    case 'add':
      if(a.length!==b.length||a[0].length!==b[0].length)return null;
      return a.map((row,i)=>row.map((value,j)=>value+b[i][j]));
    case 'scale':
      return a.map(row=>row.map(value=>value===0?0:value*factor));
    case 'transpose':
      return a[0].map((_,j)=>a.map(row=>row[j]));
    case 'multiply':
      return multiplyMatrices(a,b);
    default:
      throw new RangeError('未知の演算です。');
  }
}

export const matrixShape=result=>result?`${result.length}x${result[0].length}`:'none';
const maxActions=matrixOperationCases.reduce((sum,task)=>sum+1+(matrixOperationResult(task)?.flat().length??0),0);

export function replayMatrixOperations(history){
  if(!Array.isArray(history)||history.length>maxActions)return null;
  let scene=0,cell=null;
  for(const action of history){
    const task=matrixOperationCases[scene];
    if(!task)return null;
    const result=matrixOperationResult(task);
    if(cell===null){
      if(action!==`shape:${matrixShape(result)}`)return null;
      if(result)cell=0;
      else scene++;
    }else{
      const entries=result.flat();
      if(action!==`cell:${entries[cell]}`)return null;
      cell++;
      if(cell===entries.length){
        scene++;
        cell=null;
      }
    }
  }
  return {scene,cell,done:scene===matrixOperationCases.length};
}
