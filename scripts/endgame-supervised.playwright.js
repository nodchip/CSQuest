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
    const group=p.getByRole('button',{name:/^花札から規則を学ぶ/});
    while(!await group.count())await p.getByRole('button',{name:'次の種類 →'}).click();
    await group.click();
   };
   const trainQuest=p.getByRole('button',{name:/^訓練札で規則を選ぶ/});
   const evaluateQuest=p.getByRole('button',{name:/^別の札で規則を試す/});
   const separateQuest=p.getByRole('button',{name:/^選ぶ札と評価する札を分ける/});
   await open();
   const advance=async()=>{const button=p.locator('.task-review button');if(await button.count()){if(!(await p.locator('#inline-quest-reason').innerText()).includes('。'))throw Error('missing explanation');await p.keyboard.press('Enter');}};
   const act=async a=>{await p.locator(`[data-supervised-action="${a}"]`).click();await advance();if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error(`horizontal overflow after ${a}`);},finish=async()=>{if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');await p.locator('#supervised-finish').click();await p.locator('#supervised-back').click();await open();},train=async()=>{for(const a of ['try:2','try:3','try:4','choose:3','try:2','try:3','try:4','choose:4'])await act(a);},hidden=async()=>{if((await p.locator('section.panel li').allTextContents()).some(t=>t.includes('正解')))throw Error('label revealed before prediction');};
   stage='train';await trainQuest.click();await act('try:2');await act('choose:2');if(!(await p.locator('#supervised-status').innerText()).includes('しきい値3と4の結果がまだありません'))throw Error('untested candidate feedback missing');await p.reload();await p.locator('#continue').click();if(!(await p.getByText(/しきい値2：/).innerText()).includes('しきい値2：'))throw Error('trial not restored');for(const a of ['try:3','try:4','choose:4'])await act(a);if(!(await p.locator('#supervised-status').innerText()).includes('最小'))throw Error('wrong threshold feedback missing');for(const a of ['choose:2','try:2','try:3','try:4','choose:3'])await act(a);await finish();if(await separateQuest.count())throw Error('advanced opened after one');
   stage='replay';await trainQuest.click();await p.locator('#supervised-restart').click();await train();await finish();if(await separateQuest.count())throw Error('replay opened advanced');
   stage='evaluate';await evaluateQuest.click();await hidden();for(const a of ['predict','predict','predict'])await act(a);await hidden();await act('reveal');if(!(await p.locator('section.panel li').allTextContents()).some(t=>t.includes('正解')))throw Error('label missing after reveal');await act('answer:0');if(!(await p.locator('#supervised-status').innerText()).includes('予測が青、正解が赤'))throw Error('wrong count feedback missing');for(const a of ['answer:1','predict','predict','predict','reveal','answer:0'])await act(a);await finish();if(!await separateQuest.isVisible())throw Error('advanced missing');
   stage='separate';await separateQuest.click();for(const a of ['try:2','try:3','try:4','choose:3'])await act(a);if(!(await p.locator('#supervised-status').innerText()).includes('検証'))throw Error('selection feedback missing');await act('choose:2');await hidden();await act('predict');await hidden();for(const a of ['reveal','answer:1','try:2','try:3','try:4','choose:4','predict','reveal','answer:0'])await act(a);await finish();await p.reload();await p.locator('#continue').click();await open();if(!(await separateQuest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion not restored');results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
