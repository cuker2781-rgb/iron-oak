import {readFileSync} from 'node:fs'
const [a,b]=['en','uk'].map(l=>JSON.parse(readFileSync('src/locales/'+l+'.json','utf8')))
for(const k of new Set([...Object.keys(a),...Object.keys(b)])){
 if(!a[k]||!b[k]||a[k].length!==b[k].length||[...a[k],...b[k]].some(x=>!x.trim()))throw Error(k)
}
console.log(Object.values(a).flat().length,'translations OK')
