async page=>{
 const results=[];
 for(const width of [390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'mid-windmill',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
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
   const overflow=async()=>{if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');},act=async a=>{await p.locator(`[data-rle-action="${a}"]`).click();if(a==='check'&&await p.locator('#rle-next').count()){
    const explanation=await p.locator('#inline-quest-reason').innerText();
    if(!/色が変わる|書かれた順|模様は8ビット/u.test(explanation))throw Error('round reason missing');
    if(!await p.locator('#rle-next').evaluate(e=>document.activeElement===e))throw Error('next focus missing');
    await p.keyboard.press('Enter');
   }await overflow();},run=async(x,n)=>{await p.locator('#rle-color').selectOption(x);await p.locator('#rle-count').selectOption(String(n));await p.locator('#rle-make').click();await overflow();},finish=async reason=>{if(await p.locator('#success-dialog').isVisible()||!(await p.locator('#inline-quest-reason').innerText()).includes(reason))throw Error('completion reason missing');await p.keyboard.press('Enter');if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');await p.locator('#rle-finish').click();await p.locator('#rle-back').click();},encode=async()=>{await run('R',3);await run('B',3);await act('check');await run('R',1);await run('B',1);await run('R',1);await act('check');};
   stage='encode';await open('続く色を札にまとめる');await run('R',2);if(!(await p.locator('#rle-status').innerText()).includes('赤は3個続きます'))throw Error('wrong run hint missing');await run('R',3);await p.reload();await p.locator('#continue').click();await p.waitForFunction(text=>document.body.innerText.includes(text),'（赤、3個）',{timeout:8000});await run('B',3);await act('check');await run('R',1);await run('B',1);await run('R',1);await act('check');await finish('離れた同じ色');if(await listed('札の長さを比べる'))throw Error('advanced opened after one');
   stage='replay';await open('続く色を札にまとめる',true);await p.locator('#rle-restart').click();await encode();await finish('離れた同じ色');if(await listed('札の長さを比べる'))throw Error('replay opened advanced');
   stage='decode';await open('札から模様を戻す');await act('emit:B');if(!(await p.locator('#rle-status').innerText()).includes('次の印は赤'))throw Error('wrong colour hint missing');for(const x of ['R','R','R','B','B','R'])await act(`emit:${x}`);await act('check');for(const x of ['B','R','R'])await act(`emit:${x}`);await act('check');await finish('元の模様を再現');if(!await listed('札の長さを比べる'))throw Error('advanced missing');
   stage='compare';await open('札の長さを比べる');await run('R',8);if(!(await p.locator('body').innerText()).includes('1組 × 4 ビット = 4'))throw Error('size missing');await act('judge:more');if(!(await p.locator('#rle-status').innerText()).includes('4ビット'))throw Error('wrong size hint missing');await act('judge:less');await act('check');await run('R',4);await run('B',4);await act('judge:equal');await act('check');for(const x of ['R','B','R','B','R','B','R','B'])await run(x,1);await act('judge:more');await act('check');await finish('32ビット');await p.reload();await p.locator('#continue').click();if(!await listed('札の長さを比べる',true))throw Error('completion not restored');results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
