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
   const quest=p.getByRole('button',{name:/薬草の受け渡しの約束を書く/});
   const report=p.locator('#workshop-contract-trial-results');
   const open=async()=>{
    await click('#workshop-open-quests');
    await p.getByRole('button',{name:/工房の近くを手伝う/}).click();
   };
   for(const selector of ['#new','#next','#accept','[data-command="forward"]','[data-command="forward"]','#execute','#return','#back'])await click(selector);
   await open();await quest.click();
   await choose([2]);await check();
   if(await p.evaluate(()=>document.activeElement.id)!=='new-step')throw Error('next heading lacks focus');
   await choose([0,2,4,7]);
   await p.locator('#workshop-contract-trial').focus();await p.keyboard.press('Space');
   if(!(await report.innerText()).includes('説明は在庫不足・在庫-2束。道具は在庫不足・在庫1束。不一致'))throw Error('incorrect inventory promise not exposed');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial summary not focused');
   await choose([7]);await resume();
   for(const index of [0,2,4]){
    if(await choice(index).getAttribute('aria-pressed')!=='true')throw Error('partially written contract not restored');
   }
   await choose([6]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('説明と道具を比べる'))throw Error('untested contract accepted');
   await click('#workshop-contract-trial');
   if((await report.locator('li').allTextContents()).filter(line=>line.endsWith('一致。')&&!line.endsWith('不一致。')).length!==5)throw Error('valid contract must match all five trials');
   await check();
   for(const index of [0,1,0]){await choose([index]);await check();}
   if(!(await p.locator('#success-dialog').innerText()).includes('モジュールのコメント'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-workshop-order-contract.webp"]');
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
