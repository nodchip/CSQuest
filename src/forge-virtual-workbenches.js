import {isolationResult} from './vm-isolation.js';
import {virtualWorks} from './virtual-machines.js';

const pageSize=256;
const guests={
 amber:{
  pages:{2:{frame:1,present:true,writable:true},3:{frame:2,present:true,writable:false},4:{frame:null,present:false,writable:true}},
  hostFrames:{1:5,2:6},
 },
 blue:{
  pages:{2:{frame:1,present:true,writable:true}},
  hostFrames:{1:7},
 },
};

export function translateForgeAddress(guest,address,operation){
 const page=Math.floor(address/pageSize),offset=address%pageSize;
 const mapping=guests[guest]?.pages[page];
 if(!mapping)return {page,offset,status:'unmapped'};
 if(operation==='write'&&!mapping.writable)return {page,offset,status:'protected'};
 if(!mapping.present)return {page,offset,status:'missing'};
 const host=guests[guest].hostFrames[mapping.frame];
 return {status:'available',page,offset,guestFrame:mapping.frame,guestAddress:mapping.frame*pageSize+offset,host,hostAddress:host*pageSize+offset};
}

export const faultSteps=[
 '頁を読み込み、空いた枠へ置く',
 '番地とアクセスの権限を確かめる',
 '同じ命令をやり直す',
 '使う枠を確保し、必要なら古い内容を保存する',
 '頁表を更新し、古い変換の控えを使わないようにする',
];
export const faultAnswer=[1,3,0,4,2];

const faultResults=[
 'この範囲を読む権限があります。対応する頁は記録装置にありました。',
 '物理枠８を使います。枠に残っていた変更は、必要な場合に先に保存します。',
 '記録装置の値15を、確保した枠へ読み込みました。',
 '頁表で物理枠８を使うようにしました。古い変換が残っていれば無効にします。',
 '待っていた命令をやり直し、物理枠８から値15を読みました。',
];

export function forgeFaultSequence(selection){
 let completed=0;
 let rejected=0;
 const lines=[];
 for(const item of selection){
  if(item===faultAnswer[completed]){
   lines.push(faultResults[completed]);
   completed++;
  }else{
   rejected++;
   lines.push('準備が済んでいないため、この操作を進められません。');
  }
 }
 return {
  ok:completed===faultAnswer.length&&rejected===0,
  lines:lines.length?lines:['行う操作を順に選びましょう。'],
 };
}

export const managementCards=[
 '使う番地と物理枠の対応表を持ち、番地を変換する',
 '許したアクセスや共有だけを通し、仕事ごとに記憶を分ける',
 '有効な頁が主記憶にないときに、必要な内容を用意してから続ける',
 '枠を割り当て、必要なら頁を入れ替える',
 '仕事の番地をそのまま物理番地として扱い、対応表を省く',
 'どの仕事も他の仕事と確認なしで同じ物理枠を使う',
];
export const managementAnswer=[0,1,2,3];

export function forgeManagementTrial(selection){
 const chosen=new Set(selection);
 return {
  ok:selection.length===managementAnswer.length&&managementAnswer.every(index=>chosen.has(index)),
  lines:[
   '番地の変換と、アクセスの権限や許した共有は、仕事の使える記憶を決めます。',
   '頁をしまっておく場所や空き枠も管理します。有効な頁が主記憶になければ、OS が用意してから再開できます。',
   '実装の一例では、変換と権限の確認はハードウェア、頁の割当てやフォールト時の処置は OS が担当します。',
  ],
 };
}

function select(choices,answer,describe){
 return {
  choices,answer,
  run(selection){
   if(selection.length!==1||choices[selection[0]]===undefined){
    return {ok:false,lines:['試す札を１枚選びましょう。']};
   }
   return {ok:selection[0]===answer,lines:describe(selection[0])};
  },
 };
}

export const forgeVirtualTrials={
 address:select([
  '同じ仮想番地は両方とも物理番地670を指す',
  'どちらもゲストの物理番地414になり、実際の番地は琥珀の炉1438、青の炉1950になる',
  'どちらも実際の物理番地414に保存される',
 ],1,()=>[
  ...[['琥珀','amber'],['青','blue']].map(([name,guest])=>{
   const {page,offset,guestFrame,guestAddress,host,hostAddress}=translateForgeAddress(guest,670,'read');
   return name+'の炉。仮想頁 '+page+'、頁内 '+offset+'。ゲストの物理枠 '+guestFrame+'、番地 '+guestAddress+
    '。実際の物理枠 '+host+'、番地 '+hostAddress+'。';
  }),
  'ゲストの頁表で仮想番地からゲスト内の物理番地へ進みます。仮想化の層が用意した表で実際の物理番地に変換します。どちらでも頁内の158は同じです。',
 ]),
 protect:select([
  '頁３が主記憶にあるから、書込みの許可もある',
  '頁４が主記憶にないので、その番地は利用を認められていない',
  '頁３への書込みは拒む。頁４は有効なので、読む前に内容を用意する',
 ],2,()=>[
  '頁３は読める設定です。そこへ書くと権限の検査で止まり、頁を読み込んでも書込みは許可されません。',
  '頁４は読む権限があって、対応する内容が主記憶にありません。この場合は OS が内容を用意して読取りを再開できます。',
  '番地の変換に使う情報だけでなく、使える番地か、主記憶にあるか、その操作が許されるかを調べます。',
 ]),
 machines:select([
  '必要なカーネルが異なる二つの道具を、同じカーネルを使う二つのコンテナーへ入れる',
  'それぞれに必要なゲストのカーネルを動かす。ホスト側が実際の記憶や装置を割り当てる',
  '古い道具にホストの記憶や装置をすべて直接使わせる',
 ],1,index=>{
  const vm=index===1;
  const machine=vm?'machines':'containersNew';
  const config={host:'v2',guests:{old:'v1',new:'v2'}};
  return [
   '土台１が必要な道具は '+(virtualWorks(machine,config,'old')?'動きます':'この土台では動きません')+
    '。土台２が必要な道具は '+(virtualWorks(machine,config,'new')?'動きます':'この土台では動きません')+'。',
   'このコンテナーの模型では、隔離したプロセスがホストのカーネルを共有します。仮想マシンではゲストごとにカーネルを起動できます。',
   'ゲストが使う装置と実際の装置の関係は仮想化する側が管理し、割り当てられた記憶や処理時間の範囲を保ちます。',
  ];
 }),
 budgets:select([
  'Ａがいつも２個は終える必要があるので、各自に２個ずつ割り当てる。',
  'Ｂを先にする共用方式にすれば、Ｂが忙しくてもＡは４個終える。',
  '仮想マシンで動かせば、どの割当方式でもＡの数は同じ。',
 ],0,()=>[
  ...[['shared','共用'],['capped','各２個まで']].flatMap(([model,name])=>
   [['idle','Ｂが休み'],['busy','Ｂが３個を依頼']].map(([load,label])=>{
    const {a,b}=isolationResult(model,load);
    return name+'、'+label+'なら、１刻にＡは '+a+' 個、Ｂは '+b+' 個、使わなかった枠は '+(4-a-b)+' 個です。';
   })),
  '１刻４個の模型です。Ｂの負荷が変わってもＡの処理数を一定にできますが、Ｂが休みのときは空いた分を使えません。',
  '実際には CPU、記憶、入出力など、複数の資源の制約が関係します。仮想マシンを置くだけで同じ性能になるとは限りません。',
 ]),
};
