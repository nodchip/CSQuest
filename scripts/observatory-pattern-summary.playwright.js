async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  p.setDefaultTimeout(7500);
  let stage='open';
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','observatory-cloud-model','observatory-som-grid','observatory-lamp-counts','observatory-clock-waits','observatory-bell-conditions','observatory-lamp-averages','observatory-forecast-tools','observatory-wind-records','observatory-brightness-inference','observatory-curve-fit'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#observatory-open-quests').click();
    const group=p.getByRole('button',{name:/観測の特徴と調べ方を確かめる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('pattern summary group missing');
   };
   const quest=p.getByRole('button',{name:/風と光の記録から変化を残す/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["共分散3をその積5","点を軸上の位置に置き換えて失う","軸までの距離の二乗は2","合計8の残り半分","強風があった一日","今日と前の2日"];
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
   const trial=async()=>{
    await p.locator('#observatory-pattern-summary-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('probability expressions overflow');
   };
   const report=p.locator('#observatory-pattern-summary-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='correlation and principal components';
   await answer(2);await mustShow('3を5で割ります');
   await mustShow("単位の影響を除いた値");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('covariance confused with correlation');
   await choice(2).click();await choice(1).focus();await p.keyboard.press('Enter');await trial();
   await mustShow('標準偏差の積で割ると 0.6');
   const canvas=report.locator('canvas');
   if(await canvas.getAttribute('aria-hidden')!=='true')throw Error('plot announces alongside its text counterpart');
   if(!await canvas.evaluate(el=>el.getContext('2d').getImageData(0,0,el.width,el.height).data.some((color,i)=>i%4===2&&color===125)))throw Error('scatter points missing');
   await mustShow('点は (-3, -1)');await check();
   await answer(0);
   await answer(0);await mustShow('横軸へ写す');
   await choice(0).click();await choice(2).click();await resume();
   if(await choice(2).getAttribute('aria-pressed')!=='true')throw Error('selected axis was not restored');
   await trial();await mustShow('平均二乗誤差は 2、5、8');await check();
   await choice(0).click();await trial();await mustShow('平均二乗誤差は 4、4、4');await check();
   stage='smoothing in a fixed window';
   await answer(0);await mustShow('幅1の移動平均');
   await choice(0).click();await choice(1).click();await trial();await mustShow('4日目は 3.2');await check();
   await answer(1);await mustShow('値が0であることは別');
   await choice(1).click();await choice(2).focus();await p.keyboard.press('Space');await trial();
   await mustShow('6日目までの観測');await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('主成分分析'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-observatory-pattern-summary.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
