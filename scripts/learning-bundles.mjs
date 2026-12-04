import {parse} from 'acorn';
import {questDefinitions,gatheringQuest} from '../src/quest-registry.js';
import {fourResults} from '../src/four-regions.js?v=quest-endings1';
import {journeyQuests} from '../src/workshop-journey-data.js?v=wording-workshop1';

function walk(node,visit){
 if(!node||typeof node!=='object')return;
 if(node.type)visit(node);
 for(const child of Object.values(node))walk(child,visit);
}

function declarations(node){
 const result=new Map();
 walk(node,item=>{
  if(item.type==='VariableDeclarator'&&item.id.type==='Identifier'&&item.init)result.set(item.id.name,item.init);
 });
 return result;
}

function lessonValue(node,names,remaining=15){
 if(!node||!remaining)return undefined;
 const resolve=child=>lessonValue(child,names,remaining-1);
 if(node.type==='Literal')return node.value;
 if(node.type==='Identifier'){
  const value=names.get(node.name);
  return value&&typeof value==='object'?resolve(value):value;
 }
 if(node.type==='TemplateLiteral'){
  const parts=node.expressions.map(resolve);
  if(parts.some(part=>part===undefined))return undefined;
  return node.quasis.reduce((text,part,index)=>text+(index?parts[index-1]:'')+part.value.cooked,'');
 }
 if(node.type==='ObjectExpression')return Object.fromEntries(node.properties.filter(property=>property.type==='Property')
  .map(property=>[property.key.name??property.key.value,resolve(property.value)]));
 if(node.type==='MemberExpression'){
  const owner=resolve(node.object),key=node.computed?resolve(node.property):node.property.name;
  return owner&&Object.hasOwn(owner,key)?owner[key]:undefined;
 }
 if(node.type==='BinaryExpression'){
  const left=resolve(node.left),right=resolve(node.right);
  if(left===undefined||right===undefined)return undefined;
  if(node.operator==='===')return left===right;
  if(node.operator==='!==')return left!==right;
  if(node.operator==='+')return left+right;
 }
 if(node.type==='LogicalExpression'){
  const left=resolve(node.left);
  if(left!==undefined)return node.operator==='&&'?left&&resolve(node.right):left||resolve(node.right);
 }
 if(node.type==='ConditionalExpression'){
  const condition=resolve(node.test);
  if(condition!==undefined)return resolve(condition?node.consequent:node.alternate);
  const alternatives=[resolve(node.consequent),resolve(node.alternate)].filter(value=>typeof value==='string');
  return [...new Set(alternatives)].join('\n\n')||undefined;
 }
 return undefined;
}

function rendererMap(functions){
 const byView=new Map();
 for(const name of ['renderRegisteredQuest','renderDedicatedQuest']){
  walk(functions.get(name),node=>{
   if(node.type!=='SwitchStatement')return;
   let next;
   for(const item of [...node.cases].reverse()){
    if(item.consequent.length){
     next=undefined;
     walk(item.consequent,expression=>{
      if(!next&&expression.type==='CallExpression'&&functions.has(expression.callee.name))next=expression.callee.name;
     });
    }
    if(item.test?.type==='Literal'&&next)byView.set(item.test.value,next);
   }
  });
 }
 return byView;
}

export function legacyQuestionViews(source){
 const ast=parse(source,{ecmaVersion:'latest',sourceType:'module',locations:true});
 const functions=new Map(ast.body.filter(node=>node.type==='FunctionDeclaration').map(node=>[node.id.name,node]));
 const byView=rendererMap(functions),byRenderer=new Map();
 for(const name of new Set(byView.values())){
  const renderer=functions.get(name),locals=declarations(renderer.body);
  const reviewLines=[],autoDialogLines=[];
  walk(renderer.body,node=>{
   if(node.type!=='CallExpression')return;
   if(['addInlineCompletionReview','addInlineQuestReview'].includes(node.callee.name)){
    reviewLines.push(node.loc.start.line);
   }
   if(node.callee.name!=='showAdventureModal')return;
   const [argument]=node.arguments;
   const dialog=argument?.type==='Identifier'?locals.get(argument.name):argument;
   if(dialog&&source.slice(dialog.start,dialog.end).includes('#success-dialog'))autoDialogLines.push(node.loc.start.line);
  });
  byRenderer.set(name,{renderer:name,rendererLine:renderer.loc.start.line,reviewLines,autoDialogLines});
 }
 return new Map([...byView].map(([view,name])=>[view,byRenderer.get(name)]));
}

export function legacyLearningNotes(source){
 const ast=parse(source,{ecmaVersion:'latest',sourceType:'module'});
 const functions=new Map(ast.body.filter(node=>node.type==='FunctionDeclaration').map(node=>[node.id.name,node]));
 const byView=rendererMap(functions);
 const global=declarations(ast.body.filter(node=>node.type==='VariableDeclaration'));
 const notes={};
 for(const definition of [...questDefinitions.values(),gatheringQuest]){
  const {id,view,activity}=definition;
  if(activity==='scenarios')continue;
  if(journeyQuests[id]?.lesson){notes[id]=journeyQuests[id].lesson;continue;}
  if(fourResults[id]?.lesson){notes[id]=fourResults[id].lesson;continue;}
  const renderer=functions.get(byView.get(view));
  if(!renderer)continue;
  const contexts=new Map([...global,...declarations(renderer.body)]);
  const lastPart=id.split('-').at(-1);
  contexts.set('id',id);
  contexts.set('kind',lastPart);
  contexts.set('place',id);
  contexts.set('sorting',id==='city-sort');
  if(id===gatheringQuest.id){
   const stages=contexts.get('lesson')?.object?.elements??[];
   notes[id]=stages.map(value=>lessonValue(value,contexts)).filter(Boolean).join('\n\n');
   continue;
  }
  const lessons=new Set();
  walk(renderer.body,node=>{
   if(node.type!=='CallExpression'||!['questSuccessDialog','renderPathQuest'].includes(node.callee.name))return;
   const property=node.arguments[0]?.properties?.find(item=>item.key?.name==='lesson');
   const text=lessonValue(property?.value,contexts);
   if(typeof text==='string'&&text.trim())lessons.add(text.trim());
  });
  if(!lessons.size)throw Error(`Missing learning notes for ${id}`);
  notes[id]=[...lessons].join('\n\n');
 }
 return notes;
}
