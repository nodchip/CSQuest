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
   const trial=p.locator('#archive-reductions-trial');
   const report=p.locator('#archive-reductions-trial-results');
   const quest=p.getByRole('button',{name:/受け取る巻物のない門を比べる/});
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
   await choose([3]);await trial.focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   if(!(await report.innerText()).includes('2手で打ち切ると、あとで停止する元の手順でも 0 を拒否'))throw Error('cutoff counterexample missing');
   await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 5'))throw Error('cutoff accepted');
   await choose([3,0,1,2]);await trial.click();
   if(!(await report.innerText()).includes('5手目の 0 は受理'))throw Error('full gate evidence missing');
   await check();
   await choose([0,2,3]);await trial.click();
   if(!(await report.innerText()).includes('その答えを逆にして元の停止を判定'))throw Error('mapping direction missing');
   await check();
   await choose([1]);await trial.click();
   if(!(await report.innerText()).includes('比較の相手が受理する集合は すべての列'))throw Error('wrong comparison witness missing');
   await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('wrong peer selection not restored');
   await choose([1,0,2]);await trial.click();
   if(!(await report.innerText()).includes('通れる巻物なし。相手の門を通る巻物と等しい'))throw Error('empty comparison witness missing');
   await check();
   await choose([0,1,3]);await trial.click();
   if(!(await report.innerText()).includes('拒否して止まる手順'))throw Error('acceptance and halting distinction missing');
   await check();
   await choose([0,1,2]);await trial.click();
   const tested=await report.innerText();
   if(!tested.includes('通れる巻物が一つもない場合には当てはまらず、0 だけが通る場合には当てはまります')||!tested.includes('同じ印を通すまま変えられる'))throw Error('Rice property boundary missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('trial horizontal overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('Rice の定理'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-archive-reductions.webp"]');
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
