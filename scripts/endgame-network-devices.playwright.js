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
     place:'sky',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const open=async()=>{
    await click('#sky-open-quests');
    for(let i=0;i<20;i++){
     const category=p.getByRole('button',{name:/宛先と送り方を確かめる/});
     if(await category.count()){await category.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('network devices category missing');
   };
   const quest=p.getByRole('button',{name:/知らせをつなぐ機器を見分ける/});
   await resume();await open();await quest.click();
   const check=async()=>{
    await click('#new-check');
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   const answer=async index=>{await choice(index).click();await check();};
   await choice(0).focus();await p.keyboard.press('Space');await check();
   if(!(await p.locator('#new-status').innerText()).includes('空中の無線が入りません'))throw Error('AP feedback missing');
   await choice(0).click();await answer(2);
   if(await p.evaluate(()=>document.activeElement.id)!=='new-step')throw Error('next question lacks focus');
   await answer(2);await answer(0);
   await choice(2).click();await resume();
   if(!(await p.locator('#new-step').innerText()).includes('4 / 6')||await choice(2).getAttribute('aria-pressed')!=='true')throw Error('switch choice lost on reload');
   await check();
   await answer(0);
   if(!(await p.locator('#new-status').innerText()).includes('直接手渡せる網にはいません'))throw Error('wrong gateway choice not explained');
   await choice(0).click();await answer(1);
   await answer(2);
   if(!(await p.locator('#new-status').innerText()).includes('5から4になります'))throw Error('router TTL feedback missing');
   await choice(2).click();await answer(0);
   if(!await p.locator('#success-dialog').isVisible())throw Error('success dialog missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result',null,{timeout:3000});
   await click('#open-result');await click('#finish');
   await resume();
   const art=p.locator('img[src$="result-tower-network-devices.webp"]');
   await art.evaluate(img=>img.decode());
   if(!await art.evaluate(img=>img.naturalWidth>0&&img.naturalWidth===Number(img.getAttribute('width'))&&img.naturalHeight===Number(img.getAttribute('height'))))throw Error('result art dimensions differ from the declared size');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
