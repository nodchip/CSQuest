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
   const quest=p.getByRole('button',{name:/薬草の受け渡しの約束を書く/});
   const report=p.locator('#workshop-contract-trial-results');
   const open=async()=>{
    await click('#workshop-open-quests');
    const link=p.locator('[data-board-quest="workshop-order-contract"]');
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
   await choose([2]);await check();
   if(await p.evaluate(()=>document.activeElement.id)!=='new-step')throw Error('next heading lacks focus');
   await choose([0,2,4,7]);
   await p.locator('#workshop-contract-trial').focus();await p.keyboard.press('Space');
   if(!(await report.innerText()).includes('道具は「在庫不足」と知らせ、在庫は1束になります。選んだ説明では、「在庫不足」と知らせ、在庫は-2束になります。'))throw Error('incorrect inventory promise not exposed');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial summary not focused');
   await resume();
   for(const index of [0,2,4,7]){
    if(!await choice(index).isChecked())throw Error('partially written contract not restored');
   }
   await choose([6]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('説明と道具を比べる'))throw Error('untested contract accepted');
   await click('#workshop-contract-trial');
   if((await report.locator('li').allTextContents()).filter(line=>line.endsWith('説明どおりです。')).length!==5)throw Error('valid contract must match all five trials');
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
