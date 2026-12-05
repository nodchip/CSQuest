async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}});
  const p=await context.newPage(),errors=[];
  p.setDefaultTimeout(8000);
  p.on('pageerror',error=>errors.push(String(error)));
  try{
   await p.goto(new URL('./',page.url()).href);
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"], [data-group-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices){
    const option=choice(index);
    await option.waitFor();
    if(await option.getAttribute('type')==='radio')await option.check();
    else await option.click();
   }};
   const check=async()=>{
    await click('#new-check');
    const next=p.locator('#new-next');
    if(!await next.isVisible())return;
    if(!(await p.locator('#new-reason').innerText()).startsWith('正解'))throw Error('missing correct answer explanation');
    await next.click();
   };
   const quest=p.getByRole('button',{name:/二つの給油器を同じ設計で作る/});
   const report=p.locator('#workshop-dispenser-trial-results');
   const open=async()=>{
    await click('#workshop-open-quests');
    const link=p.locator('[data-board-quest="workshop-two-dispensers"]');
    const group=p.getByRole('button',{name:/工房の近くを手伝う/});
    while(!await link.count()&&!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('quest group missing: '+await p.locator('main').innerText());
     await next.click();
    }
    if(!await link.count())await group.click();
    if(!await link.isVisible())await click('.quest-nav-practice > summary');
   };
   for(const selector of ['#new','#next','#accept','[data-command="forward"]','[data-command="forward"]','#execute','#open-result','#return','#back'])await click(selector);
   await open();await quest.click();
   await choose([1]);await check();
   if(await p.evaluate(()=>document.activeElement.id)!=='new-step')throw Error('next heading lacks focus');
   await choose([1,3,4,7]);
   await p.locator('#workshop-dispenser-trial').focus();await p.keyboard.press('Space');
   if(!(await report.innerText()).includes('作成直後の在庫はA 2本、B 2本。'))throw Error('shared configuration not exposed');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial summary not focused');
   await resume();
   for(const index of [1,3,4,7]){
    if(!await choice(index).isChecked())throw Error('partial design not restored');
   }
   await choose([0]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('2台を作って試す'))throw Error('untested design accepted');
   await click('#workshop-dispenser-trial');
   const lines=await report.innerText();
   if(!lines.includes('Aから3本は成功。在庫はA 2本、B 2本。')||!lines.includes('負の数・小数を初期在庫にした作成は両方拒否。'))throw Error('constructor and instance outcomes missing');
   await check();
   for(const index of [2,0,1,2]){await choose([index]);await check();}
   if(!(await p.locator('#success-dialog').innerText()).includes('コンストラクタ'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-workshop-two-dispensers.webp"]');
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
