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
   const quest=p.getByRole('button',{name:/歩きながら知らせを受け取る/});
   const open=async()=>{
    await click('#sky-open-quests');
    for(let i=0;i<20;i++){
     const group=p.getByRole('button',{name:/宛先と送り方を確かめる/});
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('mobility group missing');
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await click('#new-check');};
   await resume();
   await open();
   await quest.click();
   await answer([1]);
   if(!(await p.locator('#new-status').innerText()).includes('干渉'))throw Error('frequency reuse feedback missing');
   await choice(1).click();
   await choice(0).focus();
   await p.keyboard.press('Space');
   await click('#new-check');
   if(await p.evaluate(()=>document.activeElement.id)!=='new-step')throw Error('next question lacks focus');
   await choice(1).click();
   await choice(0).click();
   await resume();
   if(!(await choice(1).innerText()).startsWith('1番')||!(await choice(0).innerText()).startsWith('2番'))throw Error('registration order was lost');
   await answer([2]);
   if(!(await p.locator('#new-status').innerText()).includes('呼び出す範囲'))throw Error('wrong registration order accepted');
   await choice(0).click();
   await answer([0]);
   for(const index of [2,1,0])await answer([index]);
   await answer([0,2]);
   await answer([1]);
   await answer([0]);
   if(!(await p.locator('#new-status').innerText()).includes('IP アドレスが変わる'))throw Error('subnet feedback missing');
   await choice(0).click();
   await answer([2]);
   if(!await p.locator('#success-dialog').isVisible())throw Error('success dialog missing');
   if(!(await p.locator('#success-dialog').innerText()).includes('登録区域'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result',null,{timeout:3000});
   await click('#open-result');
   await click('#finish');
   await resume();
   const art=p.locator('img[src$="result-tower-mobile-handoff.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)!==1672)throw Error('result art did not load');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await click('#new-back');
   await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
