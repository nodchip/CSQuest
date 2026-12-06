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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/案内の点検を引き継ぎ、橋の知らせを伝える/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('notice review group missing');
   };
   const quest=p.getByRole('button',{name:/案内を広げる前の点検を引き継ぐ/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["根拠と担当付き","回答を得るまで保留","届き方は1点","訂正は受付までの1点","年同じように見落とされます","問題が残ったら広げない"];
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
    await p.locator('#guide-notice-review-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('notice review overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#guide-notice-review-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();await quest.click();
   stage='checklist and precondition';
   await answer([1,0,3]);await mustShow('誰に影響があるか');await check();
   await mustShow("紙の縁が金色でも");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('appearance accepted as evidence');
   for(const index of [1,0,3])await choice(index).click();
   await choice(3).focus();await p.keyboard.press('Space');await choice(0).click();await resume();
   if(await choice(3).getAttribute('aria-pressed')!=='true'||await choice(0).getAttribute('aria-pressed')!=='true')throw Error('checklist selection not saved');
   await answer([2]);await mustShow('根拠が足りない欄');await check();
   await answer([0]);await mustShow('埋め合わせできません');await check();
   if(!(await p.locator('#new-step').innerText()).includes('2 / 6'))throw Error('disallowed sharing advanced');
   await choice(0).click();await answer([1]);await mustShow('三案の扱い');await check();
   stage='scoring and audit';
   await answer([2]);await mustShow('届き方は 1、訂正は 2');await check();
   await answer([2]);await mustShow('合計は同じでも');await check();
   await choice(2).click();await answer([0]);await mustShow('新しい案内への反映');
   const ratings=p.locator('.task-columns').getByRole('table',{name:'根拠が変わったときの段階'});
   if((await ratings.getByRole('rowheader').allTextContents()).join(',')!=='初め,点検のあと')throw Error('evaluation comparisons missing');
   await check();
   stage='ethical debt and decision';
   await answer([1]);await mustShow('倫理的負債');await check();
   await answer([2]);await mustShow('止める条件');await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('ルーブリック'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-notice-review.webp"]');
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
