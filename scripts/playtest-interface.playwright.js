async page=>{
 const runs=[];
 for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
  const context=await page.context().browser().newContext({viewport,reducedMotion:'reduce'});
  const p=await context.newPage();
  const errors=[];
  p.on('pageerror',error=>errors.push(error.message));
  try{
   await p.goto(new URL('./',page.url()).href);
   const click=selector=>p.locator(selector).click();
   const assert=async(value,message)=>{if(!await value)throw Error(message);};
   const dismiss=async dialog=>{
    const box=await dialog.boundingBox();
    await p.mouse.click(Math.max(1,box.x-4),viewport.height/2);
    await dialog.waitFor({state:'hidden'});
   };

   await click('#settings');
   const settings=p.locator('.settings-dialog');
   await assert(settings.getByRole('button',{name:'閉じる',exact:true}).isVisible(),'settings close button is missing');
   await dismiss(settings);
   await click('#settings');
   await p.keyboard.press('Escape');
   await settings.waitFor({state:'hidden'});
   await assert(p.locator('#settings').evaluate(button=>button===document.activeElement),'settings did not restore focus');

   await click('#new');await click('#next');await click('#accept');
   await click('[data-command=forward]');await click('[data-command=forward]');await click('#execute');
   await click('#open-result');
   const success=p.locator('#success-dialog');
   await success.waitFor({state:'visible'});
   await success.getByRole('button',{name:'閉じる',exact:true}).click();
   await success.waitFor({state:'hidden'});
   await click('#open-result');await click('#return');await click('#back');
   await click('#workshop-open-quests');
   const list=p.locator('.windmill-quest-menu');
   await assert(list.locator('[data-board-quest=forest]').isVisible(),'single group did not open its quests');
   await click('#windmill-menu-back');
   await assert(p.locator('#workshop-open-quests').isVisible(),'back from one group did not return to the region');
   await p.locator('.open-quest-board').click();
   const board=p.locator('dialog').filter({has:p.locator('#quest-board-heading')});
   const checkbox=p.locator('#quest-board-ready'),label=p.locator('label[for=quest-board-ready]');
   const [inputBox,labelBox]=await Promise.all([checkbox.boundingBox(),label.boundingBox()]);
   await assert(labelBox.x>inputBox.x && inputBox.y>=labelBox.y && inputBox.y<labelBox.y+labelBox.height,'checkbox label wraps away from its input');
   const query=p.locator('#quest-board-name'),count=p.locator('#quest-board-count');
   await query.fill('見つからない旅の名前');
   await assert((await count.innerText()).includes('見つかりません'),'typing did not refresh the results');
   await query.fill('');
   await assert(p.locator('#quest-board-results li').count(),'clearing the query did not restore results');
   await checkbox.focus();await p.keyboard.press('Space');
   await assert((await count.innerText()).includes('選んでください'),'keyboard checkbox did not refresh the results');
   await p.locator('#quest-board-completed').check();
   await assert(p.locator('#quest-board-results li').count(),'completed filter has no result');
   await p.locator('#quest-board-area').selectOption('NC');
   await assert((await count.innerText()).includes('ありません'),'area did not refresh the results');
   await query.press('Enter');
   await assert(p.locator('#quest-board-heading').isVisible(),'submit navigated off the board');
   await p.locator('#quest-board-progress').click();
   const record=p.locator('.adventure-record');
   await assert(record.getByText('最近達成した依頼').isVisible(),'recently completed section is missing');
   const untouched=record.locator('.record-unstarted');
   await untouched.locator(':scope > summary').waitFor();
   await assert(untouched.evaluate(details=>!details.open),'untouched subjects start expanded');
   await record.getByRole('button',{name:'閉じる',exact:true}).click();
   await board.waitFor({state:'visible'});

   await p.locator('#quest-board-ready').check();
   await p.locator('#quest-board-locked').check();
   await p.locator('#quest-board-area').selectOption('');
   const close=board.getByRole('button',{name:'閉じる',exact:true});
   await board.evaluate(dialog=>{dialog.scrollTop=dialog.scrollHeight;});
   const closeBox=await close.boundingBox(),boardBox=await board.boundingBox();
   await assert(closeBox.y>=boardBox.y && closeBox.y+closeBox.height<=boardBox.y+boardBox.height,'close button scrolled away');
   await dismiss(board);
   await assert(p.locator('.open-quest-board').evaluate(button=>button===document.activeElement),'board did not restore focus');
   await assert(p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal page overflow');
   await assert(errors.length===0,errors.join(' / '));
   runs.push({viewport,ok:true});
  }finally{await context.close();}
 }
 return {ok:true,runs};
}
