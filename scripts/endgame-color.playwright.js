async page=>{
 const results=[];
 for(const width of [390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'garden',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','garden-rayprojection-axis','garden-rayprojection-diagonal','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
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
   const advance=async()=>{const button=p.locator('.task-review button');if(await button.count()){if(!(await p.locator('#inline-quest-reason').innerText()).includes('。'))throw Error('missing explanation');await p.keyboard.press('Enter');}};
   const act=async a=>{await p.locator(`[data-color-action="${a}"]`).click();await advance();},finish=async()=>{if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');await p.locator('#color-finish').click();await p.locator('#color-back').click();};
   const light=async()=>{for(const x of ['toggle:R','toggle:G','check','toggle:R','toggle:G','toggle:B','check','check'])await act(x);};
   stage='light';await open('光を重ねる');await act('toggle:R');await act('check');if(!(await p.locator('#color-status').innerText()).includes('目標色'))throw Error('wrong color feedback missing');await p.reload();await p.locator('#continue').click();if(await p.locator('[data-color-action="toggle:R"]').getAttribute('aria-pressed')!=='true')throw Error('selection not restored');await act('toggle:G');if(!(await p.locator('body').innerText()).includes('結果：黄'))throw Error('yellow label missing');for(const x of ['check','toggle:R','toggle:G','toggle:B','check','check'])await act(x);await finish();if(await listed('二つの色作りを比べる'))throw Error('advanced opened after one');
   await open('光を重ねる',true);await p.locator('#color-restart').click();await light();await finish();if(await listed('二つの色作りを比べる'))throw Error('replay opened advanced');
   stage='filter';await open('光を通す');for(const x of ['toggle:C','toggle:Y'])await act(x);if(!(await p.locator('body').innerText()).includes('結果：緑'))throw Error('green label missing');for(const x of ['check','toggle:C','toggle:M','check','check'])await act(x);await finish();if(!await listed('二つの色作りを比べる'))throw Error('advanced missing');
   stage='compare';await open('二つの色作りを比べる');for(const x of ['toggle:G','record','mode:cmy','toggle:C','toggle:Y','record','toggle:Y','check'])await act(x);if(!(await p.locator('#color-status').innerText()).includes('両方'))throw Error('changed record not invalidated');for(const x of ['toggle:Y','record','check','toggle:B','record','mode:cmy','toggle:C','toggle:M','record','check'])await act(x);await finish();await p.reload();await p.locator('#continue').click();if(!await listed('二つの色作りを比べる',true))throw Error('completion not restored');if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
