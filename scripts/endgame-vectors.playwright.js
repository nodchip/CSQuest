async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';p.setDefaultTimeout(7000);
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'garden',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-counterexample'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const press=async actions=>{for(const a of actions)await p.locator(`[data-vector-action="${a}"]`).click();await p.locator('#vector-check').click();const step=p.locator('.task-review button');if(await step.count()){const reason=await p.locator('#inline-quest-reason').innerText();if(!reason.includes('横')||!reason.includes('縦'))throw Error('missing vector computation');await p.keyboard.press('Enter');}};
   const open=async()=>{
    await p.locator('#garden-open-quests').click();
    const group=p.getByRole('button',{name:/道しるべの矢印を作る/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('garden category missing');
   };
   const titles={'add': '灯りの矢印をつなぐ', 'scale': '同じ向きの道しるべ', 'basis': '灯り絵を運ぶ'};
   const quest=kind=>p.getByRole('button',{name:new RegExp(titles[kind])});
   stage='add';await open();await quest('add').click();await p.locator('[data-vector-action="right"]').focus();await p.keyboard.press('Enter');await p.locator('#vector-check').click();if(!(await p.locator('#vector-status').innerText()).includes('成分'))throw Error('incorrect vector not explained');await press(['up','up','up']);await p.reload();await p.locator('#continue').click();if(!(await p.locator('h3').filter({hasText:'2つ目の場面'}).innerText()).includes('2つ目の場面'))throw Error('progress not restored');await press(['up','up','up','right']);await press(['left','up']);if(!await p.locator('#success-dialog').isVisible())throw Error('addition success missing');await p.locator('#vector-finish').click();await p.locator('#vector-back').click();await open();if(await quest('basis').count())throw Error('advanced opened after one');await quest('add').click();await p.locator('#vector-restart').click();await press(['right','up','up','up']);await press(['right','up','up','up']);await press(['left','up']);await p.locator('#vector-finish').click();await p.locator('#vector-back').click();await open();if(await quest('basis').count())throw Error('replay incorrectly opened advanced');
   stage='scale';await quest('scale').click();if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('vector scene horizontal overflow');await press(['right']);if(!(await p.locator('#vector-status').innerText()).includes('成分'))throw Error('incorrect scaling not explained');await press(['right','up','up','up','up']);await press(['left','down','down']);await press([]);if(!await p.locator('#success-dialog').isVisible())throw Error('scale success missing');await p.locator('#vector-finish').click();if(!(await p.locator('body').innerText()).includes('向き'))throw Error('zero vector explanation missing');await p.locator('#vector-back').click();await open();if(!await quest('basis').isVisible())throw Error('advanced not opened');
   stage='basis';await quest('basis').click();await press(['a:+','b:+']);if(!(await p.locator('#vector-status').innerText()).includes('差があります'))throw Error('incorrect coefficients not explained');await press(['b:+']);await press(['a:+','a:+','a:+','b:+','b:+']);if(!await p.locator('#success-dialog').isVisible())throw Error('basis success missing');await p.locator('#vector-finish').click();const body=await p.locator('body').innerText();if(!body.includes('基準A (1, 0) に 1 倍')||!body.includes('基準A (1, 0) に 3 倍'))throw Error('comparison missing');await p.locator('#vector-back').click();await p.reload();await p.locator('#continue').click();await open();if(!(await quest('basis').getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion not restored');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
