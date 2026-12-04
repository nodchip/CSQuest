export const gatePolicyCards=[
 '伝令は読むだけ、記録係は読む・書く',
 '本人が確認できた係は、誰でも読む・書く',
 '規則にない役割や操作は拒否する',
 '規則にない役割や操作も許可する',
 '本人確認ができない場合は、確認できるまで止める',
 '本人確認ができない場合は、一時的に許可する',
 '拒否した操作と理由を記録し、帳面の内容は記録しない',
 '拒否した操作と理由は記録しない',
];

const cases=[
 {name:'確認済みの伝令が読む',verified:true,role:'courier',action:'read',allow:true},
 {name:'確認済みの伝令が書く',verified:true,role:'courier',action:'write',allow:false},
 {name:'確認済みの記録係が書く',verified:true,role:'clerk',action:'write',allow:true},
 {name:'役割が未登録の人が読む',verified:true,role:'unassigned',action:'read',allow:false},
 {name:'確認ができないとき、記録係が書く',verified:false,role:'clerk',action:'write',allow:false},
 {name:'確認済みの記録係が権限を変える',verified:true,role:'clerk',action:'grant',allow:false},
];
const rights={courier:['read'],clerk:['read','write']};

function decision(cards,{verified,role,action}){
 if(!verified&&cards.includes(4))return '本人確認ができない';
 if(!Object.hasOwn(rights,role))return cards.includes(2)?'役割の登録がない':null;
 if(!['read','write'].includes(action))return cards.includes(2)?'操作が規則にない':null;
 return cards.includes(1)||rights[role].includes(action)?null:'操作の権限がない';
}

export function runGateLedgerPolicy(cards){
 if([0,2,4,6].some(i=>cards.includes(i)===cards.includes(i+1))){
  return {ok:false,lines:['4つの項目から、門番が守る決まりを一つずつ選んでください。']};
 }
 const tests=cases.map(test=>{
  const reason=decision(cards,test),allowed=reason===null;
  const log=allowed?'':cards.includes(6)?` 記録に「${test.name}・${reason}」を残しました。`:' 拒否を記録していません。';
  return {match:allowed===test.allow,line:`「${test.name}」場合、門番は操作を${allowed?'通しました':'断りました'}。${allowed===test.allow?'':test.allow?'この人は帳面を使えるはずです。':'この操作は通さないでください。'}${log}`};
 });
 return {ok:cards.includes(6)&&tests.every(test=>test.match),lines:tests.map(test=>test.line)};
}
