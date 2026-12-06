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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/調査と提案の根拠を確かめる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('guide argument group missing');
   };
   const quest=p.getByRole('button',{name:/案内の提案と根拠を読み解く/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=async()=>{
    await p.locator('#new-check').click();
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   const trial=async()=>{
    await p.locator('#guide-notice-arguments-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('guide argument overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#guide-notice-arguments-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();await quest.click();
   stage='argument premises and options';
   await answer([3,1,0]);await check();await mustShow('観察、判断の基準、提案');
   if(!(await p.locator('#new-step').innerText()).includes('1 / 7'))throw Error('premises were accepted in the wrong order');
   for(const index of [3,1,0])await choice(index).click();
   await choice(1).focus();await p.keyboard.press('Space');await choice(3).click();await resume();
   if(!(await choice(1).innerText()).startsWith('1番')||!(await choice(3).innerText()).startsWith('2番'))throw Error('argument order not saved');
   await answer([0]);await mustShow('二つを理由');await check();
   await answer([0]);await mustShow('偽の二分法');await check();
   if(!(await p.locator('#new-step').innerText()).includes('2 / 7'))throw Error('false dilemma advanced');
   await choice(0).click();await answer([1]);await check();
   stage='sample and causal evidence';
   await answer([0]);await mustShow('早まった一般化');await check();
   const sample=p.locator('.task-columns').getByRole('table',{name:'聞き取りをした時間帯'});
   if((await sample.getByRole('rowheader').allTextContents()).join(',')!=='昼,夜')throw Error('missing evidence groups');
   await choice(0).click();await answer([2]);await check();
   await answer([1]);await mustShow('わら人形論法');await check();
   await choice(1).click();await answer([0]);await check();
   await answer([0]);await mustShow('掲示の効果とは言えません');await check();
   await choice(0).click();await answer([1]);await check();
   stage='analogy and rebuilt argument';
   await answer([2]);await mustShow('影響を改めて評価');await check();
   await answer([1,3,0]);await mustShow('これから確かめます');await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('発言の取り違え'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-notice-arguments.webp"]');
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
