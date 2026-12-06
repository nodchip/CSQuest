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
   const quest=p.getByRole('button',{name:/赤い花札を数える装置を直す/});
   const report=p.locator('#workshop-build-trial-results');
   const open=async()=>{
    await click('#workshop-open-quests');
    const link=p.locator('[data-board-quest="workshop-build-counter"]');
    const group=p.getByRole('button',{name:/工房の近くを手伝う/});
    while(!await link.count()&&!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('quest group missing: '+await p.locator('main').innerText());
     await next.click();
    }
    if(!await link.count())await group.click();
    if(!await link.isVisible())await click('.quest-nav-practice > summary');
   };
   for(const selector of ['#new','#next','#accept','[data-command="forward"]','[data-command="forward"]','#execute'])await click(selector);
   const openingDone=p.locator('#success-dialog[open]'),openingReview=p.locator('#open-result:visible');
   await openingDone.or(openingReview).first().waitFor();
   if(!await openingDone.isVisible())await openingReview.click();
   await click('#return');await click('#back');
   await open();await quest.click();
   if(!(await p.locator('#new-briefing').innerText()).includes('動かせる版を作る道具'))throw Error('the workshop tools are not introduced before the task');
   if((await p.locator('.speech .dialogue').innerText()).includes('ビルド'))throw Error('build terminology leaked into dialogue');
   await choose([0]);await check();
   if(await p.evaluate(()=>document.activeElement.id)!=='new-step')throw Error('next heading lacks focus');
   await choose([0]);
   await p.locator('#workshop-build-trial').focus();await p.keyboard.press('Space');
   if(!(await report.innerText()).includes('組み立てが止まりました。2番'))throw Error('build diagnosis missing');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial summary not focused');
   await choose([1]);await resume();
   if(!(await choice(1).innerText()).startsWith('2番'))throw Error('partial build steps not restored');
   await choose([2,3]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('この順で試す'))throw Error('untested build plan accepted');
   await click('#workshop-build-trial');
   if(!(await report.innerText()).includes('道具は3枚と答えました。赤い札は2枚です'))throw Error('bad result not shown after clean build');
   await check();await choose([1]);await check();
   await choose([0,2,3,4]);await click('#workshop-build-trial');
   if(!(await report.innerText()).includes('1枚目の赤')||!(await report.innerText()).includes('今の状態ではできません'))throw Error('wrong breakpoint not diagnosed');
   await choose([0,2,3,4,1,2]);await resume();
   if(!(await choice(2).innerText()).startsWith('2番'))throw Error('partial debug steps not restored');
   await choose([3,4]);await click('#workshop-build-trial');
   if(!(await report.innerText()).includes('2枚目の青の札を調べました。道具は2枚と数えました。ここまでに赤い札は1枚'))throw Error('first divergence not shown');
   await check();
   await choose([0,2,1,3]);await click('#workshop-build-trial');
   if(!(await report.innerText()).includes('道具は3枚と答えました。赤い札は2枚です'))throw Error('stale artifact not shown');
   await choose([2,1,3,1,2,3]);await click('#workshop-build-trial');
   if(!(await report.innerText()).includes('札を入れずに試しました。道具は0枚と答えました。赤い札の枚数と同じです'))throw Error('repaired artifact results missing');
   await check();await choose([2]);await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('ブレークポイント'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-workshop-build-counter.webp"]');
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
