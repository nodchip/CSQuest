async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}});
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
   const reasons=["次のbを見つけられます","前に写した印の後ろ","ab#ab になります","24手かかります"];
   let reviewed=0;
   const check=async()=>{
    await p.locator('#new-check').click();
    const reason=p.locator('#new-reason');
    if(!await reason.isVisible())return;
    const text=await reason.innerText();
    if(!text.includes(reasons[reviewed]))throw Error('missing explanation '+reasons[reviewed]+': '+text);
    reviewed++;
    await p.keyboard.press('Enter');
   };
   const trial=p.locator('#archive-copy-tape-trial');
   const report=p.locator('#archive-copy-tape-trial-results');
   const quest=p.getByRole('button',{name:/帯の右側に印を写す/});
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
   if(!(await report.innerText()).includes('同じ a を写します'))throw Error('unmarked source counterexample missing');
   if(!(await report.innerText()).includes("同じaをまた見つけてしまい"))throw Error('choice-specific explanation missing');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await choose([3,0,1,2]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('複写する印を探して試す'))throw Error('accepted without trial');
   await trial.click();
   if(!(await report.innerText()).includes('2 回目の複写で XY#ab。'))throw Error('marked source trace missing');
   await check();
   await choose([3]);await trial.click();
   if(!(await report.innerText()).includes('まだ右の空きに書いていません'))throw Error('early return counterexample missing');
   await resume();
   if(await choice(3).getAttribute('aria-pressed')!=='true')throw Error('carry selection not restored');
   await choose([3,0,1,2]);await trial.click();await check();
   await choose([2]);await trial.click();
   if(!(await report.innerText()).includes('aa#ab'))throw Error('wrong restoration witness missing');
   await choose([2,0]);await trial.click();
   if(!(await report.innerText()).includes('ab#ab'))throw Error('correct restoration missing');
   await check();
   await choose([0,1,2]);await trial.click();
   const tested=await report.innerText();
   if(!tested.includes('# → #（2 手）')||!tested.includes('区切りの右で止まり Xb#'))throw Error('tape boundary evidence missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('trial horizontal overflow');
   await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('チューリング機械'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-archive-copy-tape.webp"]');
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
