function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const mobileAsynchronousNoticeCallbacks={
 observe:step(["現在の２番の結果だけを反映し、後に来た１番では書き換えない","最後に届いた返事が必ず現在の選択に対応するので、東の時刻に変える","非同期では返事の順序が必ず依頼の順と同じなので、この状態は考えない"],0,["今の選択と同じ依頼の返事だけを画面へ反映します。","最後に届く返事が、最後に出した依頼とは限りません。","応答が来る順は試験で変えて確かめます。"],{caption:"順番の違う応答",columns:["出来事","状態"],rows:[["東を読む依頼","１番。旅人は結果を待つ間も西を選べた"],["西を読む依頼","２番。現在は西を選んでいる"],["返事","２番の西09:35、次に１番の東09:10"]]}),
 review:step(["画面が閉じても、古い返事で次に開く全画面の選択を必ず上書きする","現在で使う失敗だけを扱い、画面を離れた後の応答は反映しない","どの失敗でも現在の表示を消し、以前の依頼への返事かは確認しない"],1,["画面には今有効な結果だけを渡します。","成功も失敗も、対応する依頼と画面の状態を確かめます。","古い返事は次の画面の状態に使いません。"],{caption:"成功、失敗と画面を離れた後",columns:["時点","結果"],rows:[["現在の西が失敗","使えないと知らせて、再試行などを表す"],["東の古い失敗","現在の西に影響しない"],["画面を閉じた後","閉じた画面の状態を古い応答で変えない"]]}),
 apply:step(["応答の順と成否を試験から決め、表示が期待する状態になったかを確かめる","１秒待って中身を見ない試験を何度も繰り返し、届かなかった場合も成功とする","問題が出る順は通信に任せ、試験には成功を一件だけ使う"],0,["任意の長さの待ちでなく、試験が選べる応答と結果を使います。","表示された状態を検査します。","順の違いと失敗を意図して試します。"],{caption:"到着の順を決められる試験",columns:["操作","確認すること"],rows:[["返事を制御","西を先、東を後に届ける"],["失敗と閉鎖","現在の失敗を表示し、閉じた後の返事は無視"],["固定の待ち時間","待っただけで届いたと決めず、指定した返事と結果を照合"]]}),
};
import {drawNoticeLogicTable} from './garden-notice-logic.js';

export function drawOutOfOrderNoticeCallbacks(container,plot){
 drawNoticeLogicTable(container,plot);
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const caption=document.createElement('figcaption');
 caption.textContent='依頼と返事を一つずつ進め、画面に残る案内を確認します。';
 const advance=document.createElement('button');
 advance.type='button';
 advance.textContent='次の出来事へ';
 const reset=document.createElement('button');
 reset.type='button';
 reset.textContent='最初から試す';
 const actions=document.createElement('div');
 actions.className='actions';
 actions.append(advance,reset);
 const status=document.createElement('p');
 status.setAttribute('role','status');
 const events=[
  ['request',1,'東'],
  ['request',2,'西'],
  ['return',2,'西 09:35'],
  ['return',1,'東 09:10'],
  ['request',3,'西'],
  ['return',3,null],
  ['close'],
  ['return',3,'西 09:40']
 ];
 let step=0;
 let request=0;
 let visible=true;
 let display='まだ依頼していません。';
 advance.addEventListener('click',()=>{
  if(step>=events.length)return;
  const [action,token,value]=events[step++];
  let explanation;
  if(action==='request'){
   request=token;
   display=value+'の時刻を確認しています。';
   explanation=token+'番の依頼を送りました。';
  }else if(action==='close'){
   visible=false;
   display='案内を閉じました。';
   explanation='画面を離れました。';
  }else if(visible&&request===token){
   display=value??'現在の時刻を取得できません。';
   explanation=token+'番の返事を反映しました。';
  }else{
   explanation=visible?'古い返事を無視しました。':'閉じた画面への返事を無視しました。';
  }
  status.textContent=explanation+' '+display;
  if(step===events.length){
   advance.disabled=true;
   reset.focus();
  }
 });
 reset.addEventListener('click',()=>{
  step=0;
  request=0;
  visible=true;
  display='まだ依頼していません。';
  status.textContent=display;
  advance.disabled=false;
  advance.focus();
 });
 status.textContent=display;
 figure.append(caption,actions,status);
 container.append(figure);
}
