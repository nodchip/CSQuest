async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=async selector=>{
    await p.locator(selector).click({timeout:8000});
    if(selector!=='#new-check')return;
    const next=p.locator('#new-next');
    if(!await next.isVisible())return;
    if(!(await p.locator('#new-reason').innerText()).trim())throw Error('missing correct answer explanation');
    await next.click();
   };
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"], [data-group-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices){
    const option=choice(index);
    await option.waitFor({timeout:8000});
    if(await option.getAttribute('type')==='radio')await option.check();
    else await option.click();
   }};
   const check=()=>click('#new-check');
   const trial=()=>click('#guide-release-trial');
   const report=p.locator('#guide-release-trial-results');
   const quest=p.getByRole('button',{name:/案内の出典を残し、誤りを直す/});
   const open=async()=>{
    await click('#guide-open-quests');
    const group=p.getByRole('button',{name:/案内の公開と訂正/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('guide release group missing');
     await next.click();
    }
    await group.click();
   };
   await resume();await open();await quest.click();
   await choose([0]);await check();await choose([1]);await check();
   await choose([1,2,3,5]);await p.locator('#guide-release-trial').focus();await p.keyboard.press('Space');
   if(!(await report.innerText()).includes('閲覧の許可だけでは、このひな形を再配布できません'))throw Error('permission problem not reported');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('report heading not focused');
   await resume();
   if(!await choice(2).isChecked()||!await choice(5).isChecked())throw Error('partial notice plan not restored');
   await choose([0]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('配布する内容を確かめる'))throw Error('notice version accepted without a trial');
   await trial();await check();
   for(const index of [1,2,2]){await choose([index]);await check();}
   await choose([0,1,2,4]);await trial();
   if(!(await report.innerText()).includes('窓口の旧版が残りました'))throw Error('old copies not reported');
   await choose([4]);await resume();
   if(!(await choice(2).innerText()).startsWith('3番'))throw Error('correction order not restored');
   await choose([3]);await trial();
   if(!(await report.innerText()).includes('二つの窓口とも旧版から修正版に差し替わりました'))throw Error('neither distribution confirmation nor two locations');
   await check();await choose([1]);await check();
   const dialog=p.locator('#success-dialog');
   const lesson=await dialog.innerText();
   if(!lesson.includes('ACM の倫理規範')||!lesson.includes('MITライセンス'))throw Error('lesson missing');
   const sources=dialog.locator('details').filter({hasText:'出典'});
   await sources.locator('summary').click();
   if(await sources.getByRole('link').count()!==2)throw Error('lesson sources missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-guide-release-duty.webp"]');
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
