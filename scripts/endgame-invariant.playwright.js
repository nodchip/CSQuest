async page=>{
 const results=[];
 for(const width of [390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'choices',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   p.setDefaultTimeout(8000);
   const find=async (title,complete=false)=>{
    await p.locator('.open-quest-board').click();
    await p.locator('#quest-board-name').fill(title);
    if(complete)await p.locator('#quest-board-completed').check();
    return p.locator('.quest-board-row').filter({has:p.getByText(title,{exact:true})});
   };
   const open=async (title,complete)=>(await find(title,complete)).click();
   const listed=async (title,complete=false)=>{
    const row=await find(title,complete);
    const visible=await (complete?row.filter({hasText:'達成済み'}):row).count()>0;
    await p.locator('.adventure-board .adventure-modal-close').click();
    return visible;
   };
   const act=async a=>p.locator(`[data-invariant-action="${a}"]`).click(),finish=async()=>{if(await p.locator('#success-dialog').isVisible()||!(await p.locator('#inline-quest-reason').innerText()).trim())throw Error('completion reason missing');await p.locator('#open-result').click();if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');await p.locator('#invariant-finish').click();await p.locator('#invariant-back').click();};
   stage='trace';await open('数える途中を調べる');await act('check');if(!(await p.locator('#invariant-status').innerText()).includes('まだ3枚'))throw Error('early check feedback missing');await act('step');await p.reload();await p.locator('#continue').click();await p.waitForFunction(text=>document.body.innerText.includes(text),'見つけた赤い札 1 枚',{timeout:8000});await act('step');await act('step');await act('check');if(await p.evaluate(()=>document.activeElement.id)!=='invariant-next'||!(await p.locator('#inline-quest-reason').innerText()).includes('赤2枚'))throw Error('first trace reason missing');await p.keyboard.press('Enter');if(!(await p.locator('body').innerText()).includes('札なし'))throw Error('empty input missing');await act('check');await finish();if(await listed('止める条件を比べる'))throw Error('advanced opened after one');
   stage='replay';await open('数える途中を調べる',true);await p.locator('#invariant-restart').click();for(const a of ['step','step','step','check'])await act(a);await p.locator('#invariant-next').click();await act('check');await finish();if(await listed('止める条件を比べる'))throw Error('replay opened advanced');
   stage='proof';await open('数え方の理由を組み立てる');if(!(await p.locator('[data-invariant-action="card:1"]').innerText()).includes('先頭 i 枚の赤'))throw Error('proof card text missing');await act('card:2');if(!(await p.locator('#invariant-status').innerText()).includes('最初の0枚'))throw Error('proof feedback missing');for(const a of ['card:0','card:1','card:2','card:3','check'])await act(a);await finish();if(!await listed('止める条件を比べる'))throw Error('advanced missing');
   stage='compare';await open('止める条件を比べる');await act('check');if(!(await p.locator('#invariant-status').innerText()).includes('まだ3枚'))throw Error('compare feedback missing');for(const a of ['step-wrong','step-wrong','step-correct','step-correct','step-correct','check'])await act(a);if(!(await p.locator('#inline-quest-reason').innerText()).includes('残った札も赤'))throw Error('counterexample missing');await finish();await p.reload();await p.locator('#continue').click();if(!await listed('止める条件を比べる',true))throw Error('completion not restored');if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
