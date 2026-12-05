async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  p.setDefaultTimeout(7500);
  let stage='open';
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','archive-history-perspectives','guide-work-conditions','guide-mentored-work','guide-credentials-codes','guide-technology-values','guide-ewaste-policy','guide-lantern-lifecycle','guide-system-footprint','guide-river-observations','guide-context-directions','guide-notice-exposure','guide-accessible-services','guide-civic-review','guide-network-access','archive-calculation-instruments','archive-early-computers','archive-personal-computers','archive-network-history','archive-mobile-cloud','archive-ai-history'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'mid-archive',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#archive-open-quests').click();
    const group=p.getByRole('button',{name:/歴史からこれからの使い方を考える/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('archive-history-perspectives group missing');
   };
   const id="archive-history-perspectives",lesson="計算機史には、TRADICのようなトランジスタ化、IBM System/360の互換性、Webでの文書の共有などがあります",trials=[[[["run"],"店や書庫を探す"],[["place:trail","run"],"短い返事を受け取る"],[["place:coin","run"],"銅貨を受け取る"]],[[["run"],"小さな部品で信号"],[["piece:instructions","run"],"大きさの違う台"],[["piece:documents","run"],"別の書庫の文書"]],[[["run"],"試作で使えた仕事"],[["evidence:distribution","run"],"借りられた場所"]],[[["run"],"別の二枚に"],[["record:cause","run"],"資料に記されていない"],[["record:follow","run"],"控えを分けた"]],[[["run"],"部品が4倍"],[["record:cost","run"],"費用は以前の1.25倍"]],[[["run"],"二つを終えるまで 6刻"],[["tool:new","run"],"二つを終えるまで 3刻"],[["case:puzzle","run"],"二つを終えるまで 7刻"],[["tool:before","run"],"二つを終えるまで 7刻"]],[[["run"],"近くの窓口ですぐ"],[["task:group","run"],"別の場所でも試したい"],[["place:remote","run"],"まとめて数えられた"]]];
   const act=action=>p.locator('[data-experiment-action="'+action+'"]');
   const quest=p.locator('[data-board-quest="'+id+'"]');
   const status=p.locator('#experiment-status');
   const next=p.locator('#experiment-next');
   const advance=p.locator('#new-check');
   await resume();await open();await quest.click();
   stage='compare conditions';
   await act('run').waitFor();
   if(await advance.count())throw Error('untried scene can advance');
   await next.locator('summary').focus();await p.keyboard.press('Space');
   if(await next.getAttribute('open')===null)throw Error('keyboard did not open the hint');
   const explanations=["目録なら家の台に店や書庫の情報が届けば探せます","小さな部品は台の中で信号を切り替えます","試作の絵で、どんな仕掛けを試せたかは分かりますが、借り手がいたかまでは分かりません","この工房の二枚に同じ印があったことは記録で確認できます","部品は2個から8個で4倍ですが、費用は8枚から10枚で1.25倍です","同じ書式の控えなら、新しい台は書く2刻と見直す1刻で3刻、前の台は6刻です","昼は書庫の机なら遠くの便を待たずにその場で読めます"];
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
    await reason.waitFor();
    if(!(await reason.innerText()).includes(explanations[i]))throw Error('missing explanation: '+explanations[i]);
    await p.keyboard.press('Enter');
   }
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes(lesson))throw Error('lesson missing');
   const citations=p.locator('#success-dialog details').filter({hasText:'出典'});
   await citations.locator('summary').click();
   for(const [label,href] of [["IBM System/360の記録","https://www.ibm.com/history/system-360"],["CERNのWeb史","https://home.cern/science/computing/the-birth-of-the-web/"],["Intelのムーアの法則の解説","https://www.intel.com/content/www/us/en/newsroom/resources/moores-law.htm"],["ベル研究所によるTRADICの紹介","https://www.worldradiohistory.com/Archive-Bell-Laboratories-Record/50s/Bell-Laboratories-Record-1958-08.pdf#page=31"]]){
    const link=citations.getByRole('link',{name:label,exact:true});
    await link.waitFor();
    if(await link.getAttribute('href')!==href)throw Error('lesson source is missing');
   }
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-archive-history-perspectives.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("試作の絵だけでは、誰が使えたかは分からなかったね。窓口の記録も並べたから、次の旅人も手がかりを見つけられるよ。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
