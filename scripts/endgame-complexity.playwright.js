async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));p.setDefaultTimeout(6000);let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'mid-archive',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{
    await p.locator('#archive-open-quests').click();
    const group=p.getByRole('button',{name:/^探し方を比べる/});
    for(let i=0;i<25;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('search comparison group missing');
   };
   const linearQuest=p.getByRole('button',{name:/順番に本を探す/});
   const binaryQuest=p.getByRole('button',{name:/中央から本を探す/});
   const compareQuest=p.getByRole('button',{name:/順に探す方法と候補を半分にする方法を比べる/});
   await open();
   if(await compareQuest.count())throw Error('advanced opened early');
   const probe=async n=>p.locator(`[data-complexity-probe="${n}"]`).click(),next=async()=>p.locator('#complexity-next').click(),finish=async()=>{await p.locator('#open-result').click();if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');await p.locator('#complexity-finish').click();await p.locator('#complexity-back').click();};
   const linear=async()=>{await probe(1);await next();for(let i=1;i<=4;i++)await probe(i);await next();for(let i=1;i<=8;i++)await probe(i);await next();};
   stage='linear';await linearQuest.click();await probe(2);if(!(await p.locator('#complexity-status').innerText()).includes('番号1を調べていません'))throw Error('wrong probe feedback missing');await p.locator('[data-complexity-probe="1"]').focus();await p.keyboard.press('Enter');await p.reload();await p.locator('#continue').click();await p.getByText(/1回の比較で見つかりました/).waitFor({timeout:8000});await next();for(let i=1;i<=4;i++)await probe(i);await next();for(let i=1;i<=8;i++)await probe(i);await next();if(!(await p.locator('#success-dialog').innerText()).includes('比較8回'))throw Error('linear result missing');await finish();await open();if(await compareQuest.count())throw Error('advanced opened after one');
   await linearQuest.click();await p.locator('#complexity-restart').click();await linear();await finish();await open();if(await compareQuest.count())throw Error('replay opened advanced');
   stage='binary';await binaryQuest.click();await probe(3);if(!(await p.locator('#complexity-status').innerText()).includes('中央'))throw Error('wrong middle feedback missing');for(const x of [4,6,7])await probe(x);await next();for(const x of [8,12,14,15])await probe(x);await next();if(!(await p.locator('#success-dialog').innerText()).includes('比較4回'))throw Error('binary result missing');await finish();await open();if(!await compareQuest.isVisible())throw Error('advanced missing');
   stage='compare';
   await compareQuest.click();
   await probe(1);await next();for(const x of [4,2,1])await probe(x);await next();
   for(let i=1;i<=7;i++)await probe(i);await next();for(const x of [4,6,7])await probe(x);await next();
   const heading=p.locator('#complexity-step'),status=p.locator('#complexity-status');
   const assertFocused=async target=>p.waitForFunction(e=>e===document.activeElement,await target.elementHandle(),{timeout:2000});
   const answer=value=>p.locator('[data-complexity-resource="'+value+'"]');
   const advanceResource=async()=>{if(await p.locator('#complexity-resource-next').count()){await p.locator('#inline-quest-reason').waitFor();await p.keyboard.press('Enter');}};
   await assertFocused(heading);
   await answer('1').click();
   await p.getByText(/1枚だけでは結果を戻す先/).waitFor();
   await assertFocused(status);
   await answer('4').focus();
   await p.keyboard.press('Enter');
   await p.getByText(/4回分の控えが残る/).waitFor();
   await advanceResource();
   await assertFocused(heading);
   await p.reload();
   await p.locator('#continue').click();
   if(!(await heading.innerText()).includes('繰り返し'))throw Error('resource question not restored');
   for(const value of ['fixed','iterative','linear']){await answer(value).click();await advanceResource();}
   await p.locator('#open-result').click();
   const dialog=p.locator('#success-dialog[open]');
   if(!await dialog.isVisible())throw Error('comparison result missing');
   const summary=await dialog.innerText();
   for(const text of ['比較1回','比較3回','比較7回'])if(!summary.includes(text))throw Error('comparison result missing '+text);
   if(!summary.includes('対数に比例'))throw Error('missing complexity lesson');
   await p.keyboard.press('Escape');
   await assertFocused(heading);
   const review=await p.locator('main').innerText();
   if(!review.includes('本を増やしても控えは増えません')||!review.includes('頼んだ回数だけ控えが増えます'))throw Error('missing resource review');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await p.locator('#complexity-back').click();
   await p.reload();
   await p.locator('#continue').click();
   await open();
   if(!(await compareQuest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion not restored');
   stage='older completed save';
   await p.evaluate(()=>{
    const key='csquest-workshop-journey-story-v2', saved=JSON.parse(localStorage.getItem(key));
    saved.place='archive-complexity-compare';
    saved.complexityCompareHistory=['probe:1','next','probe:4','probe:2','probe:1','next',...Array.from({length:7},(_,i)=>'probe:'+(i+1)),'next','probe:4','probe:6','probe:7','next'];
    localStorage.setItem(key,JSON.stringify(saved));
   });
   await p.reload();
   await p.locator('#continue').click();
   if(!(await heading.innerText()).includes('別の台に頼むたび残す控えを数える'))throw Error('older comparison did not resume at resources');
   for(const value of ['4','fixed','iterative','linear']){await answer(value).click();await advanceResource();}
   await p.locator('#open-result').click();
   await dialog.locator('#complexity-finish').click();
   await p.locator('#complexity-restart').click();
   if(!await p.locator('[data-complexity-probe="1"]').isVisible())throw Error('retry failed');
   await p.locator('#complexity-back').click();
   await open();
   if(!(await compareQuest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('retry erased achievement');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
