import {apply} from './research-v4.mjs';
import assert from 'node:assert/strict';

const moduleUrl=process.env.DSH_HTTP_PROVIDER_MODULE;
if(!moduleUrl)throw Error('Set DSH_HTTP_PROVIDER_MODULE to the file URL of the DSH HTTP provider module.');
const {HttpFetchProvider,DEFAULT_USER_AGENT}=await import(moduleUrl);

const h=new HttpFetchProvider({maxResponseBytes:5000000,maxBodyChars:100000,timeoutMs:30000,maxRedirects:5,userAgent:DEFAULT_USER_AGENT});
let p,g;const hooks={},agent={};
apply({web:{registerFetchProvider(x){p=x},registerSearchProvider(){},fetchProviders:new Map([['http',h]])},tools:{guard(x){g=x}},on(n,x){hooks[n]=x}});
const url='https://www.st.com/resource/en/datasheet/stm32f405rg.pdf';
const call=u=>hooks['tools/execute']({name:'web_fetch',agent},()=>p.fetch({url:u},new AbortController().signal));
let r=await call(url);console.log(r.statusCode,r.body.content.length);
await assert.rejects(call(url),/取得済み/);
assert(g({name:'pwsh',agent,arguments:{command:'curl '+url}}));
assert.equal(g({name:'pwsh',agent,arguments:{command:'echo ok'}}),undefined);
const pages=await call(url+'#page=81');
assert(pages.body.content.includes('[PDF p.81]'));assert(pages.body.content.includes('VDD'));
console.log('PASS duplicate control, page 81, 82, 83 from memory');
hooks['agent/pre-step']({agent,messages:[{source:{kind:'user'}}]},()=>{});
assert.equal(g({name:'pwsh',agent,arguments:{command:'curl '+url}}),undefined);
