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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'mid-archive',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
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
   const trial=p.locator('#archive-list-scrolls-trial');
   const report=p.locator('#archive-list-scrolls-trial-results');
   const quest=p.getByRole('button',{name:/受理された巻物を帳面に載せる/});
   const open=async()=>{
    await click('#archive-open-quests');
    const group=p.getByRole('button',{name:/文庫と橋を手入れする/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('archive quest group missing');
     await next.click();
    }
    await group.click();
   };
   await resume();await open();await quest.click();
   await choose([0,1,3]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('認識器と判定器を比べる'))throw Error('accepted without trial');
   await trial.focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   if(!(await report.innerText()).includes('受理せず続く。同じ条件を調べる判定器は 拒否して停止'))throw Error('recognizer and decider distinction missing');
   await check();
   await choose([1]);await trial.click();
   if(!(await report.innerText()).includes('b を調べ始められません'))throw Error('serial model should block');
   await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('serial rule selection not restored');
   await choose([1,0,2,3]);await trial.click();
   if(!(await report.innerText()).includes('帳面に載った順は b・aa'))throw Error('fair scheduler should list early words');
   await check();
   await choose([1,2]);await trial.click();
   if(!(await report.innerText()).includes('5巡の時点で bb はまだ見つからない。'))throw Error('limited evidence missing');
   if(!(await report.innerText()).includes('aaaa は 17 巡目、より短い bbb はその後の 18 巡目'))throw Error('nonshortlex output missing');
   await check();
   await choose([1,0,2]);await trial.click();
   if(!(await report.innerText()).includes('LQbR には HR が現れていません'))throw Error('rewrite order witness missing');
   await choose([1,0,2,0,1,2]);await trial.click();
   if(!(await report.innerText()).includes('LKb → b。'))throw Error('terminal-only derivation missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('trial horizontal overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('帰納的可算'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-archive-list-scrolls.webp"]');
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
