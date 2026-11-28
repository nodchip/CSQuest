function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const gameFragmentShaderComparison={
 observe:step(["同じ座標のまま、画素を求めるシェーダーで、境目の左右に異なる色を選ぶ","色だけを変えるため、図形の位置と頂点の数をすべて変える","読み出す色を変えず、発表の文章だけで二段になったことにする"],0,["頂点で位置を扱う部分と、各画素の色を選ぶ部分を分けます。","この条件では形を保つため、頂点を変えません。","実際の出力で、変えた部分を確かめます。"],{caption:"どの段階で色と形を決めるか",columns:["段階","今回の変更"],rows:[["頂点の処理","同じ座標と、横の位置を後へ渡す"],["フラグメントの処理","横の位置から色を決める。境目を使えば二段に分けられる"],["試験","左右の色を実際に読み、なだらかな場合と比べる"]]}),
 review:step(["両方とも形が同じなので、色のつき方と処理も同じ","二段の方。フラグメントの処理を変更し、左右の値と同じ形を確かめた","なだらかな方。緑の数が間にあるほど二段に分かれる"],1,["同じモデルでも色の決め方を変更できます。","色の出力を、変更前の仕組みと、境目で分ける方法で比べます。","なだらかな処理は、場所に応じて値が連続的に変わります。"],{caption:"左右二か所の緑の成分",columns:["方式","左・右の値と条件"],rows:[["なだらか","90・167。場所に応じて色を混ぜる"],["二段","51・204。中央の境目のどちら側かで色を変える"],["形","同じ面と同じ二つの位置を使って比較"]]}),
};
import {drawNoticeLogicTable} from './garden-notice-logic.js';

const studyVertex=`
 attribute vec2 position;
 varying float across;
 void main(){
  gl_Position=vec4(position,0.0,1.0);
  across=(position.x+1.0)*0.5;
 }
`;
const fragmentModes={
 'なだらかな色':'mix(0.2,0.8,across)',
 '二段の色':'mix(0.2,0.8,step(0.5,across))'
};

function compileStudyShader(gl,type,source){
 const shader=gl.createShader(type);
 gl.shaderSource(shader,source);
 gl.compileShader(shader);
 if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){
  gl.deleteShader(shader);
  throw Error('シェーダーを読み込めませんでした。');
 }
 return shader;
}

function sampleStudyShader(gl,formula){
 const vertex=compileStudyShader(gl,gl.VERTEX_SHADER,studyVertex);
 let fragment=null,program=null,geometry=null;
 try{
  fragment=compileStudyShader(gl,gl.FRAGMENT_SHADER,`
  precision mediump float;
  varying float across;
  void main(){gl_FragColor=vec4(0.12,${formula},0.24,1.0);}
 `);
  program=gl.createProgram();
  geometry=gl.createBuffer();
  gl.attachShader(program,vertex);
  gl.attachShader(program,fragment);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('描く処理を用意できませんでした。');
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,geometry);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
  const position=gl.getAttribLocation(program,'position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
  gl.viewport(0,0,96,48);
  gl.drawArrays(gl.TRIANGLES,0,6);
  const values=[];
  const pixel=new Uint8Array(4);
  for(const x of [24,72]){
   gl.readPixels(x,24,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
   values.push(pixel[1]);
  }
  gl.disableVertexAttribArray(position);
  return values;
 }finally{
  gl.deleteBuffer(geometry);
  gl.deleteProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
 }
}

export function drawGameFragmentShaders(container,plot){
 drawNoticeLogicTable(container,plot);
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const caption=document.createElement('figcaption');
 caption.textContent='同じ面を描き、左右の色を読み取ります。';
 const canvas=document.createElement('canvas');
 canvas.width=96;
 canvas.height=48;
 canvas.setAttribute('aria-hidden','true');
 const status=document.createElement('p');
 status.setAttribute('role','status');
 const actions=document.createElement('div');
 actions.className='actions';
 const gl=canvas.getContext('webgl',{antialias:false});
 function show(mode){
  try{
   if(!gl)throw Error('描画を利用できません。');
   const [left,right]=sampleStudyShader(gl,fragmentModes[mode]);
   status.textContent=mode+'。緑の成分は左 '+left+'、右 '+right+'。';
  }catch{
   status.textContent='この環境では描画を確認できません。上の表から値を比較できます。';
  }
 }
 for(const mode of Object.keys(fragmentModes)){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=mode+'で描く';
  button.addEventListener('click',()=>show(mode));
  actions.append(button);
 }
 figure.append(caption,canvas,actions,status);
 container.append(figure);
 show('なだらかな色');
}
