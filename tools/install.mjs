import fs from 'node:fs'
import {homedir} from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
const source=fileURLToPath(new URL('../skills/scrolldirector/',import.meta.url))
const target=path.resolve(process.env.CODEX_HOME||path.join(homedir(),'.codex'),'skills','scrolldirector')
if(fs.existsSync(target))throw Error('Existing installation left intact at '+target+'. Move it aside before reinstalling.')
fs.mkdirSync(path.dirname(target),{recursive:true})
fs.cpSync(source,target,{recursive:true,force:false,errorOnExist:true})
console.log('Installed at',target)
console.log('Start a new Codex session and invoke $scrolldirector.')
