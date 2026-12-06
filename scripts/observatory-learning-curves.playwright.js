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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','observatory-devices','observatory-iris-fieldwork','observatory-lamp-regression','observatory-prepare-records'];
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
   const trial=p.locator('#observatory-learning-curves-trial');
   const report=p.locator('#observatory-learning-curves-trial-results');
   const quest=p.getByRole('button',{name:/手本に合いすぎる予測を調べる/});
   const open=async()=>{
    await click('#observatory-open-quests');
    const group=p.getByRole('button',{name:/予測のばらつきを調べる/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('observatory quest group missing');
     await next.click();
    }
    await group.click();
   };
   await resume();await open();await quest.click();
   await choose([1]);await trial.focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   if(!(await report.innerText()).includes('訓練の平均二乗誤差 0、別の測定で 0.25'))throw Error('overfitting example missing');
   await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 4'))throw Error('training accuracy alone accepted');
   await choose([1,0,2,3]);await trial.click();await check();
   await choose([0,1,3]);await trial.click();
   if(!(await report.innerText()).includes('バイアスの二乗 0、分散 1、'))throw Error('prediction variance missing');
   await check();
   await choose([1]);await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('curve answer not restored');
   await choose([1,0,2,3]);await trial.click();
   const graph=report.locator('canvas'),caption=report.locator('figcaption');
   if(!(await caption.innerText()).includes('横軸は訓練の件数')||await graph.getAttribute('aria-hidden')!=='true')throw Error('graph labels missing');
   if(!await graph.evaluate(canvas=>canvas.getContext('2d').getImageData(0,0,1,1).data[3]===255))throw Error('curve not rendered');
   const curve=await report.innerText();
   if(!curve.includes('検証 75％')||!curve.includes('75％ から 85％'))throw Error('text equivalent missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('curve horizontal overflow');
   await check();
   await choose([0,1,3]);await trial.click();
   const tested=await report.innerText();
   if(!tested.includes('より単純な方法')||!tested.includes('テストの記録を取り置き'))throw Error('mitigation missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('trial horizontal overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('過学習'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-observatory-learning-curves.webp"]');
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
