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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'garden',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#garden-open-quests').click();
    const group=p.getByRole('button',{name:/花の道と光の向きを調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('curve group missing');
   };
   const quest=p.getByRole('button',{name:/曲がる花の道を描く/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["定数3と5t²","1−4+6=3","前半の負の面積","中は2×","その二点の間","半分だけ加わる"];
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
   const trial=()=>p.locator('#garden-bend-path-trial').click();
   const report=p.locator('#garden-bend-path-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='polynomial bases and inner product';
   await answer(0);
   await answer(0);await mustShow('(1, 2, 0)');
   await mustShow("元の3t²が消えます");
   if(!(await p.locator('#new-step').innerText()).includes('2 / 6'))throw Error('wrong basis accepted');
   await choice(0).click();await choice(1).focus();await p.keyboard.press('Space');await trial();
   await mustShow('(1, 2, 3)');await check();
   await answer(0);await mustShow('積分は 0.25');
   await choice(0).click();await answer(2);
   stage='Bézier curve';
   await answer(2);await mustShow('(3, 1.5)');
   await choice(2).click();await choice(1).click();await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('weights not restored');
   await trial();await mustShow('(1, 1.5)');
   const canvas=report.locator('canvas');
   const graphDrawn=await canvas.evaluate(element=>element.getContext('2d').getImageData(0,0,element.width,element.height).data.some((value,index)=>index%4===3&&value>0));
   if(!graphDrawn)throw Error('curve was not drawn');
   if(await canvas.getAttribute('aria-hidden')!=='true')throw Error('redundant canvas announces alongside description');
   await mustShow('実線は両端を通る曲線');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('diagram overflow');
   await check();await choice(1).focus();await p.keyboard.press('Space');await trial();
   await mustShow('(0.5, 1)、(2.5, 3)');await check();
   await answer(0);await mustShow('道の真ん中は (2, 1)');
   await choice(0).click();await choice(2).click();await trial();await mustShow('道の真ん中は (2, 2)');await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('ベジェ曲線'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-garden-bend-path.webp"]');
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
