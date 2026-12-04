async page=>{
 const results=[];
 for(const width of [390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';p.setDefaultTimeout(7000);
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'harbor',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','harbor-count','harbor-join'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{
    await p.locator('#harbor-open-quests').click();
    const group=p.getByRole('button',{name:/道具を借りる順番を考える/});
    for(let i=0;i<12;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('harbor category missing');
   };
   const titles={'cycle': '互いに待つ様子を調べる', 'order': '同じ順で道具を借りる', 'fairness': '待つ順番を比べる'};
   const quest=kind=>p.getByRole('button',{name:new RegExp(titles[kind])});
   const act=async a=>{await p.locator(`[data-deadlock-action="${a}"]`).click();
    if(await p.locator('#deadlock-next').count()){
     if(!/返|先頭/u.test(await p.locator('#inline-quest-reason').innerText()))throw Error('round reason missing');
     if(!await p.locator('#deadlock-next').evaluate(e=>e===document.activeElement))throw Error('next focus missing');
     await p.keyboard.press('Enter');
    }
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error(`horizontal overflow after ${a}`);},finish=async reason=>{
    if(await p.locator('#success-dialog').isVisible()||!(await p.locator('#inline-quest-reason').innerText()).includes(reason))throw Error('completion reason missing');
    if(!await p.locator('#open-result').evaluate(e=>e===document.activeElement))throw Error('completion focus missing');
    await p.keyboard.press('Enter');
    if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');
    await p.locator('#deadlock-finish').click();
    await p.locator('#deadlock-back').click();
   },cycle=async()=>{for(const a of ['take:A:X','take:B:Y','take:A:Y','take:B:X','check','take:A:Y','take:B:Y','take:A:X','finish:A','take:B:Y','take:B:X','finish:B','check'])await act(a);};
   stage='cycle';await open();await quest('cycle').click();await act('take:A:X');await act('take:B:Y');await act('take:A:Y');await act('check');if(!(await p.locator('#deadlock-status').innerText()).includes('状態'))throw Error('premature check feedback missing');await p.reload();await p.locator('#continue').click();await p.waitForFunction(text=>document.body.innerText.includes(text),'待つ道具：台車',{timeout:8000});for(const a of ['take:B:X','check','take:A:Y','take:B:Y','take:A:X','finish:A','take:B:Y','take:B:X','finish:B','check'])await act(a);await finish('返したあとにもう一人');await open();if(await quest('fairness').count())throw Error('advanced opened after one');
   stage='replay';await quest('cycle').click();await p.locator('#deadlock-restart').click();await cycle();await finish('返したあとにもう一人');await open();if(await quest('fairness').count())throw Error('replay opened advanced');
   stage='order';await quest('order').click();await act('take:A:Y');if(!(await p.locator('#deadlock-status').innerText()).includes('順'))throw Error('wrong order feedback missing');for(const a of ['take:A:X','take:B:X','take:A:Y','finish:A','take:B:X','take:B:Y','finish:B','check','take:A:X','take:B:X','take:A:Y','take:A:Z','finish:A','take:B:X','take:B:Y','take:B:Z','finish:B','check'])await act(a);await finish('道具が二つでも三つでも');await open();if(!await quest('fairness').isVisible())throw Error('advanced missing');
   stage='fairness';await quest('fairness').click();for(const a of ['serve:A','serve:A','serve:A','switch'])await act(a);if(!(await p.locator('body').innerText()).includes('待つ順番：ボウ → アオ'))throw Error('waiting order lost');await act('serve:A');if(!(await p.locator('#deadlock-status').innerText()).includes('先頭'))throw Error('FIFO feedback missing');for(const a of ['serve:B','serve:A','check','serve:B','serve:B','serve:B','switch','serve:A','serve:B','check'])await act(a);await finish('順番が回ります');await p.reload();await p.locator('#continue').click();await open();if(!(await quest('fairness').getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion not restored');results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
