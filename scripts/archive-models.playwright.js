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
   const trial=p.locator('#archive-models-trial');
   const report=p.locator('#archive-models-trial-results');
   const quest=p.getByRole('button',{name:/四つの門が扱える巻物を比べる/});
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
   await choose([2]);await trial.focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   if(!(await report.innerText()).includes('入力の長さに比例'))throw Error('linear bound missing');
   await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 5'))throw Error('wrong memory comparison advanced');
   await choose([2,0,1,3,4]);await trial.click();await check();
   await choose([2]);await trial.click();
   if(!(await report.innerText()).includes('abaは A → A → D → D'))throw Error('dead state counterexample missing');
   await resume();
   if(await choice(2).getAttribute('aria-pressed')!=='true')throw Error('regular-language selection not restored');
   await choose([2,0,1]);await trial.click();await check();
   await choose([0,2,3]);await trial.click();
   const tapes=await report.innerText();
   if(!tapes.includes('aabb の山札の深さは 0 → 1 → 2 → 1 → 0')||!tapes.includes('通らない。三色の文法では作れない'))throw Error('stack and tape comparison missing');
   await check();
   await choose([0,2,3]);await trial.click();
   const machine=await report.innerText();
   if(!machine.includes('一手ではまだ実行中。二手で 10')||!machine.includes('初めと同じになり、同じ動きを繰り返します'))throw Error('halting versus cutoff evidence missing');
   await check();
   await choose([0,1,2,4]);await trial.click();
   const tested=await report.innerText();
   if(!tested.includes('正規言語・文脈自由言語・文脈依存言語・チューリング認識可能な言語')||!tested.includes('停止問題の決定不能性'))throw Error('strict inclusion explanation missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('trial horizontal overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('チョムスキー階層'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-archive-models.webp"]');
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
