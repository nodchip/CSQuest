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
   const quest=p.getByRole('button',{name:/灯りの在庫を式で確かめる/});
   const open=async()=>{
    await click('#workshop-open-quests');
    await p.getByRole('button',{name:/工房の近くを手伝う/}).click();
   };
   for(const selector of ['#new','#next','#accept','[data-command="forward"]','[data-command="forward"]','#execute','#return','#back'])await click(selector);
   await open();await quest.click();
   await choice(0).focus();
   await p.keyboard.press('Space');
   await choice(1).click();
   await resume();
   for(const index of [0,1]){
    if(await choice(index).getAttribute('aria-pressed')!=='true')throw Error('saved selections missing');
   }
   await click('#new-check');
   if(!(await p.locator('#new-status').innerText()).includes('足し算'))throw Error('incomplete answer feedback missing');
   await choice(2).click();await click('#new-check');
   if(await p.evaluate(()=>document.activeElement.id)!=='new-step')throw Error('next heading lacks focus');
   for(const indices of [[0,2,3],[2],[0],[1],[2],[0],[2],[1]]){
    for(const index of indices)await choice(index).click();
    await click('#new-check');
   }
   if(!(await p.locator('#success-dialog').innerText()).includes('値の型によって演算の結果が変わります'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const artwork=p.locator('img[src$="result-workshop-expressions.webp"]');
   await artwork.evaluate(img=>img.decode());
   if(await artwork.evaluate(img=>img.naturalWidth)<1200)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('quest completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
