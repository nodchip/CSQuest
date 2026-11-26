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
     'observatory-prepare-records','observatory-learning-curves','observatory-penalty-tuning','observatory-model-search'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const trial=p.locator('#observatory-probability-ranking-trial');
   const report=p.locator('#observatory-probability-ranking-trial-results');
   const quest=p.getByRole('button',{name:/花の見込みから仕分けを決める/});
   const open=async()=>{
    await click('#observatory-open-quests');
    const group=p.getByRole('button',{name:/鑑定の方法を比べる/});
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
   await resume();await open();await quest.click();
   await choose([0,2,3]);await trial.focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('確率は 20％','確率は 50％','確率は 80％');await click('#new-check');
   await choose([1,3]);await resume();
   if(await choice(3).getAttribute('aria-pressed')!=='true')throw Error('partial sequence not restored');
   await choose([2,0]);await trial.click();await claim('最初は -0.250','対数損失 0.693');await click('#new-check');
   await choose([1]);await trial.click();await claim('検証の対数損失 0.176');await click('#new-check');
   await choose([0]);await trial.click();await click('#new-check');
   if(!(await p.locator('#new-step').innerText()).includes('4 / 6'))throw Error('wrong threshold conclusion accepted');
   await choose([0,1,3]);await trial.click();await claim('しきい値 0.8','誤って拾う 0');await click('#new-check');
   await choose([0,2,3]);await trial.click();await claim('曲線の下の面積（AUC）は 1.000','AUC は 0.875');
   const graph=report.locator('canvas');
   if(await graph.getAttribute('aria-hidden')!=='true'||!(await report.locator('figcaption').innerText()).includes('横軸は誤って拾った割合'))throw Error('graph explanation missing');
   if(!await graph.evaluate(canvas=>canvas.getContext('2d').getImageData(0,0,1,1).data[3]===255))throw Error('curve not rendered');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('ROC report overflow');
   await click('#new-check');
   await choose([0,2]);await trial.click();await claim('確率と正解の平均二乗誤差 0.027','実際のヴァージニカの割合');await click('#new-check');
   if(!(await p.locator('#success-dialog').innerText()).includes('ロジスティック回帰'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-observatory-probability-ranking.webp"]');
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
