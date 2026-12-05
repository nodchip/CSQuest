async page=>{
 const results=[];
 for(const width of [213,390,1200,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===1280?800:width===390?844:900}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  try{
   await p.goto(new URL('./',page.url()).href);
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"]`);
   const check=async()=>{
    await click('#new-check');
    const next=p.locator('#new-next');
    if(!await next.isVisible())return;
    if(!(await p.locator('#new-reason').innerText()).startsWith('正解'))throw Error('missing correct answer explanation');
    await next.click();
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await check();};
   const quest=p.locator('[data-board-quest="workshop-recursion-choice"]');
   const open=async()=>{
    await click('#workshop-open-quests');
    if(!await quest.count())await p.getByRole('button',{name:/工房の近くを手伝う/}).click();
    if(!await quest.isVisible())await click('.quest-nav-practice > summary');
   };
   for(const selector of ['#new','#next','#accept','[data-command="forward"]','[data-command="forward"]','#execute','#open-result','#return','#back'])await click(selector);
   await open();await quest.click();
   await answer([2]);
   if(!(await p.locator('#new-status').innerText()).includes('内側'))throw Error('same-input explanation missing');
   await answer([2,0]);
   if(await p.evaluate(()=>document.activeElement.id)!=='new-step')throw Error('next heading lacks focus');
   for(const index of [1,2])await answer([index]);
   await choice(2).focus();await p.keyboard.press('Space');await choice(1).click();
   await resume();
   if(!(await choice(2).innerText()).startsWith('1番')||!(await choice(1).innerText()).startsWith('2番'))throw Error('order missing after resume');
   await answer([0,3]);
   for(const index of [1,2,0,1])await answer([index]);
   if(!(await p.locator('#success-dialog').innerText()).includes('基底に向かう変化'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-workshop-recursion-choice.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1200)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
