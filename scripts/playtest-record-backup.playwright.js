async page=>{
 const runs=[];
 const key='csquest-workshop-journey-story-v2';
 for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
  const context=await page.context().browser().newContext({viewport,reducedMotion:'reduce',acceptDownloads:true});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(error.message));
  try{
   await p.goto(new URL('./',page.url()).href);
   const click=selector=>p.locator(selector).click();
   for(const selector of ['#new','#next','#accept','[data-command=forward]','[data-command=forward]','#execute','#open-result','#return','#back'])await click(selector);
   await click('#workshop-open-quests');
   const steps=p.locator('[data-board-quest="workshop-steps"]');
   if(!await steps.isVisible())await click('.quest-nav-practice > summary');
   await steps.click();
   for(const i of [1,0]){await click('[data-step-choice="'+i+'"]');await click('#new-check');await click('#new-next');}
   await click('#finish');await click('#new-back');
   await click('.travel-journal-record');
   await click('.learning-notes > summary');
   const notes=p.locator('.learning-notes-list');
   const first=notes.locator('summary').first();
   await first.waitFor();
   if(await first.textContent()!=='ノノへのお願いを並べる')throw Error('The notes are not in recent completion order');
   await first.click();
   await notes.getByText(/制御の流れと状態の入門/).waitFor();
   await notes.getByText('工房に灯りを届ける',{exact:true}).click();
   await notes.getByText(/順次処理/).waitFor();
   const field=p.locator('#learning-notes-area');
   await field.selectOption('NC');
   await p.getByText('この分野で達成した依頼はありません。').waitFor();
   await field.selectOption('');
   await notes.getByText('工房に灯りを届ける',{exact:true}).waitFor();
   await p.keyboard.press('Escape');
   await click('#settings');
   const downloadPromise=p.waitForEvent('download');
   await click('#export-save');
   const download=await downloadPromise;
   const stream=await download.createReadStream();
   const pieces=[];
   for await(const chunk of stream)pieces.push(chunk);
   const backup=Buffer.concat(pieces);
   const original=await p.evaluate(key=>localStorage.getItem(key),key);
   if(backup.toString()!==original||JSON.parse(original).place!=='choices')throw Error('The downloaded file does not match the active record');

   const chooseFile=async buffer=>{
    const chooser=p.waitForEvent('filechooser');
    await click('#import-save');
    await (await chooser).setFiles({name:'csquest-adventure.json',mimeType:'application/json',buffer});
   };
   await chooseFile(Buffer.from('{"place":"quest","program":["bad"]}'));
   await p.getByText('CSQuestの冒険の記録として読み込めませんでした。').waitFor();
   if(await p.evaluate(key=>localStorage.getItem(key),key)!==original)throw Error('Import replaced a record with invalid data');

   await click('#reset-save');
   await p.locator('#adventure-confirm-title').waitFor();
   await p.keyboard.press('Escape');
   await p.locator('#adventure-confirm-title').waitFor({state:'detached'});
   if(await p.evaluate(key=>localStorage.getItem(key),key)!==original)throw Error('Cancelling reset changed progress');
   await click('#reset-save');
   await Promise.all([p.waitForNavigation(),p.getByRole('button',{name:'続ける',exact:true}).click()]);
   if(await p.locator('#continue').isEnabled())throw Error('Reset left the old progress in the title');
   await click('#settings');
   await chooseFile(backup);
   await p.locator('#adventure-confirm-title').waitFor();
   await Promise.all([p.waitForNavigation(),p.getByRole('button',{name:'続ける',exact:true}).click()]);
   await click('#continue');
   await p.locator('#workshop-open-quests').waitFor();
   const damaged=JSON.stringify({...JSON.parse(original),program:['old-command']});
   await p.evaluate(({key,damaged})=>localStorage.setItem(key,damaged),{key,damaged});
   await p.reload();await click('#continue');
   await p.getByText(/以前の冒険の記録を読み込めませんでした/).waitFor();
   if(await p.evaluate(key=>localStorage.getItem(key),key)!==damaged)throw Error('Incompatible data was overwritten');
   if(errors.length)throw Error(errors.join(' / '));
   runs.push({viewport,learningNotes:true,exportedBytes:backup.length,corruptRejected:true,resetConfirmed:true,restored:true});
  }finally{await context.close();}
 }
 return {ok:true,runs};
}
