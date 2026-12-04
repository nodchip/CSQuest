export function matchesEntranceAnswer(scenario, selection) {
 if(!scenario||!Array.isArray(selection)||new Set(selection).size!==selection.length)return false;
 const answers=[scenario.answer,...(scenario.alternateAnswers??[])];
 return answers.some(expected=>selection.length===expected.length&&selection.every((n,i)=>
  scenario.mode==='sequence'?n===expected[i]:expected.includes(n)));
}
