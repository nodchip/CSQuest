async page=>{
 const results=[];
 for(const width of [390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';p.setDefaultTimeout(7000);
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'harbor',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','harbor-parallel-map','harbor-parallel-reduce'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{
    await p.locator('#harbor-open-quests').click();
    const group=p.getByRole('button',{name:/荷物を数える時間を調べる/});
    for(let i=0;i<12;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('harbor category missing');
   };
   const titles={'serial': '一人で荷物を数える', 'parallel': '二人と三人で分担する', 'overhead': '調整時間も入れて比べる'};
   const quest=kind=>p.getByRole('button',{name:new RegExp(titles[kind])});
   const act=async a=>{await p.locator(`[data-performance-action="${a}"]`).click();
    if(await p.locator('#performance-next').count()){
     if(!/分/u.test(await p.locator('#inline-quest-reason').innerText()))throw Error('round reason missing');
     if(!await p.locator('#performance-next').evaluate(e=>e===document.activeElement))throw Error('next focus missing');
     await p.keyboard.press('Enter');
    }
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error(`horizontal overflow after ${a}`);},finish=async reason=>{
    if(await p.locator('#success-dialog').isVisible()||!(await p.locator('#inline-quest-reason').innerText()).includes(reason))throw Error('completion reason missing');
    if(!await p.locator('#open-result').evaluate(e=>e===document.activeElement))throw Error('completion focus missing');
    await p.keyboard.press('Enter');
    if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');
    await p.locator('#performance-finish').click();
    await p.locator('#performance-back').click();
   },serial=async()=>{for(const a of ['prepare','pack:3','pack:3','check','prepare','pack:3','pack:3','pack:3','pack:3','check'])await act(a);};
   stage='serial';await open();await quest('serial').click();await act('check');if(!(await p.locator('#performance-status').innerText()).includes('準備'))throw Error('early check feedback missing');await act('prepare');await act('pack:3');await p.reload();await p.locator('#continue').click();await p.waitForFunction(text=>document.body.innerText.includes(text),'経過：5分',{timeout:8000});for(const a of ['pack:3','check','prepare','pack:3','pack:3','pack:3','pack:3','check'])await act(a);await finish('8分と14分');await open();if(await quest('overhead').count())throw Error('advanced opened after one');
   stage='replay';await quest('serial').click();await p.locator('#performance-restart').click();await serial();await finish('8分と14分');await open();if(await quest('overhead').count())throw Error('replay opened advanced');
   stage='parallel';await quest('parallel').click();await act('try:2');await act('choose:3');if(!(await p.locator('#performance-status').innerText()).includes('まだ3人の場合を試していません'))throw Error('untested choice feedback missing');await act('try:3');if(!(await p.locator('body').innerText()).includes('1人で数えると8分'))throw Error('speedup missing');await act('choose:2');if(!(await p.locator('#performance-status').innerText()).includes('3人の場合は4分'))throw Error('wrong choice feedback missing');for(const a of ['choose:3','try:2','try:3','choose:3'])await act(a);await finish('全部では4分と6分');await open();if(!await quest('overhead').isVisible())throw Error('advanced missing');
   stage='overhead';await quest('overhead').click();for(const a of ['try:2','try:3','try:6'])await act(a);if(!(await p.locator('body').innerText()).includes('打ち合わせ2分'))throw Error('adjustment missing');await act('choose:6');if(!(await p.locator('#performance-status').innerText()).includes('2人と3人の場合は6分'))throw Error('overhead feedback missing');for(const a of ['choose:2','try:2','try:3','try:6','choose:3'])await act(a);await finish('合計9分');await p.reload();await p.locator('#continue').click();await open();if(!(await quest('overhead').getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion not restored');results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
