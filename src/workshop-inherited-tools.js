import {mroNext,mroStep} from './mro-merge.js';

const parents={
 Object:[],Tool:['Object'],Light:['Tool'],Record:['Tool'],
 Festival:['Light','Record'],Mirror:['Record','Light'],Conflict:['Festival','Mirror'],
};
const operations={Tool:'共通の点検',Light:'灯りを調整',Record:'記録する'};

function resolutionOrder(name){
 const bases=parents[name];
 const state={rows:[...bases.map(resolutionOrder),bases].map(row=>[...row]),order:[],finished:false,conflict:false};
 while(!state.finished)mroStep(state,mroNext(state));
 return state.conflict?null:[name,...state.order];
}

function lookup(name,cooperative){
 const methods=resolutionOrder(name).filter(owner=>operations[owner]!==undefined);
 return (cooperative?methods:methods.slice(0,1)).map(owner=>operations[owner]).join(' → ');
}
const hierarchy={
 caption:'下の道具が、上にあるどの道具の決まりを受け継ぐか',
 columns:['作る道具','直接の親','呼ぶ処理'],
 rows:['Tool','Light','Record','Festival'].map(name=>[name,parents[name].join('、'),lookup(name,true)]),
};
const overrides={
 caption:'受け継いだ仕事を上書きした場合と、元の手順にも頼む場合',
 columns:['道具','最初に呼ばれる処理','super() で次へつなぐと'],
 rows:['Tool','Light','Record','Festival'].map(name=>[name,lookup(name,false),lookup(name,true)]),
};
const merge={
 caption:'Python の見本で、どの手順から探すか',
 columns:['道具','親の指定順','解決順','処理の結果'],
 rows:['Festival','Mirror'].map(name=>[name,parents[name].join(' → '),resolutionOrder(name).join(' → '),lookup(name,true)]),
};
const conflict={
 caption:'親が要求する順を同時に守れるか',
 columns:['道具','親が要求する順','新しい道具を組み上げた結果'],
 rows:['Festival','Mirror','Conflict'].map((name,index)=>[
  name,['Light が Record より先','Record が Light より先','二つの順を同時に守る'][index],
  resolutionOrder(name)?.join(' → ')??'TypeError',
 ]),
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const treeAnswer=[0,2,3];
export const workshopInheritedToolsTrials={
 tree:{
  choices:[
   'Light に Tool を継がせる',
   'Record に Festival を継がせる',
   'Record に Tool を継がせる',
   'Festival に Light と Record を継がせる',
   'Tool に Light を継がせる',
  ],
  answer:treeAnswer,
  run(selected){
   const ok=selected.length===treeAnswer.length&&treeAnswer.every(index=>selected.includes(index));
   return ok
    ?{ok,lines:['共通の点検と、別々に使う調整・記録を組み合わせられます。'],plot:hierarchy}
    :{ok,lines:['灯りだけと記録だけの道具を別々に作り、どちらでも共通の点検を使える親を選びましょう。']};
  },
 },
 override:step([
  'Lightの上書きした処理が最初です。super() で次を呼ぶとToolの点検が続きます。',
  'Toolの処理が必ず最初です。Lightは同じ名前の処理に影響できません。',
  'Lightの上書きで、Toolの処理自体がすべての道具から消えます。',
 ],0,[
  '同じ名前でも、最初に見つかるのはLightの処理です。',
  'メソッドを探す順では、Light自身がToolより先です。',
  '上書きは探す順に関わります。Toolに定義した処理はそのまま使えます。',
 ],overrides),
 order:step([
  'Light、Tool、Record、もう一度Toolの順です。',
  '先にLightを実行したら、同じ名前を持つRecordは常に呼びません。',
  'LightからRecordへ、次にToolへ進みます。Toolの点検は一度です。',
 ],2,[
  '共通のToolは一度だけ現れます。LightとRecordがToolより先に来ます。',
  '各メソッドがsuper()で次へ渡すので、Recordにも届きます。',
  'Pythonの探索順を一列にして、処理を次へ渡せました。',
 ],merge),
 clash:step([
  '二つを継承すると、LightとRecordを呼ぶ順を毎回変えます。',
  'LightとRecordの前後を両方守る順はありません。Conflictはクラス定義の時点で拒否されます。',
  'Festivalが先なら、Mirrorの順を無視して作れます。',
 ],1,[
  'この衝突は処理を呼ぶ前に確認されます。',
  '継承した順序の要求が衝突し、PythonがTypeErrorを出しました。',
  'Pythonでは親のどちらかの前後関係を捨てて作ることはできません。',
 ],conflict),
};
