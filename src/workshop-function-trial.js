export const workshopFunctionCards=[
 '差が0より小さければ、0に直す',
 '必要な本数から、今ある本数を引く',
 '差を、足りない本数として知らせる',
 '今ある本数から、必要な本数を引く',
 '必要な本数をそのまま知らせる',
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
