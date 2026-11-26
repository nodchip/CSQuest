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
   const check=()=>click('#new-check');
   const trial=p.locator('#archive-sort-work-trial');
   const report=p.locator('#archive-sort-work-trial-results');
   const quest=p.getByRole('button',{name:/魔石の並べ方と手間を調べる/});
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
   await choose([0,2]);await trial.focus();await p.keyboard.press('Space');
   if(!(await report.innerText()).includes('順序が入れ替わりました'))throw Error('unstable insertion counterexample missing');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await choose([2,1]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('札を１枚ずつ入れる'))throw Error('accepted without trial');
   await trial.click();
   if(!(await report.innerText()).includes('整列済みの部分は 1・2A・2B'))throw Error('stable result missing');
   await check();
   await choose([1]);await trial.click();
   if(!(await report.innerText()).includes('順も変わりませんでした'))throw Error('selection control missing');
   await choose([1,0]);await trial.click();
   if(!(await report.innerText()).includes('1枚目を確定したあと 1・2B・2A'))throw Error('unstable selection counterexample missing');
   await check();
   await choose([0,4]);await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true'||await choice(4).getAttribute('aria-pressed')!=='true')throw Error('partial reasoning selection not restored');
   await choose([4,1,2]);await trial.click();
   if(!(await report.innerText()).includes('32枚。挿入ソートは昇順 31回、逆順 496回。選択ソートは昇順 496回、逆順 496回。'))throw Error('growth measurements missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('trial horizontal overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('安定'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-archive-sort-work.webp"]');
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
