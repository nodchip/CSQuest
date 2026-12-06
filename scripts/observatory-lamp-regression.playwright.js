async page=>{
 const results=[];
 for(const width of [213,390,1200]){
  const context=await page.context().browser().newContext({viewport:{width,height:900}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','observatory-devices','observatory-iris-fieldwork'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const check=async()=>{
    await click('#new-check');
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   const trial=p.locator('#observatory-lamp-regression-trial');
   const report=p.locator('#observatory-lamp-regression-trial-results');
   const quest=p.getByRole('button',{name:/灯りの明るさを数値で予測する/});
   const open=async()=>{
    await click('#observatory-open-quests');
    const group=p.getByRole('button',{name:/予測の方法を試す/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('observatory quest group missing');
     await next.click();
    }
    await group.click();
   };
   await resume();await open();await quest.click();
   await choose([0,2]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('明るさを測った手本を見る'))throw Error('accepted without trial');
   await trial.focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   if(!(await report.innerText()).includes('3 時間の手本'))throw Error('numeric target missing');
   await check();
   await choose([0,1,3]);await trial.click();
   if(!(await report.innerText()).includes('傾き 2.50、切片 0.00'))throw Error('outlier effect on line missing');
   await check();
   await choose([1]);await trial.click();
   if(!(await report.innerText()).includes('7.50 → 76.25 → 781.72'))throw Error('large learning rate counterexample missing');
   await check();
   if(!(await p.locator('#new-step').innerText()).includes('3 / 6'))throw Error('incorrect gradient answer accepted');
   await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('gradient choice not restored');
   await choose([1,0,2,3]);await trial.click();await check();
   await choose([0,1]);await trial.click();
   if(!(await report.innerText()).includes('平均は 4.67 目盛'))throw Error('nearest regression estimate missing');
   await check();
   await choose([0,1,2]);await trial.click();
   if(!(await report.innerText()).includes('平均絶対誤差なら0、平均二乗誤差なら3'))throw Error('metric ranking missing');
   await check();
   await choose([0,1,3]);await trial.click();
   const tested=await report.innerText();
   if(!tested.includes('平均絶対誤差 0.38')||!tested.includes('4時間の予測は 10.00'))throw Error('held-out extrapolation missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('trial horizontal overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('近傍回帰'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-observatory-lamp-regression.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1200)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('ending horizontal overflow');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
