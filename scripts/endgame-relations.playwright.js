async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));p.setDefaultTimeout(7500);let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'garden',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','garden-quantifiers-simple','garden-quantifiers-negation','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{
    await p.locator('#garden-open-quests').click();
    const group=p.getByRole('button',{name:/^花の届け先を結ぶ/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('relations group missing');
   };
   const relation=p.getByRole('button',{name:/^花と届け先を結ぶ/});
   const functionQuest=p.getByRole('button',{name:/^花の世話役を決める/});
   const composition=p.getByRole('button',{name:/^世話役の道具を届ける/});
   await open();
   const advance=async()=>{const button=p.locator('.task-review button');if(await button.count()){if(!(await p.locator('#inline-quest-reason').innerText()).includes('。'))throw Error('missing explanation');await p.keyboard.press('Enter');}};
   const pair=async a=>p.locator(`[data-relation-pair="${a}"]`).click();const check=async()=>{await p.locator('#relation-check').click();await advance();};const finish=async()=>{if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');await p.locator('#relation-finish').click();await p.locator('#relation-back').click();await open();};
   stage='relation';await relation.click();await pair('0:0');await check();if(!(await p.locator('#relation-status').innerText()).includes('赤い花 → 灯花の街'))throw Error('wrong relation feedback missing');await p.reload();await p.locator('#continue').click();if(await p.locator('[data-relation-pair="0:0"]').getAttribute('aria-pressed')!=='true')throw Error('partial progress not restored');await pair('0:1');await pair('1:1');await check();for(const x of ['0:1','2:0'])await pair(x);await check();await finish();if(await composition.count())throw Error('advanced opened after one');
   await relation.click();await p.locator('#relation-restart').click();for(const x of ['0:0','0:1','1:1'])await pair(x);await check();for(const x of ['0:1','2:0'])await pair(x);await check();await finish();if(await composition.count())throw Error('replay opened advanced');
   stage='function';await functionQuest.click();for(const x of ['0:0','0:1','1:0','2:1'])await pair(x);await check();if(!(await p.locator('#relation-status').innerText()).includes('赤い花 → ノノ は依頼の記録にありません'))throw Error('multiple outputs feedback missing');await pair('0:1');await check();for(const x of ['0:1','1:0','2:0'])await pair(x);await check();await finish();if(!await composition.isVisible())throw Error('advanced missing');
   stage='composition';await composition.click();for(const x of ['0:1','1:0','2:1'])await pair(x);await check();if(!(await p.locator('#relation-status').innerText()).includes('赤い花 → ナギ → 棚A'))throw Error('wrong composition feedback missing');await pair('0:1');await pair('0:0');await check();for(const x of ['0:1','1:0','2:0'])await pair(x);await check();if(!await p.locator('[data-relation-pair="0:1"]').isDisabled())throw Error('completed pairs still editable');await finish();await p.reload();await p.locator('#continue').click();await open();if(!(await composition.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion not restored');if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
