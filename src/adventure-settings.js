import {showAdventureModal} from './adventure-modal.js';
import {playSound, prepareSound, setSoundEnabled} from './adventure-sound.js';

const settingsKey='csquest-workshop-preview-settings-v1';
let settingsProtected=false;
export let settings={size:'normal',contrast:'normal',motion:'system',sound:true,tempo:'standard'};
try{
  const raw=localStorage.getItem(settingsKey);
  if(raw!==null){const value=JSON.parse(raw);if(!value||!['normal','large','extra-large'].includes(value.size)||!['normal','high'].includes(value.contrast)||!['off','system','on'].includes(value.motion??'on'))throw Error('invalid');settings={...value,motion:value.motion??'on',sound:value.sound!==false,tempo:value.tempo==='quick'?'quick':'standard'};}
}catch{settingsProtected=true;}
export function applySettings(){
 const root=document.documentElement;
 root.dataset.size=settings.size;root.dataset.contrast=settings.contrast;root.dataset.motion=settings.motion;
 setSoundEnabled(settings.sound);
}
function saveSettings(){
 applySettings();
 if(!settingsProtected)try{localStorage.setItem(settingsKey,JSON.stringify(settings));}catch{settingsProtected=true;}
}
function openSettings(){
 const dialog=document.createElement('dialog');
 dialog.className='adventure-board settings-dialog';
 dialog.setAttribute('aria-labelledby','settings-heading');
 dialog.innerHTML=`
  <h1 id="settings-heading">設定</h1>
  <div class="settings-fields">
   <label class="settings-sound"><input type="checkbox" id="settings-sound" autofocus> 効果音を鳴らす</label>
   <label>文字の大きさ <select id="size"><option value="normal">標準</option><option value="large">大きめ</option><option value="extra-large">さらに大きく</option></select></label>
   <label>コントラスト <select id="contrast"><option value="normal">標準</option><option value="high">強め</option></select></label>
   <label>画面の演出 <select id="motion"><option value="off">動かさない</option><option value="system">端末の設定に従う</option><option value="on">動かす</option></select></label>
   <label>進行テンポ <select id="tempo"><option value="standard">標準</option><option value="quick">てきぱき</option></select></label>
  </div>
  <p role="status">${settingsProtected?'設定を保存できません。':''}</p>
  <section class="settings-record" aria-labelledby="settings-record-heading"><h2 id="settings-record-heading">冒険の記録</h2><p role="status"></p></section>
  <form method="dialog"><button class="primary">設定を閉じる</button></form>`;
 const sound=dialog.querySelector('#settings-sound'),size=dialog.querySelector('#size');
 const contrast=dialog.querySelector('#contrast'),motion=dialog.querySelector('#motion'),tempo=dialog.querySelector('#tempo');
 sound.checked=settings.sound;size.value=settings.size;contrast.value=settings.contrast;motion.value=settings.motion;tempo.value=settings.tempo;
 dialog.addEventListener('change',event=>{
  settings={...settings,sound:sound.checked,size:size.value,contrast:contrast.value,motion:motion.value,tempo:tempo.value};
  saveSettings();
  dialog.querySelector('[role=status]').textContent=settingsProtected?'設定を保存できません。':'';
  if(event.target===sound&&sound.checked)prepareSound()?.then(()=>playSound('select'));
 });
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 document.body.append(dialog);
 showAdventureModal(dialog);
 const record=dialog.querySelector('.settings-record');
 import('./adventure-backup.js').then(({mountAdventureBackup})=>{
  if(record.isConnected)mountAdventureBackup(record);
 }).catch(()=>{
  if(record.isConnected)record.querySelector('[role=status]').textContent='記録の操作を読み込めませんでした。設定を開き直してもう一度試してください。';
 });
}

export function mountSettings(){
 const actions=document.querySelector('.header-actions');
 if(actions.querySelector('#settings'))return;
 const button=document.createElement('button');
 button.id='settings';
 button.type='button';
 button.textContent='設定';
 button.setAttribute('aria-haspopup','dialog');
 button.onclick=openSettings;
 actions.append(button);
}
