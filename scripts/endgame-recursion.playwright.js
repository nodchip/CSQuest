async page=>{
 const results=[];
 for(const width of [213,390,1200]){
  const c=await page.context().browser().newContext({viewport:{width,height:900}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'choices',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const sumQuest=p.getByRole('button',{name:/札の列を足す/});
   const treeQuest=p.getByRole('button',{name:/箱の中の札を数える/});
   const repairQuest=p.getByRole('button',{name:/止まらない手順を直す/});
   const open=async()=>{
    await p.locator('#workshop-open-quests').click();
    const group=p.getByRole('button',{name:/入れ子の箱を調べる/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('recursion group missing');
     await next.click();
    }
    await group.click();
   };
   const act=async a=>{await p.locator(`[data-recursion-action="${a}"]`).click();if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error(`horizontal overflow after ${a}`);},finish=async()=>{if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');await p.locator('#recursion-finish').click();await p.locator('#recursion-back').click();},sum=async()=>{for(const a of ['base','next','call','call','base','add','add','next','call','call','call','base','add','add','add','next'])await act(a);};
   stage='sum';await open();await sumQuest.click();await act('base');await act('next');await act('base');if(!(await p.locator('#recursion-status').innerText()).includes('空'))throw Error('wrong base feedback missing');await act('call');await p.reload();await p.locator('#continue').click();if(!(await p.locator('body').innerText()).includes('内側の結果を待つ'))throw Error('stack not restored');for(const a of ['call','base','add','add'])await act(a);if(!(await p.locator('body').innerText()).includes('戻った結果：5'))throw Error('sum result missing');for(const a of ['next','call','call','call','base','add','add','add','next'])await act(a);await finish();await open();if(await repairQuest.count())throw Error('advanced opened after one');
   stage='replay';await sumQuest.click();await p.locator('#recursion-restart').click();await sum();await finish();await open();if(await repairQuest.count())throw Error('replay opened advanced');
   stage='tree';await treeQuest.click();await act('combine');if(!(await p.locator('#recursion-status').innerText()).includes('箱'))throw Error('wrong tree action feedback missing');for(const a of ['descend','descend','leaf','descend','empty','combine','descend','leaf','combine'])await act(a);if(!(await p.locator('body').innerText()).includes('札の数：2'))throw Error('first tree count missing');for(const a of ['next','descend','leaf','descend','empty','descend','descend','leaf','descend','leaf','combine','combine','next'])await act(a);await finish();await open();if(!await repairQuest.isVisible())throw Error('advanced missing');
   stage='repair';await repairQuest.click();await act('test:0');
   if(!(await p.locator('body').innerText()).includes('繰り返されます'))throw Error('repeat explanation missing');
   await act('check');
   if(!(await p.locator('#recursion-status').innerText()).includes('０'))throw Error('repair feedback missing');
   for(const action of ['base:stop','test:0','test:1','test:2','check','test:1','progress:rest','test:0','test:1','test:2','design'])await act(action);
   stage='design';
   if(await p.evaluate(()=>document.activeElement.id)!=='recursion-design')throw Error('design heading not focused');
   await act('test:1');
   if(!(await p.locator('body').innerText()).includes('繰り返すため終了しません'))throw Error('missing repeated-input diagnosis');
   for(const action of ['progress:rest','test:0','test:1','test:2','check'])await act(action);
   if(!(await p.locator('#recursion-status').innerText()).includes('１を返し'))throw Error('invalid recurrence accepted');
   const base=p.locator('[data-recursion-action="base:one"]');
   await base.focus();await p.keyboard.press('Space');await act('combine:multiply');
   await act('test:1');await p.reload();await p.locator('#continue').click();
   if(!(await p.locator('body').innerText()).includes('内側から順に戻った値：1 → 3 → 6'))throw Error('return trace not restored');
   if(await base.getAttribute('aria-pressed')!=='true')throw Error('base selection not restored');
   for(const action of ['test:0','test:2','check'])await act(action);
   if(!(await p.locator('#success-dialog').innerText()).includes('掛け算なら１'))throw Error('learning summary missing');
   await finish();await p.reload();await p.locator('#continue').click();await open();
   if(!(await repairQuest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion not restored');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
