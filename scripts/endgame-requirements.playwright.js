async page=>{
 const results=[];
 for(const width of [390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'guide',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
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
   const act=async a=>p.locator(`[data-requirements-action="${a}"]`).click(),check=async()=>{await p.locator('#requirements-check').click();await advance();};
   const place=async(id,shelf)=>{await p.locator(`[data-requirements-pick="${id}"]`).click();await p.locator(`[data-requirements-place="${shelf}"]`).click();};
   const all=async()=>{for(const [id,shelf] of [['size','function'],['fast','question'],['find','function'],['time','condition'],['private','question'],['keyboard','condition']])await place(id,shelf);};
   stage='interview';await open('旅人の話を集める');await place('size','condition');await check();if(!(await p.locator('#requirements-status').innerText()).includes('文字を大きくする操作'))throw Error('wrong classification not explained');await place('size','function');await place('fast','question');await p.reload();await p.locator('#continue').click();await p.waitForFunction(text=>document.body.innerText.includes(text),'2 / 6',{timeout:8000});for(const [id,shelf] of [['find','function'],['time','condition'],['private','question'],['keyboard','condition']])await place(id,shelf);await check();if(!await p.locator('#success-dialog').isVisible())throw Error('interview success missing');await p.locator('#requirements-finish').click();await p.locator('#requirements-back').click();if(await listed('食い違いをたずねる'))throw Error('advanced opened after one');await open('旅人の話を集める',true);await p.locator('#requirements-restart').click();await all();await check();await p.locator('#requirements-finish').click();await p.locator('#requirements-back').click();if(await listed('食い違いをたずねる'))throw Error('replay incorrectly opened advanced');
   stage='story';await open('伝わる約束にする');await act('speaker:0');await act('need:0');await act('reason:1');await check();if(!(await p.locator('#requirements-status').innerText()).includes('本人'))throw Error('wrong story not explained');await act('speaker:1');await check();await act('speaker:0');await act('need:1');await act('reason:0');await check();if(!await p.locator('#success-dialog').isVisible())throw Error('story success missing');await p.locator('#requirements-finish').click();await p.locator('#requirements-back').click();if(!await listed('食い違いをたずねる'))throw Error('advanced not opened');
   stage='agreement';await open('食い違いをたずねる');await check();if(!(await p.locator('#requirements-status').innerText()).includes('時刻表か予約か'))throw Error('missing questions not explained');await act('question:records');await act('question:viewers');await check();await act('choose:deny');await check();if(!(await p.locator('#requirements-status').innerText()).includes('時刻表'))throw Error('wrong access not explained');for(const v of ['allow','deny','allow','deny','allow','allow']){await act(`choose:${v}`);await check();}if(!await p.locator('#success-dialog').isVisible())throw Error('agreement success missing');await p.locator('#requirements-finish').click();if(!(await p.locator('body').innerText()).includes('本人だけ'))throw Error('agreement missing');if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('scene horizontal overflow');await p.locator('#requirements-back').click();await p.reload();await p.locator('#continue').click();if(!await listed('食い違いをたずねる',true))throw Error('completion not restored');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
