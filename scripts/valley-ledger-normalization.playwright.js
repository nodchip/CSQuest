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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','data-filter','data-join','valley-database-pipeline','valley-query-cards','valley-schema-cards','valley-ledger-keys'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'valley',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const open=async()=>{
    await click('#valley-open-quests');
    const group=p.getByRole('button',{name:/荷物と届け先を確かめる/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('delivery group missing');
     await next.click();
    }
    await group.click();
   };
   const id="valley-ledger-normalization",lesson="正規化は追加・更新・削除の異常を減らします",trials=[[[["run"],"同じ講座に二つの名前が残った"],[["mode:split","run"],"帳面を直せた"],[["change:insert","run"],"M 月"],[["mode:combined","run"],"登録者がいないので書けない"],[["change:delete","run"],"講座の記録も消えた"],[["mode:split","run"],"T 太陽"]],[[["run"],"セージの束数 一欄では読めない"],[["rows:single","run"],"セージの束数 2束"]],[[["run"],"配達が一つに決まるか 決まる"],[["find:1","run"],"決まる欄 村番号・村名"],[["find:2","run"],"決まる欄 札番号・村番号・薬草・村名・束数"]],[[["run"],"札の控えを引いて分かる欄 札番号・村番号、村の一覧も引いて分かる欄 札番号・村番号・村名"],[["lookup:village","run"],"村の一覧も引いて分かる欄 村番号・村名"],[["lookup:name","run"],"村の一覧も引いて分かる欄 村名"]],[[["run"],"帳面を合わせた行 5行"],[["layout:1","run"],"帳面を合わせた行 3行、元にはない配達 なし、二冊を別々に読めば全ての約束を確かめられるか 全て確かめられる"],[["layout:2","run"],"確かめられない約束がある"]],[[["run"],"帳面で分かる欄 薬草・棚"],[["lookup:villageHerb","run"],"帳面で分かる欄 村・薬草・棚"],[["lookup:villageShelf","run"],"帳面で分かる欄 村・薬草・棚"]],[[["run"],"元の行だけに戻せるか 余分な組が入りうる"],[["layout:2","run"],"二冊に共通する欄 薬草、元の行だけに戻せるか 余分な組が入りうる"],[["layout:1","run"],"元の行だけに戻せるか 戻せる、別々に調べられない約束 村・薬草から棚が決まる"]]];
   const act=action=>p.locator('[data-experiment-action="'+action+'"]');
   const quest=p.locator('[data-board-quest="'+id+'"]');
   const status=p.locator('#experiment-status');
   const next=p.locator('#experiment-next');
   const advance=p.locator('#new-check');
   const reasons=['申込がなくても講座を追加', 'セージと一致する行', '村番号だけでは一件に決まりません', '村名へ二段階', '元にない配達が増えます', '村までは決まりません', '二冊を合わせて調べます'];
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
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-valley-ledger-normalization.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("薄荷の名前だけで二冊を合わせると、行くはずのない村まで出てきたわね。次からは村番号を見て写すわ。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
