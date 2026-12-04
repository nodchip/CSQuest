async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{
    await p.locator('#observatory-open-quests').click();
    const group=p.getByRole('button',{name:/^案内人形の動きを確かめる/});
    while(!await group.count())await p.getByRole('button',{name:'次の種類 →'}).click();
    await group.click();
   };
   const ruleQuest=p.getByRole('button',{name:/^空に合わせる人形を整える/});
   const observeQuest=p.getByRole('button',{name:/^見えない空を調べる/});
   const riskQuest=p.getByRole('button',{name:/^雨の見込みで道を選ぶ/});
   await open();
   const advance=async()=>{const button=p.locator('.task-review button');if(await button.count()){if(!(await p.locator('#inline-quest-reason').innerText()).includes('。'))throw Error('missing explanation');await p.keyboard.press('Enter');}};
   const act=async a=>{await p.locator(`[data-agent-action="${a}"]`).click();await advance();if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error(`horizontal overflow after ${a}`);},finish=async()=>{if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');await p.locator('#agent-finish').click();await p.locator('#agent-back').click();await open();},rule=async()=>{for(const a of ['set:sun:outside','set:rain:shelter','test:sun','test:rain','check'])await act(a);};
   stage='rule';await ruleQuest.click();await act('set:sun:shelter');await act('test:sun');await act('check');if(!(await p.locator('#agent-status').innerText()).includes('晴れ'))throw Error('feedback missing');await act('set:sun:outside');await p.reload();await p.locator('#continue').click();if(!(await p.getByText(/^規則：屋外の近道。/).innerText()).includes('規則：屋外の近道'))throw Error('rule not restored');for(const a of ['set:rain:shelter','test:sun','test:rain','check'])await act(a);await finish();if(await riskQuest.count())throw Error('advanced opened after one');
   stage='replay';await ruleQuest.click();await p.locator('#agent-restart').click();await rule();await finish();if(await riskQuest.count())throw Error('replay opened advanced');
   stage='observe';await observeQuest.click();await act('choose:outside');if(!(await p.locator('#agent-status').innerText()).includes('雲だけでは晴れと雨を区別できません'))throw Error('observation feedback missing');await act('cloud');await act('sensor');if(!(await p.locator('body').innerText()).includes('追加観測：晴れ'))throw Error('sensor result missing');await act('choose:shelter');if(!(await p.locator('#agent-status').innerText()).includes('追加観測で晴れだと分かりました'))throw Error('wrong choice feedback missing');for(const a of ['choose:outside','cloud','sensor','choose:shelter'])await act(a);await finish();if(!await riskQuest.isVisible())throw Error('advanced missing');
   stage='risk';await riskQuest.click();await act('choose:shelter');if(!(await p.locator('#agent-status').innerText()).includes('2'))throw Error('20% feedback missing');await act('choose:outside');await act('choose:outside');if(!(await p.locator('#agent-status').innerText()).includes('5'))throw Error('50% feedback missing');await act('choose:shelter');await p.locator('#agent-finish').click();if(!(await p.locator('body').innerText()).includes('期待損失は2'))throw Error('summary missing');await p.locator('#agent-back').click();await p.reload();await p.locator('#continue').click();await open();if(!(await riskQuest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion not restored');results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
