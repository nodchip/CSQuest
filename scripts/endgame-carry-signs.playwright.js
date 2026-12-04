async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));p.setDefaultTimeout(5000);let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'forge',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{await p.locator('#forge-open-quests').click();for(let i=0;i<25;i++){const group=p.getByRole('button',{name:/繰り上がりと範囲を調べる/});if(await group.count()){await group.click();return;}const next=p.getByRole('button',{name:'次の種類 →'});if(!await next.count())throw Error('category missing');await next.click();}throw Error('too many pages');};
   const act=async x=>p.locator(`[data-carrysigns-action="${x}"]`).click(),finish=async()=>{await p.locator('#inline-quest-reason').waitFor();await p.keyboard.press('Enter');if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');await p.locator('#carrysigns-finish').focus();await p.keyboard.press('Enter');if(!await p.locator('#carrysigns-status').evaluate(e=>document.activeElement===e))throw Error('result focus lost');await p.locator('#carrysigns-back').click();await open();};
   await open();if(await p.getByRole('button',{name:/同じ桁数で表せる数の範囲を比べる/}).count())throw Error('advanced opened early');
   stage='signed';await p.getByRole('button',{name:/7と1を足す/}).click();
   await p.getByText('合計の下4ビットは、どちらの読み方でも同じです。',{exact:false}).waitFor();
   await act('bit:1');if(!(await p.locator('#carrysigns-status').innerText()).includes('この桁には0が残ります'))throw Error('wrong bit reason missing');for(let i=0;i<6;i++){await act('bit:0');await act('reset');}await p.locator('[data-carrysigns-action="bit:0"]').focus();await p.keyboard.press('Enter');if(!await p.locator('[data-carrysigns-action="bit:0"]').evaluate(e=>document.activeElement===e))throw Error('keyboard focus lost');await p.reload();await p.locator('#continue').click();await p.waitForFunction(value=>document.body.innerText.includes(value),'右から1桁目',{timeout:8000});for(const x of ['bit:0','bit:0','bit:1'])await act(x);await act('answer:unsigned');if(!(await p.locator('#carrysigns-status').innerText()).includes('合計8は範囲を超えます'))throw Error('wrong overflow reason missing');await act('answer:signed');await finish();if(await p.getByRole('button',{name:/同じ桁数で表せる数の範囲を比べる/}).count())throw Error('advanced opened after one');
   stage='unsigned';await p.getByRole('button',{name:/15と1を足す/}).click();for(let i=0;i<4;i++)await act('bit:0');await act('answer:unsigned');await finish();
   stage='compare';await p.getByRole('button',{name:/同じ桁数で表せる数の範囲を比べる/}).click();await act('answer:same');if(!(await p.locator('#carrysigns-status').innerText()).includes('外への繰り上がりがなくても'))throw Error('wrong comparison reason missing');await act('answer:different');await finish();await p.reload();await p.locator('#continue').click();await open();if(!(await p.getByRole('button',{name:/同じ桁数で表せる数の範囲を比べる/}).getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion lost');if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   stage='retry';await p.getByRole('button',{name:/同じ桁数で表せる数の範囲を比べる/}).click();
   await p.locator('#carrysigns-restart').click();
   if(!await p.locator('[data-carrysigns-action="answer:different"]').isVisible())throw Error('practice did not reset');
   const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('csquest-workshop-journey-story-v2')));
   if(saved.carrySignsCompareHistory.length||!saved.completed.includes('forge-carrysigns-compare'))throw Error('retry corrupted completion');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
