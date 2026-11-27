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
    const {workshopHelpingIds}=await import('./src/workshop-journey-data.js');
    const completed=[...workshopHelpingIds.slice(0,2),...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/調査方法を確かめる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('missing plan study group');
   };
   const quest=p.getByRole('button',{name:/調査の約束を預けてから試す/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=()=>p.locator('#new-check').click();
   const trial=()=>p.locator('#guide-study-plan-trial').click();
   const report=p.locator('#guide-study-plan-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   const tally=p.getByRole('table',{name:'封を開いた調査の記録'});
   stage='register';
   if(await tally.count())throw Error('results shown before registering');
   await answer(1);
   await mustShow('同じ基準では判断できません');
   if(await tally.count())throw Error('results shown after wrong registration');
   await choice(1).click();await choice(0).focus();await p.keyboard.press('Space');await trial();await check();
   await p.getByText('先に預けた計画を見る').focus();await p.keyboard.press('Enter');
   if(await p.locator('details.quest-study-plan').getAttribute('open')===null)throw Error('preregistered plan not reachable');
   if(await tally.getByRole('rowheader',{name:'Ｂ',exact:true}).count()!==1)throw Error('tally row header missing');
   await answer(2);
   stage='randomization';
   await answer(2);await mustShow('両側の検定');
   if(!(await p.locator('#new-step').innerText()).includes('3 / 5'))throw Error('one-sided test passed');
   await choice(2).click();await choice(1).click();await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('selected test not restored');
   await trial();await mustShow('924 通り');await mustShow('74 通り、約 8.01％');
   const table=report.getByRole('table',{name:'差がないと仮定した割当の内訳'});
   if(await table.getByRole('row').count()!==8)throw Error('distribution table incorrect');
   if(await table.getByRole('columnheader').count()!==3)throw Error('column headers missing');
   if(!(await table.getByRole('rowheader',{name:'3人',exact:true}).count()))throw Error('center not shown');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('table overflow');
   await check();await answer(0);
   stage='disclose';
   await answer(0);await mustShow('両側検定を書き換えず');
   if(!(await p.locator('#new-step').innerText()).includes('5 / 5'))throw Error('changing stored plan was accepted');
   await choice(0).click();await choice(2).click();await trial();await mustShow('約 4.00％');await check();
   const dialog=p.locator('#success-dialog');
   if(!(await dialog.innerText()).includes('事前登録'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-study-plan.webp"]');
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
