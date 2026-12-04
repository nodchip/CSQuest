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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','observatory-cloud-model','observatory-som-grid','observatory-lamp-counts','observatory-clock-waits','observatory-bell-conditions','observatory-lamp-averages','observatory-forecast-tools','observatory-wind-records','observatory-brightness-inference','observatory-curve-fit','observatory-pattern-summary','observatory-sample-plans','observatory-lamp-test','observatory-light-limits','observatory-pulse-rates','observatory-stream-integrals','observatory-orbit-lights','observatory-taylor-lamps','observatory-beam-gradient','observatory-lens-balance'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#observatory-open-quests').click();
    const group=p.getByRole('button',{name:/観測の計算を仕掛けに使う/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('mirror arm group missing');
   };
   const quest=p.getByRole('button',{name:/二つの関節で鏡を目印に合わせる/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["上向きなので、ひじは(0,1)","上へ1進んでから右へ1","二本が打ち消し合って","円に接する向きが上下","符号を逆に","Xが√y以下"];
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
    await p.locator('#observatory-mirror-arm-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('mirror arm overflow');
   };
   const report=p.locator('#observatory-mirror-arm-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase+'; got '+await report.innerText());
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='forward and inverse kinematics';
   await answer(0);await mustShow('一本目の向きからの回転');
   await mustShow("先端を(0,2)と計算");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('absolute angle advanced');
   await choice(0).click();await choice(1).focus();await p.keyboard.press('Enter');await trial();await check();
   await answer(0);await mustShow('根元の角度も調整すると');
   const canvas=report.locator('canvas');
   if(await canvas.getAttribute('aria-hidden')!=='true')throw Error('graphical content duplicated');
   if(!await canvas.evaluate(el=>el.width-52===el.height-40))throw Error('arm diagram does not preserve scale');
   await mustShow('関節 (1, 0)、破線は関節 (0, 1)');
   await choice(0).click();await choice(2).click();await resume();
   if(await choice(2).getAttribute('aria-pressed')!=='true')throw Error('two configurations were not saved');
   await trial();await check();
   await answer(1);await mustShow('距離 √5 なので届きません');
   await choice(1).click();await answer(0);
   await answer(0);await mustShow('二行は (0, 0) と (2, 1)');
   await choice(0).click();await answer(1);
   stage='training and a transformed distribution';
   await answer(1);await mustShow('平均二乗誤差が 11.666667 から 3.435185');
   await choice(1).click();await answer(2);
   await answer(1);await mustShow('密度が変わります');
   await choice(1).click();await choice(0).focus();await p.keyboard.press('Space');await trial();
   await mustShow('y=1/4 で 0.5');await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('逆運動学'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-observatory-mirror-arm.webp"]');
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
