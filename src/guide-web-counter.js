import {threeTierActions,threeTierExecute,threeTierInitial,threeTierReplay} from './web-three-tier.js';
import {sessionReplay} from './web-session.js';
import {routeBreakdown} from './guide-platform-workbench.js';

const accepted=['show','send','read','decide','write','reply','display'];
const shortage=['show','send','read','decide','reply','display'];
export function herbStock(){
 return [
  threeTierReplay('available',accepted),
  threeTierReplay('short',shortage),
 ];
}

const actionsByCard=['display','read','show','reply','send','write','decide'];
export const counterOrder=accepted.map(action=>actionsByCard.indexOf(action));
export const counterSteps=[
 ...actionsByCard.map(step=>threeTierActions[step]),
 '画面で台帳の在庫を直接引く',
];

export function runCounterOrder(selection){
 const state=threeTierInitial('available');
 const lines=[];
 for(const index of selection){
  const action=actionsByCard[index];
  if(action!==state.stage||state.stage==='done'){
   lines.push(state.stage==='done'?'受付は終わりました。':
    'ここでは「'+threeTierActions[state.stage]+'」を先に行います。');
   return {ok:false,lines};
  }
  threeTierExecute(state,action);
  lines.push(threeTierActions[action]+'。');
 }
 const done=state.stage==='done';
 lines.push(done?'受付の結果は受理、残りは '+state.inventory+' 個です。':'まだ結果を画面に返していません。');
 return {ok:done,lines};
}

const visits=['visit:A','add:A','visit:B','visit:A'];
export function counterVisits(action){
 const before=sessionReplay(visits);
 const actions={
  none:[],clear:['clear:A','visit:A'],expire:['expire:A','visit:A'],
 };
 const after=sessionReplay([...visits,...actions[action]]);
 const firstBookmark=before.cookies.A;
 return {before,after,oldRecord:Object.hasOwn(after.sessions,firstBookmark)};
}

export function requestAndLocal(available){
 const {displayed}=herbStock()[0];
 return {
  local:routeBreakdown([7,9,4]),
  remote:available&&displayed==='accept'?'受理':'未確認',
 };
}

const singleSelection={ok:false,lines:['試す札を１枚選びましょう。']};
function trial(choices,answer,describe){
 return {choices,answer,run:choice=>choice.length===1?
  {ok:choice[0]===answer,lines:describe(choice[0])}:singleSelection};
}

export const counterTrials={
 tiers:trial(['画面が在庫を直接書き、受付は絵を表示し、台帳は申込みを案内する','画面が入力を受け、受付が規則を確かめ、台帳が共有の在庫を保存する','どの画面にも在庫の写しを置き、それぞれが受入れを決める'],1,index=>[
  ['画面から在庫を書けると、枚数の判断を受付でそろえられません。','申込みは画面で受け、受付の規則に通った変更だけを台帳に書けます。','二つの画面がどちらも同じ最後の１個を受け付けることがあります。'][index],
  '３層のモデルは、画面を扱う表示層、規則を扱う処理層、記録を扱うデータ層に役割を分けます。',
 ]),
 shortage:trial(['足りないと分かっても３個引き、受付が受理と返す','受付が在庫を読む前に、画面が在庫不足と決める','受付が在庫２個を読み、不足を返す。このとき在庫は変更しない'],2,index=>{
  const [enough,short]=herbStock();
  return [
   ['手元の２個から３個引くと、計算上は −1 個になります。仮に受理しても３個は渡せません。','偶然不足と表示できますが、台帳を調べていないため、在庫が多いときにも同じ判断になります。','３個のとき、画面は在庫不足と表示し、台帳には '+short.inventory+' 個残ります。'][index],
   '１個の申込みなら受理し、台帳には '+enough.inventory+' 個残ります。返す結果と更新するかどうかは、処理層で決めます。',
  ];
 }),
 deployment:trial(['変えるのは表示層です。同じ処理層とデータ層を使えます','文字の大きさを直すたびに台帳の形式を変えます','３層なので、必ず３台の別の機械に分けます'],0,index=>[
  ['同じ申込みを受け取り、画面の表示だけ直せます。','台帳の在庫を保存する形式は、この変更に使いません。','役割と機械の台数は別です。３層に分けても開発用に１台で動かせます。'][index],
  '役割ごとに受け渡しを決めておけば、文字のような変更を表示側に閉じ込められます。',
 ]),
 identify:trial(['最後に来た旅人の記録を、次に来た人の分として表示する','受付で渡したしおりの番号を要求と一緒に受け取り、対応する記録を読む','端末の形が同じなら同じ旅人と決める'],1,index=>{
  const {before}=counterVisits('none');
  const shown=index===1?before.shown:{A:before.shown.A,B:before.shown.A};
  return [
   'Ａのしおり '+before.cookies.A+'、Ｂのしおり '+before.cookies.B+'。戻ったＡの表示 '+shown.A+' 件、Ｂの表示 '+shown.B+' 件。',
   'HTTP の要求だけでは前の要求をした人と同じか分かりません。応答で Set-Cookie を返し、以降の対象の要求でブラウザーが Cookie を送ります。受付が番号に対応する記録を探します。',
  ];
 }),
 expiry:trial(['端末のしおりを消したら、記録もサーバーから必ず消える','サーバーで期限が切れても、端末にしおりがあれば前の記録を使える','端末のしおりの消去とサーバーの期限切れは別々で、どちらでも前の記録をそのまま開けなくなる'],2,index=>{
  const cleared=counterVisits('clear'),expired=counterVisits('expire');
  return [
   '端末からしおりを消して訪ね直すと、Ａの表示は '+cleared.after.shown.A+' 件。以前の記録が受付に '+(cleared.oldRecord?'残る':'残らない')+'。',
   '受付が期限切れにして訪ね直すと、Ａの表示は '+expired.after.shown.A+' 件。以前の記録が受付に '+(expired.oldRecord?'残る':'残らない')+'。',
   ['しおりを消しただけでは、受付に保存された記録を消せません。','しおりが残っていても、受付で対応する記録が有効かを確かめます。','しおりと記録の両方が有効なら、同じ記録を開けます。'][index],
  ];
 }),
 place:trial(['この端末だけの文字サイズはブラウザーに保存し、別端末でも読む予約は受付で保存する','だれの予約も一つにまとめてブラウザーへ保存する','文字サイズも予約も画面の変数だけに置いて、閉じたあとも残ると考える'],0,index=>[
  ['ブラウザーに置いた文字サイズは同じ環境で再利用できます。別端末で予約を読むには、受付が本人の記録を選んで返します。','本人の記録を選ぶ手がかりがなく、予約と別の人の記録が混ざります。','画面を閉じると変数の値はなくなり、次に開いた画面へは引き継がれません。'][index],
  '例では表示の好みを localStorage に保存します。同じブラウザーの同じサイトで使う値で、設定や操作で消える場合があります。共有する予約は受付で保存し、秘密の値を表示設定に入れないようにします。',
 ]),
 offline:trial(['端末で合計できたら、受付も受理したと表示する','合計は端末だけで使えます。予約は要求を送り、受付から結果が届くまで未確認と表示します','回線がなくなるとすべての計算を止め、手元の道順も使いません'],1,index=>{
  const conditions=[true,false].map(requestAndLocal);
  return [
   ...conditions.map(({local,remote},i)=>(i===0?'接続中':'圏外')+'。手元の合計 '+local+' 分、予約の状態 '+remote+'。'),
   ['合計は手元で求まります。受付の在庫が確保されたかは別に確認します。','処理の中身を別にすれば、合計はコマンドからも画面からも呼べます。予約の画面は入力や応答に反応し、通信エラーに対応します。','端末に地図があるなら、通信を使わない計算は続けられます。'][index],
  ];
 }),
};
