async page=>{
 const results=[];
 for(const width of [213,390,1200]){
  const context=await page.context().browser().newContext({viewport:{width,height:900}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  try{
   await p.goto(new URL('./',page.url()).href);
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const check=()=>click('#new-check');
   const quest=p.getByRole('button',{name:/給油に足りない本数を数える道具を作る/});
   const report=p.locator('#workshop-function-trial-results');
   const open=async()=>{
    await click('#workshop-open-quests');
    await p.getByRole('button',{name:/工房の近くを手伝う/}).click();
   };
   for(const selector of ['#new','#next','#accept','[data-command="forward"]','[data-command="forward"]','#execute','#return','#back'])await click(selector);
   await open();await quest.click();
   await choose([0,2,3]);await check();
   if(await p.evaluate(()=>document.activeElement.id)!=='new-step')throw Error('next heading lacks focus');
   await choose([3,0,2]);
   await p.locator('#workshop-function-trial').focus();await p.keyboard.press('Space');
   if(!(await report.innerText()).includes('3件中1件成功'))throw Error('reversed subtraction outcome missing');
   if(!(await report.innerText()).includes('期待値 4、返った答え 0'))throw Error('returned value missing');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial summary not focused');
   await choose([3,0,2,1,0]);
   await resume();
   if(!(await choice(1).innerText()).startsWith('1番')||!(await choice(0).innerText()).startsWith('2番'))throw Error('partial construction not restored');
   await choose([2]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('この数え方を試す'))throw Error('untested construction accepted');
   await click('#workshop-function-trial');
   if(!(await report.innerText()).includes('3件中3件成功'))throw Error('correct construction failed');
   await check();
   for(const index of [1,2,0,1,2,0]){await choose([index]);await check();}
   if(!(await p.locator('#success-dialog').innerText()).includes('カプセル化'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-workshop-functions.webp"]');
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
