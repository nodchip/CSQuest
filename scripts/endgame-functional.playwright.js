async page=>{
 const results=[];
 for(const width of [390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'river',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','river-type-tools','river-type-record'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const act=async a=>{await p.locator(`[data-functional-action="${a}"]`).click();if(await p.locator('#functional-next').count()){if(await p.evaluate(()=>document.activeElement.id)!=='functional-next'||!(await p.locator('#inline-quest-reason').innerText()).trim())throw Error('scene reason missing');await p.keyboard.press('Enter');}},finish=async()=>{if(await p.locator('#success-dialog').isVisible()||!(await p.locator('#inline-quest-reason').innerText()).trim())throw Error('last reason missing');await p.locator('#open-result').click();if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');await p.locator('#functional-finish').click();await p.locator('#functional-back').click();};
   const open=async()=>{
    await p.locator('#river-open-quests').click();
    const group=p.getByRole('button',{name:/水辺の数札を整理する/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('functional quest group missing');
     await next.click();
    }
    await group.click();
   };
   const mapQuest=p.getByRole('button',{name:/札を一つずつ変える/});
   const foldQuest=p.getByRole('button',{name:/札の数をまとめる/});
   const pipelineQuest=p.getByRole('button',{name:/道具を順番に使う/});
   const map=async()=>{for(const x of ['op:inc','check','op:double','check'])await act(x);};
   stage='map';await open();await mapQuest.click();await act('op:double');await act('check');if(!(await p.locator('#functional-status').innerText()).includes('目標'))throw Error('wrong result feedback missing');await act('undo');await act('op:inc');await p.reload();await p.locator('#continue').click();await p.getByText('[2、4、3]').first().waitFor({timeout:8000});for(const x of ['check','op:double','check'])await act(x);await finish();await open();if(await pipelineQuest.count())throw Error('advanced opened after one');
   await mapQuest.click();await p.locator('#functional-restart').click();await map();await finish();await open();if(await pipelineQuest.count())throw Error('replay opened advanced');
   stage='fold';await foldQuest.click();await act('step');await act('check');if(!(await p.locator('#functional-status').innerText()).includes('まだ3、1の札'))throw Error('incomplete fold feedback missing');for(const x of ['step','step','check'])await act(x);if(!(await p.locator('body').innerText()).includes('現在の合計：0'))throw Error('empty initial sum missing');for(const x of ['check','step','step','check'])await act(x);await finish();await open();if(!await pipelineQuest.isVisible())throw Error('advanced missing');
   stage='pipeline';await pipelineQuest.click();for(const x of ['op:inc','op:filter','op:sum'])await act(x);if(!(await p.locator('body').innerText()).includes('現在の結果：9'))throw Error('wrong order result missing');await act('check');if(!(await p.locator('#functional-status').innerText()).includes('元は1だった札も2'))throw Error('wrong order feedback missing');for(const x of ['undo','undo','undo','op:filter','op:inc','op:sum','check','op:filter','op:inc','op:sum','check'])await act(x);await finish();await p.reload();await p.locator('#continue').click();await open();if(!(await pipelineQuest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion not restored');if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
