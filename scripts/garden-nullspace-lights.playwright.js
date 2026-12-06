async page=>{
 const results=[];
 for(const width of [213,390,1200]){
  const context=await page.context().browser().newContext({viewport:{width,height:900}});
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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'garden',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#garden-open-quests').click();
    const group=p.getByRole('button',{name:/光の広がりを調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('nullspace group missing');
   };
   const quest=p.getByRole('button',{name:/三つの灯りで二つの門を静める/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=async()=>{
    await p.locator('#new-check').click();
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   const trial=()=>p.locator('#garden-nullspace-lights-trial').click();
   const report=p.locator('#garden-nullspace-lights-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='homogeneous equations';
   const matrix=p.getByRole('table',{name:'三つの灯りから門への係数'});
   await matrix.waitFor();
   if(await matrix.getByRole('columnheader').count()!==4)throw Error('matrix headers missing');
   await choice(0).focus();await p.keyboard.press('Space');await trial();await mustShow('同次連立方程式');await check();
   await answer(0);await mustShow('(0, -1) が届きます');
   if(!(await p.locator('#new-step').innerText()).includes('2 / 7'))throw Error('nonzero output accepted');
   await choice(0).click();await choice(1).click();await choice(2).click();await resume();
   if(await choice(2).getAttribute('aria-pressed')!=='true')throw Error('partial choice not restored');
   await choice(3).click();await trial();
   await mustShow('(0, 0) が届きます');await check();
   stage='rank and nullity';
   await choice(1).click();await trial();await mustShow('零空間の次元は1');await check();
   if(!((await matrix.getByRole('row').filter({has:p.getByRole('rowheader',{name:'2',exact:true})}).getByRole('cell').allTextContents()).join(',')==='2,2,0'))throw Error('second matrix missing');
   await choice(2).click();await trial();await mustShow('零空間の次元は2');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('matrix overflow');
   await check();
   await choice(0).click();await trial();await mustShow('直交補空間');await check();
   stage='translated solution and change of basis';
   await answer(2);await mustShow('二つの門に届く出力を 1 と 2');
   await choice(2).click();await choice(1).focus();await p.keyboard.press('Space');await trial();await mustShow('ずらした集合');await check();
   await choice(2).click();await trial();await mustShow('どちらの基底も二本');await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('零空間'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-garden-nullspace-lights.webp"]');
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
