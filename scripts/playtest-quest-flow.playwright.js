async page=>{
 const runs=[];
 for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
  const context=await page.context().browser().newContext({viewport,reducedMotion:'reduce'});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(error.message));
  try{
   await p.goto(new URL('./',page.url()).href);
   const click=selector=>p.locator(selector).click();
   const dismiss=async()=>{
    for(let i=0;i<5;i++){
     const overlay=p.locator('#story-conversation-next, #unlock-continue').first();
     if(!await overlay.isVisible())break;
     await overlay.click();
    }
   };
   const within=async selector=>{
    const control=p.locator(selector).first();
    await control.waitFor();
    const box=await control.boundingBox();
    if(box.y<0||box.y+box.height>viewport.height+1){
     throw Error(selector+' outside first view: '+JSON.stringify(box));
    }
    return Math.ceil(box.y+box.height);
   };
   for(const selector of ['#new','#next','#accept','[data-command=forward]','#execute'])await click(selector);
   await p.locator('#path-reason').waitFor();
   if(!(await p.locator('#path-reason').innerText()).includes('あと何マス'))throw Error('opening retry is unexplained');
   await p.reload();
   await p.locator('.title-progress').getByText('0 / 2023件').waitFor();
   await click('#continue');
   await p.locator('#path-reason').waitFor();
   for(const selector of ['[data-command=forward]','#execute'])await click(selector);
   await click('#open-result');
   await click('#success-dialog .next-quest');
   await p.locator('#forest-accept').waitFor();
   await click('#forest-accept');
   for(const id of ['forward','right','forward'])await click('[data-command='+id+']');
   await click('#execute');
   await click('#open-result');
   await p.locator('#success-dialog .next-quest').waitFor();
   await click('#return');await click('#back');
   await dismiss();
   await p.evaluate(()=>scrollTo(0,0));
   const talk=await within('#talk'),intro=await within('.regional-visual .speech');
   await click('#talk');
   await p.locator('#next-scene').waitFor();
   await click('#workshop-open-quests');
   const lesson=p.locator('[data-board-quest="workshop-steps"]');
   if(!await lesson.isVisible())await click('.quest-nav-practice > summary');
   await lesson.click();await p.locator('#new-check').waitFor();
   await p.evaluate(()=>scrollTo(0,0));
   const check=await within('#new-check'),back=await within('#quest-return');
   if(viewport.width===1280){
    const left=await p.locator('.task-visual').boundingBox(),right=await p.locator('.task-controls').boundingBox();
    if(left.x+left.width>right.x+1)throw Error('board and choices do not have separate columns');
   }
   await p.locator('[data-new-choice="0"]').focus();
   await p.keyboard.press('1');
   await p.keyboard.press('Enter');
   await p.locator('#new-status',{hasText:/2歩目の前に/}).waitFor();
   await click('[data-step-choice="1"]');
   if(await p.locator('[data-new-choice="0"]').getAttribute('aria-pressed')!=='false')throw Error('the old destination remained selected');
   if(await p.locator('[data-new-choice="1"]').getAttribute('aria-pressed')!=='true')throw Error('the board did not select the answer');
   await click('#step-preview');
   await p.locator('.step-activity-preview .step-visited').first().waitFor();
   await click('#new-check');
   if(!(await p.locator('#new-reason').innerText()).includes('その場で右に回る'))throw Error('movement explanation missing');
   await click('#new-next');
   const west=p.locator('.task-controls [data-new-choice="0"]');
   await west.focus();await p.keyboard.press('Space');
   if(await p.locator('[data-step-choice="0"]').getAttribute('data-selected')!=='true')throw Error('the keyboard selection did not update its board cell');
   await click('#new-check');
   await click('#new-next');
   await p.locator('#success-dialog[open]').waitFor();
   await p.keyboard.press('Escape');
   await p.locator('#success-dialog').waitFor({state:'hidden'});
   await click('#quest-return');
   await dismiss();
   await p.locator('.windmill-quest-menu').waitFor();
   if(!await lesson.count())throw Error('did not return to the same quest list');
   await click('#windmill-menu-back');
   if(await p.locator('.windmill-quest-menu').isVisible())await click('#windmill-menu-back');
   await click('.open-quest-board');
   await p.locator('#quest-board-name').fill('ノノへのお願いを並べる');
   await p.locator('#quest-board-completed').check();
   await p.locator('#quest-board-area:not([disabled])').selectOption('SDF');
   const row=p.locator('#quest-board-results .quest-board-row').filter({hasText:'ノノへのお願いを並べる'});
   await row.locator('strong').click();
   await p.locator('#quest-board-heading').waitFor({state:'hidden'});
   if(await p.locator('#quest-return').isVisible())await click('#quest-return');
   await dismiss();
   await p.locator('.windmill-quest-menu').waitFor();
   await click('#windmill-menu-back');
   if(await p.locator('.windmill-quest-menu').isVisible())await click('#windmill-menu-back');
   await click('.open-quest-board');
   const savedArea=p.locator('#quest-board-area:not([disabled])');
   if(await savedArea.inputValue()!=='SDF'||await p.locator('#quest-board-name').inputValue()!=='ノノへのお願いを並べる'){
    throw Error('the board forgot its search after opening a quest');
   }
   await click('#quest-board-progress');
   const record=p.locator('.adventure-record[open]');
   await record.waitFor();
   if(!await record.evaluate(dialog=>document.activeElement.id==='adventure-record-heading'&&dialog.scrollTop===0)){
    throw Error('the learning record did not begin at its heading');
   }
   await click('.learning-notes > summary');
   await p.locator('#learning-notes-area:not([disabled])').selectOption('SDF');
   await p.locator('.learning-notes-list').getByText('ノノへのお願いを並べる').waitFor();
   await p.keyboard.press('Escape');
   await p.locator('.adventure-board[open] #quest-board-name').waitFor();
   await p.locator('#quest-board-name').fill('木立');
   const keyboardRow=p.locator('#quest-board-results .quest-board-row').filter({hasText:'木立'}).first();
   await keyboardRow.focus();
   await p.keyboard.press('Enter');
   await p.locator('#accept').waitFor();
   if(errors.length)throw Error(errors.join(' / '));
   runs.push({viewport,talk,intro,check,back});
  }catch(error){
   throw Error(error.message+' at '+(await p.locator('h1').allTextContents()).join(' / ')+' Errors: '+errors.join(' / '));
  }finally{await context.close();}
 }
 return {ok:true,runs};
}
