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
   const trial=p.locator('#archive-halting-review-trial');
   const report=p.locator('#archive-halting-review-trial-results');
   const quest=p.getByRole('button',{name:/鏡の予言が外れる理由を説明する/});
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
   if(!(await report.innerText()).includes('どちらも 111'))throw Error('ambiguous code witness missing');
   await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 5'))throw Error('ambiguous code accepted');
   await choose([3,0,1,2]);await trial.click();await check();
   await choose([0,1,2]);await trial.click();
   if(!(await report.innerText()).includes('逆に動く手順は「止まらない」'))throw Error('opposite rule missing');
   await check();
   await choose([0,1,3]);await trial.click();
   if(!(await report.innerText()).includes('同じ組 (d, d)'))throw Error('self-input witness missing');
   await check();
   await choose([1,2,3]);await trial.click();
   if(!(await report.innerText()).includes('2手目はまだ実行中。5手目には停止'))throw Error('cutoff witness missing');
   await check();
   await choose([1,0,2]);await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('brief selection not restored');
   await trial.click();await check();
   if(!(await p.locator('#new-step').innerText()).includes('5 / 5'))throw Error('incorrect brief order accepted');
   await choose([1,0,2,0,1,2]);await trial.click();
   const tested=await report.innerText();
   if(!tested.includes('どの組にも')||!tested.includes('まだ分からない例を区別して報告'))throw Error('practical briefing missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('trial horizontal overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('停止問題'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-archive-halting-review.webp"]');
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
