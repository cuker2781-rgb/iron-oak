export const paths=['/','/services','/barbers','/works','/contact','/booking']
export const config={hours:[[10,21],[11,19]],hook:import.meta.env.VITE_TELEGRAM_WEBHOOK}
export const services=[[600,60,1,4],[700,70,1,4],[450,40,2,1],[650,45,2,0],[950,100,3,1],[1000,90,3,4],[250,20,1,5]]
export const years=[12,8,7,6,5]
export const scene={progress:0,tool:4,speed:0,burst:0,active:true}
export const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
export const pad=(i:number)=>String(i).padStart(2,'0')
