export function diff(a,b){a=a.toLowerCase();b=b.toLowerCase();const m=a.length,n=b.length,D=[...Array(m+1)].map((_,i)=>[i,...Array(n).fill(0)]);for(let j=1;j<=n;j++)D[0][j]=j;
 for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)D[i][j]=Math.min(D[i-1][j]+1,D[i][j-1]+1,D[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
 const out=[];let i=m,j=n;while(i||j){if(i&&j&&D[i][j]===D[i-1][j-1]+(a[i-1]===b[j-1]?0:1)){out.unshift(a[i-1]===b[j-1]?{c:b[j-1],t:'ok'}:{c:b[j-1],t:'sub',was:a[i-1]});i--;j--}
 else if(j&&D[i][j]===D[i][j-1]+1){out.unshift({c:b[j-1],t:'miss'});j--}else{out.unshift({c:a[i-1],t:'extra'});i--}}return{dist:D[m][n],out}}
// Robust typed-answer check: NFKC, strip invisible chars/punctuation/spaces, case-insensitive; accepts salt-free form and alternates; 1 typo = "almost" (counted correct).
const SALT=/\b(hydrochloride|hcl|hydrobromide|sodium|potassium|calcium|magnesium|maleate|mesylate|besylate|succinate|tartrate|fumarate|citrate|sulfate|sulphate|phosphate|acetate|dihydrate|monohydrate|trihydrate|hyclate|bromide|chloride|disodium|dipropionate|propionate|furoate|valerate|xinafoate|trihydrate)\b/g;
export const normAns=s=>String(s??'').normalize('NFKC').replace(/[\u00A0\u2000-\u200F\u2028-\u202F\u205F-\u2064\uFEFF]/g,' ').toLowerCase().replace(/\(.*?\)/g,' ').replace(/[^a-z0-9]+/g,'');
const forms=t=>{const base=String(t??'').normalize('NFKC').toLowerCase();const v=[base,base.replace(SALT,' ')];for(const p of base.split(/\s*(?:,|;|\bor\b)\s*/))v.push(p,p.replace(SALT,' '));return [...new Set(v.map(normAns).filter(Boolean))]};
export function checkAns(input,target,alts=[]){const a=normAns(input);if(!a)return{ok:false,almost:false,dist:99};const F=[target,...alts].flatMap(forms);
 if(F.includes(a))return{ok:true,almost:false,dist:0};const best=Math.min(...F.map(f=>diff(a,f).dist));const almost=best===1&&a.length>=5;return{ok:almost,almost,dist:best}}
