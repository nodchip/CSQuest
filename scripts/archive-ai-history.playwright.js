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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','archive-ai-history','guide-work-conditions','guide-mentored-work','guide-credentials-codes','guide-technology-values','guide-ewaste-policy','guide-lantern-lifecycle','guide-system-footprint','guide-river-observations','guide-context-directions','guide-notice-exposure','guide-accessible-services','guide-civic-review','guide-network-access','archive-calculation-instruments','archive-early-computers','archive-personal-computers','archive-network-history','archive-mobile-cloud'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'mid-archive',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#archive-open-quests').click();
    const group=p.getByRole('button',{name:/持ち歩く道具と新しい計算を調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('archive-ai-history group missing');
   };
   const id="archive-ai-history",lesson="人工知能の研究には、1955年のDartmouth提案と1956年の研究会、規則に基づく構成選択を扱った1980年のR1、2012年の画像分類、2017年に機械翻訳で評価されたTransformerなどがあります",trials=[[[["run"],"まだ調べていない"],[["book:picking","run"],"選んだ部品と、その理由"],[["book:portraits","run"],"正しく分けられたか"],[["book:language","run"],"新しく案内を書かせる時"]],[[["run"],"小さな棚へ置く"],[["piece:wide","run"],"大きな棚へ置く"],[["piece:unsure","run"],"選ばずに係へ戻す"]],[[["run"],"先頭に来た巻物 冬の食料"],[["scope:trail","run"],"先頭に来た巻物 川の案内"]],[[["run"],"別の棚に置いた絵 0枚"],[["deck:novel","run"],"別の棚に置いた絵 1枚"],[["deck:dusk","run"],"別の棚に置いた絵 2枚"]],[[["run"],"時刻 控えと合う"],[["draft:pretty","run"],"夕べの鐘と書いてあり、控えと違う"],[["draft:wrong","run"],"西門と書いてあり、控えと違う"]],[[["run"],"筆を取った係が"],[["plan:help","run"],"違ったら直す"],[["plan:rush","run"],"そのまま掲示に出る"]]];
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
   const explanations=["相談の記録だけで、仕掛けが動いたとは言えません","幅1は上限2以下なので小さな棚、幅3ははみ出すので大きな棚です","全体では冬の食料が11人で最多ですが、山の地図を借りた6人の中では2人です","練習で見た4枚がすべて合っていても、初めて見る昼の絵では1枚、夕暮れでは2枚を間違えます","東門が合っていても「夕べの鐘」なら舟に遅れ、昼の鐘でも「西門」なら違う門へ向かいます","台が下書きしても、掲示前に板番が門と時刻を元の控えと照らせば、調べる仕事は残ります"];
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
   for(const [label,href] of [["Dartmouthの研究提案","https://www-formal.stanford.edu/jmc/history/dartmouth/dartmouth.html"],["R1の報告","https://www.aaaipress.org/Library/AAAI/1980/aaai80-076.php"],["画像分類の研究","https://proceedings.neurips.cc/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html"],["Transformerの研究","https://proceedings.neurips.cc/paper/2017/file/3f5ee243547dee91fbd053c1c4a845aa-Paper.pdf"]]){
    const link=citations.getByRole('link',{name:label,exact:true});
    await link.waitFor();
    if(await link.getAttribute('href')!==href)throw Error('lesson source is missing');
   }
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-archive-ai-history.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("同じように読みやすくても、違う門を案内する下書きがあったね。元の控えを読む仕事は展示にも書いておこう。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
