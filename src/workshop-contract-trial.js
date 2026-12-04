export const workshopContractCards=[
 '注文数は0〜3の整数を受け付ける',
 '注文数は1〜3の整数を受け付ける',
 '成功すると渡した束の数を返す',
 '成功すると残りの在庫数を返す',
 '在庫が足りないときは在庫不足を返し、1束も渡さない',
 '在庫が足りないときは残っている分だけ渡す',
 '成功したときだけ、渡した数を在庫から引く',
 '成功・失敗にかかわらず、注文した数を在庫から引く',
];

const trials=[
 {requested:0,stock:2},
 {requested:3,stock:3},
 {requested:3,stock:1},
 {requested:4,stock:4},
 {requested:1.5,stock:2},
];

function documentedOrder(cards,{requested,stock}){
 if(!Number.isInteger(requested)||requested<(cards.includes(0)?0:1)||requested>3)return {result:'受付範囲外',stock};
 const enough=requested<=stock;
 const remaining=enough||cards.includes(7)?stock-requested:stock;
 if(enough)return {result:`成功（${cards.includes(2)?requested:remaining}束）`,stock:remaining};
 if(cards.includes(5))return {result:`成功（${stock}束）`,stock:0};
 return {result:'在庫不足',stock:remaining};
}

function dispense({requested,stock}){
 if(!Number.isInteger(requested)||requested<0||requested>3)return {result:'受付範囲外',stock};
 if(requested>stock)return {result:'在庫不足',stock};
 return {result:`成功（${requested}束）`,stock:stock-requested};
}

export function runWorkshopContractTrial(cards){
 if([0,2,4,6].some(index=>cards.includes(index)===cards.includes(index+1))){
  return {ok:false,lines:['4つの項目から、説明を一つずつ選んでください。']};
 }
 const results=trials.map(input=>{
  const documented=documentedOrder(cards,input),actual=dispense(input);
  const matches=documented.result===actual.result&&documented.stock===actual.stock;
  const describe=({result,stock})=>`「${result}」と知らせ、在庫は${stock}束になります`;
  return {matches,line:`在庫${input.stock}束で${input.requested}束の注文を受けました。道具は${describe(actual)}。${matches?'説明どおりです。':`選んだ説明では、${describe(documented)}。`}`};
 });
 return {ok:results.every(({matches})=>matches),lines:results.map(({line})=>line)};
}
