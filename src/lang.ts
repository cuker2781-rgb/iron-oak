import {createContext,useContext} from 'react'
import en from './locales/en.json'
import uk from './locales/uk.json'
export type Language='en'|'uk'
export function dictionary(lang:Language){
 const locale=lang==='en'?'en-GB':'uk-UA'
 const num=(n:number)=>new Intl.NumberFormat(locale,{useGrouping:true}).format(n)
 const t=(key:keyof typeof en,i=0)=>({en,uk}[lang][key][i])
 const time=(minutes:number)=>new Intl.DateTimeFormat(locale,{hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(2026,0,1,0,minutes))
 const date=(d:string)=>new Intl.DateTimeFormat(locale,{day:'numeric',month:'short',weekday:'short'}).format(new Date(d+'T12:00'))
 return {lang,t,time,date,num,price:(n:number)=>num(n)+' ₴'}
}
export const LanguageContext=createContext(dictionary('en'))
export const useLang=()=>useContext(LanguageContext)
