async (page, capture = async () => {}) => {
 const url = new URL('./',page.url()).href;
 const ids = ['workshop-lambdajourney-simple','gate-automata-even','workshop-flower-lab','tower-http-request','valley-modeling-one',
  'workshop-streamjourney-eager','forge-cache-temporal','observatory-cluster-far',
  'archive-bstd-leaf','harbor-deadlock-cycle','garden-vector-add','forge-objects-identity','tower-events-register','river-type-branch',
  'workshop-sharingjourney-value','workshop-closurejourney-first','observatory-pcajourney-diagonal',
  'observatory-eulerlantern-coarse','observatory-lightintegral-left','observatory-threedraws-one'];
 const results = [];
 for(const viewport of [{width:1280,height:800},{width:1024,height:768},{width:390,height:844}]){
  const context = await page.context().browser().newContext({viewport,reducedMotion:'reduce'});
  const p = await context.newPage(),errors = [],layouts = [];
  p.setDefaultTimeout(8000);
  p.on('pageerror',error=>errors.push(error.message));
  p.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  p.on('response',response=>{if(response.status()===404)errors.push(`404 ${response.url()}`);});
  try{
   await p.goto(url);
   const seed = await p.evaluate(async()=>{
    const {worldRegionQuests,storyRegions} = await import('./src/world-progress.js');
    const {climaxSteps} = await import('./src/story-climax.js');
    return {program:['forward','forward'],executed:true,completed:[...new Set([...storyRegions.flatMap(region=>worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs',
     'river-type-tools','river-type-record'])],
     storyClimaxHistory:climaxSteps.map(step=>step.answer),storyClimaxComplete:true};
   });
   for(const id of ids){
    await p.evaluate(({seed,id})=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({...seed,place:id})),{seed,id});
    await p.reload();
    await p.locator('#continue').click();
    const lab = p.locator(`.custom-lab[data-quest-id="${id}"]`);
    await lab.waitFor();
    const layout = await lab.evaluate(node=>{
     const visual=node.querySelector('.lab-context'), controls=node.querySelector('.lab-controls');
     const rect=element=>element.getBoundingClientRect();
     const action=[...controls.querySelectorAll('button:not(dialog button)')].filter(button=>button.getClientRects().length&&!button.disabled);
     const prompt=[...visual.querySelectorAll(':scope > p')].find(p=>p.textContent.startsWith('今の式：'));
     const nextParagraph=prompt?.nextElementSibling;
     const question=nextParagraph?.matches('p')?nextParagraph:prompt;
     const briefing=visual.querySelector('.lab-briefing');
     return {left:rect(visual).left,right:rect(controls).left,first:rect(action[0]).bottom,
      primary:action.filter(button=>button.matches('.primary, [id$="-check"]')).map(button=>rect(button).bottom),
      scroll:Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth),
      contextScroll:visual.scrollHeight-visual.clientHeight,
      question:question&&{text:question.textContent,bottom:rect(question).bottom,briefingTop:briefing&&rect(briefing).top},
      progress:visual.querySelector('progress').max};
    });
    if(layout.scroll||layout.contextScroll>1||!layout.progress||viewport.width===1280&&(layout.left>=layout.right||layout.first>viewport.height||layout.primary.some(bottom=>bottom>viewport.height)))throw Error(`${id}: ${JSON.stringify(layout)}`);
    if(id==='workshop-lambdajourney-simple'&&(!layout.question?.text.includes('選')||layout.question.bottom>viewport.height||layout.question.bottom>layout.question.briefingTop))throw Error(`${id}: the current question is not visible above the briefing ${JSON.stringify(layout.question)}`);
    if(id.startsWith('observatory-')&&(await p.locator('header small').textContent())!=='夢見の観測所')throw Error(`${id}: inconsistent observatory name`);
    layouts.push({id,...layout});
    await capture(p,id,viewport);
   }
   results.push({viewport,ok:!errors.length,layouts,errors});
  }catch(error){results.push({viewport,ok:false,error:String(error),layouts,errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
