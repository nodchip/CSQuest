async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  let stage='open';
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs',
     'tower-name-lab','tower-queue-lab','tower-dnsexpiry-short','tower-dnsexpiry-long'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'sky',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const open=async()=>{
    await click('#sky-open-quests');
    for(let i=0;i<20;i++){
     const group=p.getByRole('button',{name:/宛先と経路を調べる/});
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('programmable relay group missing');
   };
   const id="tower-programmable-relay",lesson="VXLAN",trials=[[[["run"],"西の待ち 9通、東の待ち 0通"],[["split:equal","run"],"西の待ち 0通、東の待ち 0通"],[["split:westTwo","run"],"西の待ち 0通、東の待ち 3通"]],[[["run"],"西で止まった 12通、東で渡せた 12通"],[["plan:east","run"],"東で渡せた 15通、東の待ち 9通"],[["plan:limit","run"],"東の待ち 0通、受付で止めた 9通"]],[[["run"],"村にある地図、書庫への往復 0回"],[["request:record","run"],"書庫から取り寄せた記録、書庫への往復 1回"]],[[["run"],"村の西の窓口、本文 門では読めない"],[["number:18","run"],"村の東の窓口、本文 門では読めない"],[["number:99","run"],"届け先の控えがない"],[["number:18","envelope:open","run"],"村の東の窓口、本文 本文を確かめられる"]],[[["count:eight","run"],"予定の控え 4通、次に確かめること 予定と違う"],[["day:market","run"],"予定の控え 8通、次に確かめること 予定どおり届いた"]],[[["run"],"東の書庫、新しい指図 受け取れない"],[["request:newOffice","run"],"決まりの札が来るまで待つ"],[["signal:fits","run"],"新しい窓口の札を受け取れる"]],[[["east","send","run"],"東の塔に書庫への札がない"],[["reset","rule","east","send","run"],"知らせの行方 書庫へ届いた"]],[[["run"],"一番目の学び舎、元の送り先と合うか 合う"],[["tag:200","run"],"二番目の学び舎、元の送り先と合うか 別の学び舎へ着く"]],[[["run"],"一番目の学び舎の南の机"],[["outer:keep","run"],"学び舎や机が分からない"]],[[["rule:mix","run"],"二つの学び舎が混ざらないか 未確認"],[["check:isolate","run"],"二つの学び舎が混ざらないか 混ざる"],[["rule:separate","run"],"二つの学び舎が混ざらないか 混ざらない"]]];
   const act=action=>p.locator('[data-experiment-action="'+action+'"]');
   const quest=p.locator('[data-board-quest="'+id+'"]');
   const status=p.locator('#experiment-status');
   const next=p.locator('#experiment-next');
   const advance=p.locator('#new-check');
   const reasons=['8通を西に送る', '三刻で9通', '控えに含まれない', '控えにない99番', '普段は4通', '書庫への札は中継塔に残って', '塔で行き先を確かめて', '200番を付ける', '学び舎100番と南の机', '到達だけでは見つからない'];
   await resume();await open();await quest.click();
   stage='compare conditions';
   await act('run').waitFor();
   if(await advance.count())throw Error('untried scene can advance');
   await next.locator('summary').focus();await p.keyboard.press('Space');
   if(await next.getAttribute('open')===null)throw Error('keyboard did not open the hint');
   for(const [i,comparisons] of trials.entries()){
    for(const [j,[actions,expected]] of comparisons.entries()){
     for(const action of actions){
      if(action==='run'){
       await act(action).focus();
       await p.keyboard.press('Space');
      }else await act(action).click();
     }
     if(!(await status.innerText()).includes(expected))throw Error('missing result '+expected);
     if(j===0&&await advance.count())throw Error('scene advanced after one trial');
     if(i===0&&j===0){
      if(await next.getAttribute('open')===null)throw Error('the hint closed during a trial');
      const remaining=await next.locator('li').allTextContents();
      await resume();await act('run').waitFor();
      if(!(await status.innerText()).includes(expected))throw Error('lost the saved trial');
      if(JSON.stringify(await next.locator('li').allTextContents())!==JSON.stringify(remaining))throw Error('lost the saved list of remaining trials');
     }
    }
    if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('horizontal overflow');
    if(await next.count())throw Error('completed trials still listed');
    await advance.click();
    const reason=p.locator('#new-reason');
    if(!(await reason.innerText()).includes(reasons[i]))throw Error('missing explanation '+reasons[i]);
    await p.keyboard.press('Enter');
   }
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes(lesson))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result',null,{timeout:3000});
   await click('#open-result');
   await click('#finish');
   await resume();
   const art=p.locator('img[src$="result-tower-programmable-relay.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('result art did not load');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await click('#new-back');
   await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
