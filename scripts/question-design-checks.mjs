const directive = /[？?]|(?:ください|ましょう|よう|こう|そう|ぼう|ろう|ごう|もう|おう|てね|でね|かな|でしょう)(?:[。!！]|$)|(?:ますか|でしょうか)[。!！]*$|(?:順に|それぞれ|全部|すべて).{0,30}(?:選ぶ|並べる|試す|比べる)|(?:選びます|並べます|調べます|試します|確かめます)[。!！]*$/u;

export function looksLikeHeading(prompt) {
 const text=prompt.trim().replace(/\s+/gu,' ');
 return [...text].length<=55&&!directive.test(text);
}
