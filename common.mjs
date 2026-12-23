import fs from 'node:fs';
import {fileURLToPath} from 'node:url';

export const dir=fileURLToPath(new URL('.',import.meta.url));

export function log(file,line){
 try{
  const p=dir+file+'.log';
  if(fs.existsSync(p)&&fs.statSync(p).size>262144)fs.renameSync(p,p+'.old');
  fs.appendFileSync(p,new Date().toISOString()+' '+line+'\n');
 }catch{}
}
