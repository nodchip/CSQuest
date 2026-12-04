export const scheduleSyncLevel={id:'guild-shared-schedule',number:'288',kind:'shared-schedule',name:'二人の時刻表',tag:'同期と画面の状態',title:'違う画面からの変更を調整しよう',story:'ギルドと分室の係が同じ伝令の出発時刻を変更します。二つの画面と台帳がいつ一致するか確かめましょう。'};
export const scheduleSyncActions={editA:'本館：8時に変更',editB:'分室：9時に変更',sendA:'本館：変更を送る',sendB:'分室：変更を送る',refreshB:'分室：最新の台帳を確認',retryB:'分室：9時を確認して再送',replyA:'遅れた本館への返事を届ける',refreshA:'本館：最新の台帳を確認'};
export function createScheduleSync(){return {server:{time:'7時',version:1},a:{view:'7時',base:1,status:'同期済み'},b:{view:'7時',base:1,status:'同期済み'},flags:{editedA:false,editedB:false,sentA:false,conflict:false,reviewed:false,retried:false,replied:false,refreshed:false},history:[],message:'両画面は版1の7時を表示しています。'};}
export function scheduleSyncStep(s,action){if(!Object.hasOwn(scheduleSyncActions,action))throw new RangeError('操作が不正です');if(s.history.length>=30)return {...s,message:'操作の上限です。最初からやり直しましょう。'};const n={...s,server:{...s.server},a:{...s.a},b:{...s.b},flags:{...s.flags},history:[...s.history]},f=n.flags;let message='';
 if(action==='editA'&&!f.editedA){n.a.view='8時';n.a.status='未送信';f.editedA=true;message='本館の画面だけを8時に変更しました。';}
 else if(action==='editB'&&!f.editedB){n.b.view='9時';n.b.status='未送信';f.editedB=true;message='分室の画面だけを9時に変更しました。';}
 else if(action==='sendA'&&f.editedA&&f.editedB&&!f.sentA){n.server={time:'8時',version:2};n.a.status='返事待ち';f.sentA=true;message='台帳は版2の8時になりました。本館への返事は遅れています。';}
 else if(action==='sendB'&&f.sentA&&!f.conflict){n.b.status='競合：保存されていない';f.conflict=true;message='分室は古い版1を元に送ったため拒否されました。9時の下書きは残っています。';}
 else if(action==='refreshB'&&f.conflict&&!f.reviewed){n.b.base=2;n.b.status='最新8時を確認、9時は下書き';f.reviewed=true;message='分室は版2の8時を確認しました。9時を上書きするか決められます。';}
 else if(action==='retryB'&&f.reviewed&&!f.retried){n.server={time:'9時',version:3};n.b.base=3;n.b.status='9時を保存済み（版3）';f.retried=true;message='確認して再送し、台帳は版3の9時になりました。';}
 else if(action==='replyA'&&f.retried&&!f.replied){n.a.base=2;n.a.status='8時の受付完了（版2）';f.replied=true;message='版2の成功通知が本館に届きました。この通知だけでは現在の台帳が版2のままとは限りません。';}
 else if(action==='refreshA'&&f.replied&&!f.refreshed){n.a.view='9時';n.a.base=3;n.a.status='最新を確認（版3）';f.refreshed=true;message='本館が最新の版3を読み、9時を表示しました。';}
 else return {...s,message:'この場面では必要な前の操作を済ませてから進みましょう。'};
 n.history.push(action);n.message=message;return n;}
export function scheduleSyncComplete(s){return Object.values(s.flags).every(Boolean);}
export function restoreScheduleSync(saved){if(!saved||!Array.isArray(saved.history)||saved.history.length>30)throw new RangeError('途中記録が不正です');let s=createScheduleSync();for(const action of saved.history){const n=scheduleSyncStep(s,action);if(n.history.length!==s.history.length+1)throw new RangeError('履歴が不正です');s=n;}return s;}
