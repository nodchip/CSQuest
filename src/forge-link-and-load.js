import {attributeExpected} from './compiler-stages.js';
import {createLoadTrial,dynamicLoadStep} from './dynamic-load.js';
import {evaluateExpression,parseExpression} from './endgame-expression.js';
import {linkObjects} from './link-load.js';

export const pipelineCards=[
 '実行 → 翻訳 → ほかの部品とつなぐ → 読み込む',
 '文字を分けて構造と型を確かめる → 命令を生成・最適化する → リンクする → 読み込んで実行する',
 '命令を生成 → リンク → 実行 → 構造と型を確かめる',
];
export const compileFoldCards=['先に ２＋３ を実行し、４倍した結果を使う','数２を積む命令だけにする','計算を済ませ、結果の14を積む命令にまとめる'];
export const linkSymbolCards=['「灯を増やす」の定義を１件だけ選んで呼出しにつなぐ','呼出しを載せた部品だけでつなぐ','同じ名前の強い定義を２件とも持つ部品をつなぐ'];
export const relativeCallCards=['100 から 200 までの差を入れる','呼出しの次の位置105から 200 までの差を入れる','仕事を頼む位置の200を、そのまま進む距離として入れる'];
export const executableLoadCards=[
 'ファイル全部を一つの書換え可能な箱に載せ、最初の１枠から動かす',
 '命令とデータを指定された場所へ別々に置き、続くデータを０にし、開始位置から動かす',
 '命令が最初に呼び出されるまで何も読み込まず、開始位置も作らない',
];
export const sharedModuleCards=['静的に取り込んだ定義も、起動時に共有巻物で置き換わる','必要な名前を持つ互換な共有巻物を用意し、起動時に依存先を結ぶ','同じ名前のファイルなら、中に必要な定義がなくても起動できる'];
export const lazyBindingCards=['遅延方式なら、必要な共有巻物がなくても必ず起動できる','起動時も最初の呼出し時も確認せず、本体の計算だけで代用する','共有巻物が存在するなら、最初の関数呼出しまで名前の確認を遅らせる方式がある'];
export const sharedCodeCards=['命令と書換え可能な値をどちらも一つの箱で共有する','読取り専用の命令を共有し、書き換える値はそれぞれの仕事で持つ','命令も値もすべて二重に置かなければならない'];

const oneCard={ok:false,lines:['試す札を１枚選びましょう。']};
const arithmetic={
 '+':(left,right)=>left+right,
 '-':(left,right)=>left-right,
 '*':(left,right)=>left*right,
};

function assembleExpression(tree){
 if(Object.hasOwn(tree,'number'))return [{push:tree.number}];
 return [...assembleExpression(tree.left),...assembleExpression(tree.right),{op:tree.op}];
}

export function executeForgeBytecode(instructions){
 const stack=[];
 for(const instruction of instructions){
  if(Object.hasOwn(instruction,'push'))stack.push(instruction.push);
  else{
   const right=stack.pop(),left=stack.pop();
   stack.push(arithmetic[instruction.op](left,right));
  }
 }
 return stack[0];
}

export function compileForgeExpression(source){
 const tokens=source.match(/\S/g)??[];
 const tree=parseExpression(tokens);
 if(!tree)return {tokens,error:'syntax'};
 const bytecode=assembleExpression(tree);
 const optimized=[{push:evaluateExpression(tree)}];
 return {tokens,tree,bytecode,optimized};
}

export function forgeStaticLinks(){
 return [[true,false],[false,false],[true,true]].map(([helper,extra])=>linkObjects(helper,extra,100));
}

export function forgeRelativeCall(method,shift=0){
 const start=100+shift,next=start+5,target=200+shift;
 const displacement=[target-start,target-next,target][method];
 return {start,next,target,displacement,landsAt:next+displacement};
}

export function forgeExecutableLayout(){
 const program={entry:100,stack:400,
  segments:[
   {kind:'コード',start:100,access:'読取り・実行',file:[5,25,7]},
   {kind:'データ',start:200,access:'読取り・書込み',file:[7,4],zero:2},
  ],
 };
 return {...program,segments:program.segments.map(({zero=0,...segment})=>({
  ...segment,memory:[...segment.file,...Array(zero).fill(0)],
 }))};
}

export function forgeSharedLoad(kind){
 let state=createLoadTrial(kind);
 for(const action of ['compile','link'])state=dynamicLoadStep(state,action);
 state=dynamicLoadStep(state,'load');
 const loaded=state.stage==='bind';
 if(loaded)state=dynamicLoadStep(state,'bind');
 const failure=state.stage;
 for(const action of ['repair','load','bind','run'])state=dynamicLoadStep(state,action);
 return {loaded,failure,finished:state.stage==='done'};
}

export function forgeBindingTimes(library,symbol){
 if(!library)return {eager:'読込みで停止',lazy:'読込みで停止'};
 if(!symbol)return {eager:'実行開始前に停止',lazy:'最初の関数呼出しで停止'};
 return {eager:'実行できる',lazy:'実行できる'};
}

export function sharedForgeModule(method){
 const code=['灯を増やす','結果を返す'];
 const first={code,data:{uses:0}};
 const second={code:method===2?[...code]:code,data:method===0?first.data:{uses:0}};
 first.data.uses++;
 return {codeCopies:new Set([first.code,second.code]).size,uses:[first.data.uses,second.data.uses]};
}

const showBytecode=program=>program.map(instruction=>Object.hasOwn(instruction,'push')?
  instruction.push+' を積む':instruction.op+' を計算').join(' → ');

export function runForgePipeline(choice){
 if(choice.length!==1)return oneCard;
 const model=compileForgeExpression('2 + 3 * 4');
 const bad=compileForgeExpression('2 +');
 return {ok:choice[0]===1,lines:[
  '文字を札に分ける　'+model.tokens.join('・')+'。構文では３と４を先に掛ける形になります。',
  '２＋の形は '+(bad.error==='syntax'?'構文で止まります。':'成立します。')+' 数と真偽値の足し算は形が合っても '+
   (attributeExpected('bad','root')==='error'?'型の検査で止まります。':'型が合います。'),
  '生成した命令　'+showBytecode(model.bytecode)+'。',
  '必要なら型を検査し、命令生成や最適化を行います。ほかの部品とリンクしてから、実行する場所に読み込みます。',
 ]};
}

export function runForgeOptimization(choice){
 if(choice.length!==1)return oneCard;
 const {bytecode,optimized}=compileForgeExpression('2 + 3 * 4');
 const current=[compileForgeExpression('(2 + 3) * 4').optimized,[{push:2}],optimized][choice[0]];
 return {ok:executeForgeBytecode(current)===executeForgeBytecode(bytecode),lines:[
  '元の命令　'+showBytecode(bytecode)+'。',
  '選んだ候補　'+showBytecode(current)+'。元の結果 '+executeForgeBytecode(bytecode)+'、候補の結果 '+executeForgeBytecode(current)+'。',
  '変わらない計算を翻訳の途中で済ませても、元と同じ結果になることを確かめます。',
 ]};
}

export function runForgeSymbol(choice){
 if(choice.length!==1)return oneCard;
 const options=forgeStaticLinks(),chosen=options[choice[0]];
 const message={
  ok:'頼める手順が一つに決まり、組み上げた後はその手順へ進む '+options[0].target+' に結びました。',
  missing:'頼む手順が見つからず、部品をつなぐところで止まります。',
  duplicate:'同名の強い定義が複数あるため、リンクで止まります。',
 };
 return {ok:chosen.status==='ok',lines:[
  message[chosen.status],
  'オブジェクトファイルには命令とシンボルの情報があります。リンク時に呼出しの名前を定義に結び、配置に合わせて参照を修正します。',
 ]};
}

export function runForgeRelativeCall(choice){
 if(choice.length!==1)return oneCard;
 const [method]=choice,base=forgeRelativeCall(method),shifted=forgeRelativeCall(method,100);
 return {ok:base.landsAt===base.target && shifted.landsAt===shifted.target,lines:[
  '呼出しの次は '+base.next+'、選んだ距離は '+base.displacement+'。進む先 '+base.landsAt+'、求める先 '+base.target+'。',
  '両方を同じだけずらすと、次は '+shifted.next+'、選んだ距離は '+shifted.displacement+'。進む先 '+shifted.landsAt+'、求める先 '+shifted.target+'。',
  '次の命令位置からの相対距離なら、同じ量だけ一緒にずらしても変わりません。',
 ]};
}

export function runForgeExecutableLoad(choice){
 if(choice.length!==1)return oneCard;
 const {segments,entry,stack}=forgeExecutableLayout();
 return {ok:choice[0]===1,lines:[
  ...segments.map(segment=>segment.kind+'。先頭 '+segment.start+'。ファイル '+segment.file.join('・')+
   '。読込み後 '+segment.memory.join('・')+'。許可 '+segment.access+'。'),
  '最初の命令位置は '+entry+'。渡す数や戻る場所を置く作業枠を '+stack+' に用意して実行します。',
  'ローダーは実行ファイルの配置情報から領域を用意し、ファイルのデータがない末尾を０で初期化します。',
 ]};
}

export function runForgeSharedModule(choice){
 if(choice.length!==1)return oneCard;
 const missing=forgeSharedLoad('missing'),withoutSymbol=forgeSharedLoad('symbol');
 return {ok:choice[0]===1,lines:[
  missing.loaded?'共有巻物を読み込みました。':'共有巻物がない場合は、読込みで止まりました。',
  withoutSymbol.loaded && withoutSymbol.failure==='repair'?'古い巻物は開けましたが、必要な名前の定義がなく、結び付けで止まりました。':'名前の定義が見つかりました。',
  missing.finished && withoutSymbol.finished?'必要な名前を持つ巻物に替えると、装置を実行できました。':'装置を動かせませんでした。',
  '静的に取り込んだ命令は実行ファイルの一部です。動的に結ぶ場合は、起動時などに使える共有ライブラリが必要です。',
 ]};
}

export function runForgeLazyBinding(choice){
 if(choice.length!==1)return oneCard;
 const absent=forgeBindingTimes(false,false),old=forgeBindingTimes(true,false);
 return {ok:choice[0]===2,lines:[
  '巻物自体がない。先に結ぶ方式は '+absent.eager+'。遅延方式も '+absent.lazy+'。',
  '巻物はあるが関数の定義がない。先に結ぶ方式は '+old.eager+'。関数の結び付けを遅らせた場合は '+old.lazy+'。',
  '遅延方式は、最初の呼出しが起きた時点で関数の名前と定義を結びます。この模型ではデータの参照は起動時に解決します。',
 ]};
}

export function runForgeSharedCode(choice){
 if(choice.length!==1)return oneCard;
 const result=sharedForgeModule(choice[0]);
 return {ok:result.codeCopies===1 && result.uses[1]===0,lines:[
  '同じ命令の写しは '+result.codeCopies+' 個。最初の仕事が値を増やした後、それぞれの値は '+result.uses.join('・')+'。',
  '同じライブラリの読取り専用ページは共有できます。仕事ごとの書換え可能なデータは別々に持てます。',
 ]};
}
