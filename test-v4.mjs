import assert from 'node:assert/strict';
import {plan,apply,makeProvider} from './research-v4.mjs';
const queries=[],hooks={};let p,guard;
apply({web:{registerFetchProvider(){},registerSearchProvider(x){p=x},searchProviders:new Map([['rustxng',{async search(req){
 queries.push(req.query);
 if(req.query.includes('ZERO'))throw Error('RustXNG returned no results');
 return {sources:[{url:'https://ja.wikipedia.org/wiki/a'},{url:'https://www.st.com/product'},{url:'https://example.org'}]}
}}]])},on:(n,h)=>hooks[n]=h,tools:{guard(h){guard=h}}});
assert.equal(plan('日経平均 2024年2月22日 終値 40945円 史上最高値 34年2カ月ぶり'),'日経平均 2024年2月22日 終値 史上最高値');
assert.equal(plan('STM32F405 datasheet absolute maximum ratings'),'STM32F405 datasheet absolute maximum ratings');
for(const q of ['GDP test@example.invalid','exampleinternal GDP','GDP 192.168.1.2','内部案件 社内 GDP','FPGA C:\\test.txt','GDP 090-0000-0000','技術 private-project-123','GDP 経済 物価 金利 地価 失業率']){
 const out=await p.search({query:q});assert(!out.sources.length,q)
}
assert.equal(queries.length,0);
assert(guard({name:'web_fetch',arguments:{url:'http://127.0.0.1/secret'}}));
const agent={},request=()=>hooks['tools/execute']({name:'web_search',agent},()=>p.search({query:'STM32F405 datasheet'}));
const res=await Promise.all(Array.from({length:12},request));
assert.equal(queries.length,10);assert.equal(res[0].sources[0].url,'https://www.st.com/product');
hooks['agent/pre-step']({agent,messages:[{source:{kind:'user'}}]},()=>{});
await request();assert.equal(queries.length,11);
await p.search({query:'ZERO データシート 最新'});assert(queries.includes('ZERO datasheet'));
console.log('PASS privacy, limits, concurrent calls, reset, dates, part numbers, priority, retry');

for(const url of ['https://www.st.com/en/microcontrollers-microprocessors/stm32f405rg.html','https://www.st.com/resource/en/datasheet/stm32f405rg.pdf','https://www.boj.or.jp/statistics/'])assert.equal(guard({name:'web_fetch',arguments:{url}}),undefined);
console.log('Official URLs allowed')

const url='https://www.st.com/resource/en/datasheet/stm32f405rg.pdf';
assert.equal(guard({agent,name:'pwsh',arguments:{command:'echo test'}}),undefined);
console.log('PASS unrelated shell calls');