async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  try{
   await p.goto(new URL('./',page.url()).href);
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"], [data-group-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices){
    const option=choice(index);
    await option.waitFor({timeout:8000});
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
   const quest=p.getByRole('button',{name:/門の試験を組み立てる/});
   const report=p.locator('#workshop-gate-trial-results');
   const open=async()=>{
    await click('#workshop-open-quests');
    const link=p.locator('[data-board-quest="workshop-gate-tests"]');
    const group=p.getByRole('button',{name:/工房の近くを手伝う/});
    while(!await link.count()&&!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('quest group missing');
     await next.click();
    }
    if(!await link.count())await group.click();
    if(!await link.isVisible())await click('.quest-nav-practice > summary');
   };
   for(const selector of ['#new','#next','#accept','[data-command="forward"]','[data-command="forward"]','#execute','#open-result','#return','#back'])await click(selector);
   await open();await quest.click();
   await choose([1]);await check();
   if(await p.evaluate(()=>document.activeElement.id)!=='new-step')throw Error('next heading lacks focus');
   await choose([0,1,3,4,6,7]);
   await p.locator('#workshop-gate-trial').focus();await p.keyboard.press('Space');
   if(!(await report.innerText()).includes('印3には「開く」と答える決まりです。選んだ札には「閉じる」と書いてあります。'))throw Error('wrong test expectation not exposed');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial summary not focused');
   await choose([1]);await resume();
   if(!await choice(7).isChecked())throw Error('partial suite not restored');
   await choose([2]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('試験を実行する'))throw Error('unexecuted suite accepted');
   await click('#workshop-gate-trial');
   if(!(await report.innerText()).includes('入力の区分 4 / 4、見つけた試作品の不具合 3 / 3'))throw Error('boundary faults not detected');
   await check();await choose([2]);await check();
   await choose([3,4]);await click('#workshop-gate-trial');
   if(!(await report.innerText()).includes('状態と操作の組 4 / 4、見つけた試作品の不具合 2 / 3'))throw Error('repeat fault gap not shown');
   await choose([4,0]);await click('#workshop-gate-trial');
   if(!(await report.innerText()).includes('状態と操作の組 4 / 4、見つけた試作品の不具合 3 / 3'))throw Error('two test runs did not catch every modeled fault');
   await check();await choose([0]);await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('単体テスト'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-workshop-gate-tests.webp"]');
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
