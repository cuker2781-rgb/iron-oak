import {readdirSync,existsSync} from 'node:fs'
import {defineConfig} from 'vite'
const files=['img','models'].flatMap(d=>existsSync('public/'+d)?readdirSync('public/'+d).map(f=>'/'+d+'/'+f):[])
export default defineConfig({define:{__ASSETS__:JSON.stringify(files)}})
