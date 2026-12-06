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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','harbor-dependencies'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'harbor',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#harbor-open-quests').click();
    const group=p.getByRole('button',{name:/知らせと荷物を運ぶ/});
    await group.click();
   };
   const quest=p.getByRole('button',{name:/港の灯りの計算を二人で分ける/});
   const choice=index=>p.locator(`[data-new-choice="${index}"], [data-group-choice="${index}"]`);
   const pick=async indices=>{for(const index of indices)await choice(index).click();};
   const reasons=["直接渡すのは","二つの答えがそろいます","7刻はかかります","8刻から7刻","二人とも7刻"];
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
   const trial=()=>p.locator('#harbor-work-span-trial').click();
   const report=p.locator('#harbor-work-span-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='dependency diagram';
   await pick([1,2,3,4]);await trial();await mustShow('A・C・D が始まらないまま');
   if(!(await report.innerText()).includes("輪ができ、三つの作業は進めません"))throw Error('choice-specific explanation missing');
   await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 5'))throw Error('cycle accepted');
   await choice(2).focus();await p.keyboard.press('Space');await trial();
   await mustShow('CはDにつながります');
   await mustShow('Dの計算結果は 31');
   const table=p.locator('.task-columns').getByRole('table',{name:'仕事の始まりと終わり'});
   if(await table.getByRole('rowheader').count()!==4)throw Error('schedule row headers missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('diagram overflow');
   await check();
   stage='test the order';
   await answer(2);await mustShow('使う計算結果がまだありません');
   if(!(await p.locator('#new-step').innerText()).includes('2 / 5'))throw Error('premature work accepted');
   await choice(2).click();await answer(1);
   await choice(0).click();await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('bounds choice not restored');
   await trial();await mustShow('一人で行うと 8 刻');await mustShow('経路がクリティカルパス');
   await check();
   await choice(2).focus();await p.keyboard.press('Space');await trial();
   await mustShow('二人いても 8 刻');await mustShow('仕事が終わるまで 7 刻');await check();
   await choice(0).click();await trial();await mustShow('12 刻で終わります');await check();
   await choice(0).click();await answer(1);
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   const dialog=p.locator('#success-dialog');
   if(!(await dialog.innerText()).includes('スパン'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-harbor-work-span.webp"]');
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
