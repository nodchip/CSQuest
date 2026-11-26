export const workshopFunctionCards=[
 '差が負なら０にする',
 '必要数から在庫数を引いて、差に入れる',
 '差を返す',
 '在庫数から必要数を引いて、差に入れる',
 '必要数をそのまま返す',
];

export function runWorkshopFunction(cards,needed,inStock){
 let difference=null;
 for(const card of cards){
  switch(card){
   case 0:
    if(difference===null)return null;
    difference=Math.max(0,difference);
    break;
   case 1: difference=needed-inStock;break;
   case 2: return difference;
   case 3: difference=inStock-needed;break;
   case 4: return needed;
   default: return null;
  }
 }
 return null;
}

const cases=[
 {needed:7,inStock:3,expected:4},
 {needed:3,inStock:7,expected:0},
 {needed:4,inStock:4,expected:0},
];

export function workshopFunctionTrials(cards){
 return cases.map(test=>({...test,result:runWorkshopFunction(cards,test.needed,test.inStock)}));
}
