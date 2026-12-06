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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing',
     'guide-needs','guide-signs','observatory-devices','observatory-iris-fieldwork','observatory-lamp-regression',
     'observatory-prepare-records','observatory-learning-curves','observatory-penalty-tuning','observatory-model-search',
     'observatory-probability-ranking','observatory-decision-tree','observatory-tree-votes','observatory-feature-basis'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const trial=p.locator('#observatory-learned-features-trial');
   const report=p.locator('#observatory-learned-features-trial-results');
   const quest=p.getByRole('button',{name:/二枚の鏡が覚えた模様を調べる/});
   const open=async()=>{
    await click('#observatory-open-quests');
    const group=p.getByRole('button',{name:/測定値から手がかりを作る/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('observatory quest group missing');
     await next.click();
    }
    await group.click();
   };
   const claim=async(...expected)=>{
    const text=await report.innerText();
    for(const phrase of expected)if(!text.includes(phrase))throw Error('missing report text: '+phrase);
   };
   const check=async()=>{
    await click('#new-check');
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   await resume();await open();await quest.click();
   await choose([0,1,3]);await trial.focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('一段目の二つの値','二段目の二つの値','確率 0.2859');
   await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 5'))throw Error('labels accepted as input');
   await choose([1,2]);await trial.click();await check();
   await choose([1]);await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('partially selected cards not restored');
   await choose([2,3]);await trial.click();await claim('勾配 -0.01695','0.76811 → 0.71932');await check();
   await choose([0,1,3]);await trial.click();await claim('2000回更新後。訓練の対数損失 0.00164');
   if(await report.locator('canvas').count()!==1||!(await report.locator('figcaption').innerText()).includes('縦軸は損失'))throw Error('training curve missing');
   await check();
   await choose([0,1,3]);await trial.click();await claim('訓練前の二段目','訓練後の一段目','訓練後の二段目');
   const graphs=report.locator('canvas');
   if(await graphs.count()!==3)throw Error('hidden layer graphs missing');
   for(const graph of await graphs.all()){
    if(await graph.getAttribute('aria-hidden')!=='true'||!await graph.evaluate(canvas=>canvas.getContext('2d').getImageData(0,0,1,1).data[3]===255))throw Error('hidden layer graph not drawn');
   }
   if((await report.locator('figcaption').allTextContents()).some(caption=>!caption.includes('丸は種類0、四角は種類1')))throw Error('marker descriptions missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('feature plot overflow');
   await check();
   await choose([1,2,3]);await trial.click();await claim('片方だけ明るいかを当てると 4/8 件','片方だけ明るいかを当てると 6/8 件','横が明るいかを当てると 8/8 件');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('ニューラルネットワーク'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-observatory-learned-features.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1200)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('ending overflow');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
