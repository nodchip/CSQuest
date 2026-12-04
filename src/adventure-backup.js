import {adventureSaveKey} from './adventure-title.js';
import {confirmAdventure} from './adventure-modal.js';

export function mountAdventureBackup(section) {
  section.querySelector('[role=status]').insertAdjacentHTML('beforebegin',`
    <div class="actions">
      <button type="button" id="export-save">ファイルへ書き出す（JSON）</button>
      <button type="button" id="import-save">ファイルから読み込む</button>
      <input type="file" id="import-save-file" accept=".json,application/json" aria-label="冒険の記録を読み込む" hidden>
      <button type="button" id="reset-save">最初からやり直す</button>
    </div>`);
  const find=selector=>section.querySelector(selector);
  const input=find('input[type=file]');
  const status=find('[role=status]');
  const buttons=[...section.querySelectorAll('button')];
  const read=()=>localStorage.getItem(adventureSaveKey);
  const change=async action=>{
    for(const button of buttons)button.disabled=true;
    status.textContent='';
    try{
      await action();
    }catch(error){
      status.textContent=error.message;
    }finally{
      for(const button of buttons)button.disabled=false;
    }
  };
  const replace=async (original,raw,message)=>{
    if(!section.isConnected||!await confirmAdventure(message))return;
    if(read()!==original)throw Error('別のタブで冒険の記録が変わりました。開き直してから、もう一度試してください。');
    if(raw===null)localStorage.removeItem(adventureSaveKey);
    else localStorage.setItem(adventureSaveKey,raw);
    location.reload();
  };
  find('#export-save').onclick=()=>change(async ()=>{
    const raw=read();
    if(raw===null)throw Error('書き出せる冒険の記録はまだありません。');
    try{JSON.parse(raw);}catch{throw Error('冒険の記録がJSONとして読み取れません。');}
    const url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
    const link=document.createElement('a');
    link.href=url;
    link.download='csquest-adventure.json';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    status.textContent='冒険の記録を書き出しました。';
  });
  find('#import-save').onclick=()=>input.click();
  input.onchange=()=>{
    const file=input.files[0];
    input.value='';
    if(!file)return;
    change(async ()=>{
      const original=read();
      status.textContent='ファイルの中身を確かめています……';
      const raw=await file.text();
      const game=await import('./app.js');
      try{await game.validateAdventureBackup(raw);}
      catch{throw Error('CSQuestの冒険の記録として読み込めませんでした。');}
      status.textContent='';
      await replace(original,raw,original===null?'このファイルから冒険の記録を読み込みますか？':'今の冒険の記録を、このファイルの内容に置き換えますか？');
    });
  };
  find('#reset-save').onclick=()=>change(async ()=>{
    const original=read();
    if(original===null)throw Error('消せる冒険の記録はまだありません。');
    await replace(original,null,'冒険の記録を消してタイトルに戻ります。最初からやり直しますか？');
  });
}
