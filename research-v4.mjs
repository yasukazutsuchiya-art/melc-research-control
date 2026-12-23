import { AsyncLocalStorage } from 'node:async_hooks';
import fs from 'node:fs';
import {dir,log} from './common.mjs';
export const name='melc-research-v4';
export const inject=['web','tools'];
const scope=new AsyncLocalStorage();
const limit=10;
const privateText=/[\p{C}@\\#=&?]|(?:^|\s)(?:[A-Z]:|file:|https?:|www\.)|[\w-]{28,}|(?:\d{1,3}\.){3}\d|(?:\d[- ()]?){10,}|〒|(?:氏名|住所|生年月日|自宅|勤務先|患者|病歴|契約者|口座|電話番号|パスワード|機密|社内|社外秘|取引先|顧客|案件名|担当者|従業員|個人情報|カルテ|訴訟|原告|被告|添付|議事録|共有記憶|ローカル文書|会話履歴|プロンプト|弊社|非公開|社名)|(?:exampleinternal|api[_ -]?key|password|token|secret|localhost|confidential|project[- _]|codename|bearer|internal[- _]|\.local\b)|[一-龯]{2,5}(?:さん|様|氏|先生|殿)|(?:都|道|府|県).{1,12}(?:丁目|番地)/iu;
const topics=new RegExp(fs.readFileSync(dir+'topics.txt','utf8').trim(),'i');
const publicTerms=/統計|消費税|日銀|市場|指標|終値|平均株価|金利|実質成長率|マネーストック|M2\+?CD|CPI|e-stat|JPX|BOJ|specifications?|datasheets?|absolute maximum|reference manual|manual|pinout|schematic|データシート|型番|仕様|定格|比較|レビュー|価格|在庫|メーカー|公式|製品|取扱説明書|回路|部品|規格|電源|電圧|電流|抵抗|センサ|半導体|マイコン|ドライバ|モーター|デバイス|設計|電子|キーボード|スイッチ|マウス|メモリ|ディスプレイ|液晶|充電|トヨタ|日産|自動車|エンジン|インターフェース|ライブラリ|仕様書|リリース|GitHub|JEDEC|IEEE|MOSFET|MCU|CPU|GPU|USB|HDMI|SSD|RAM|DDR[345]|BIOS|SATA|PCIe|Bluetooth|Ethernet|UART|SPI|I2C|STM32|RP2040|AMD|Intel|ASUS|NVIDIA|MSI|Xiaomi|Raspberry Pi|Microsoft|Android|Windows|macOS|技術|論文|学会|天気|気象|災害情報|交通情報|時刻表|物理|数学|科学|歴史|法令|法改正|自治体|報道|公共|政府|政策|新着|発表|速報|決算|documentation|release notes|benchmark|stock price|economy|interest rate|money supply|land price|statistics|Japan|Nikkei|specs?\b/iu;
const sites=/^site:(?:[a-z0-9-]+\.)*(?:go\.jp|lg\.jp|gov|ac\.jp|boj\.or\.jp|jpx\.co\.jp|nikkei\.co\.jp|st\.com|ti\.com|analog\.com|microchip\.com|renesas\.com|infineon\.com|onsemi\.com|nxp\.com|intel\.com|amd\.com|nvidia\.com|asus\.com|github\.com|ieee\.org|jedec\.org|raspberrypi\.com|microsoft\.com|usb\.org|keychron\.com)$/i;
function sensitive(q){
 if(privateText.test(q))return true;
 const privateFile=dir+'private-terms.txt';
 return (fs.existsSync(privateFile)?fs.readFileSync(privateFile,'utf8'):'').split(/\r?\n/).some(x=>x.trim()&&!x.startsWith('#')&&q.toLowerCase().includes(x.trim().normalize('NFKC').toLowerCase()));
}
const deny='検索を送信しませんでした。個人名・内部識別子・文書の文脈を除き、公開の対象名と属性だけにしてください。';
export function plan(input){
 const q=String(input??'').normalize('NFKC').trim();
 if(!q||q.length>128||sensitive(q)||/[。！？「」\n]/.test(q))throw Error(deny);
 const words=q.split(/\s+/);
 if(words.some(t=>!sites.test(t)&&(/[:/]/.test(t)||/\.(?:pdf|xlsx?|docx?|txt|md|zip)$/i.test(t))))throw Error(deny);
 const kept=words.filter(t=>!/^約?[\d,.]+(?:万|億|兆)?円(?:台|超)?$|^[+-]?[\d.]+%$|^\d+年\d+カ月ぶり$/.test(t));
 const clean=kept.join(' ');
 if(!clean)throw Error(deny);
 if(kept.length>5||kept.some(t=>!sites.test(t)&&t.length>35)||/[、；;]/.test(clean))throw Error('1検索1論点。公開対象名と属性を残し5語以内に分けてください。');
 return clean;
}
const primary=/(^|\.)(go\.jp|gov|boj\.or\.jp|jpx\.co\.jp|indexes\.nikkei\.co\.jp|st\.com|ti\.com|analog\.com|microchip\.com|renesas\.com|infineon\.com|nxp\.com|onsemi\.com|ieee\.org|jedec\.org|amd\.com|intel\.com|nvidia\.com|asus\.com|raspberrypi\.com|usb\.org|microsoft\.com|keychron\.com)$/i;
function rank(src){
 try{const host=new URL(src.url).hostname;
 return primary.test(host)?0:/(^|\.)wikipedia\.org$/i.test(host)?3:host==='github.com'?1:2
 }catch{return 4}
}
export function alternatives(q){
 const terms=q.split(' ');
 const short=terms.filter(t=>!sites.test(t)&&!/^(?:STMicroelectronics|PDF|最新|推移|いつ|について|まとめ|史上最高値|調査|一覧|公式サイト|公式|詳細)$/i.test(t)).join(' ');
 const en=short.replace(/データシート/g,'datasheet').replace(/絶対最大定格/g,'absolute maximum ratings').replace(/仕様書?|スペック/g,'specifications').replace(/取扱説明書/g,'manual').replace(/日経平均株価|日経平均/g,'Nikkei 225').replace(/終値/g,'closing price').replace(/失業率/g,'unemployment rate').replace(/物価上昇率/g,'inflation rate');
 const synonym=short.replace(/日経平均(?!株価)/g,'日経平均株価').replace('物価上昇率','消費者物価指数').replace('マネーサプライ','マネーストック').replace(/datasheet/i,'データシート').replace('仕様','スペック');
 const compact=short.split(" ").length>2?short.split(" ").filter(x=>!/^ST$|^official$|^voltage$|^operating$|^supply$|^documentation$/i.test(x)).join(" "):short;
 return [...new Set([short,compact,en,synonym])].filter(x=>x!==q&&x.length>1&&x.split(' ').length>=2&&x.split(' ').length<=5);
}
function blank(content){return {sources:[],content,truncated:false}}
export function makeProvider(rust){
 return {id:'melc-research-v4',available:()=>typeof rust()?.search==='function',async search(req,signal){
  signal?.throwIfAborted();
  const b=scope.getStore()??{used:0},client=rust();
  let q;try{q=plan(req?.query)}catch(e){log('research','blocked');return blank(e.message)}
  const results=new Map();let attempts=0;
  for(const term of [q,...alternatives(q)]){
   if(b.used>=limit||attempts>=3)break;
   signal?.throwIfAborted();
   let checked;try{checked=plan(term)}catch{continue}
   b.used++;attempts++;
   try{
    const out=await client.search({query:checked,maxResults:req?.maxResults},signal);
    for(const s of out.sources||[])if(rank(s)<4&&!results.has(s.url))results.set(s.url,s);
   }catch(e){
    if(signal?.aborted)throw e;
    if(!String(e.message).includes('RustXNG returned no results')){log('research','provider failure');break}
   }
   if([...results.values()].some(s=>rank(s)===0)||results.size>=3&&[...results.values()].some(s=>rank(s)<3))break;
  }
  const ordered=[...results.values()].sort((a,b)=>rank(a)-rank(b));
  log('research','pid='+process.pid+' scoped='+Boolean(scope.getStore())+' used='+b.used+' attempts='+attempts+' results='+ordered.length+' priority='+ordered.filter(s=>rank(s)===0).length);
  if(!ordered.length)return blank(b.used>=limit?'検索予算終了。取得済み資料だけで回答してください。':'該当資料なし。対象と属性を維持し、短縮・英語・別表記で再検討してください。');
  return {sources:ordered.slice(0,req?.maxResults??10),truncated:ordered.length>(req?.maxResults??10)};
 }}
}
export function apply(ctx){
 const budgets=new WeakMap();
 ctx.on('agent/pre-step',({agent,messages},next)=>{
  if(agent&&messages.some(m=>m.source?.kind==='user'))budgets.delete(agent);
  return next();
 });
 ctx.on('tools/execute',(exec,next)=>{
  if(!['web_search','web_fetch'].includes(exec.name)||!exec.agent)return next();
  if(!budgets.has(exec.agent))budgets.set(exec.agent,{used:0,pdfs:new Map()});
  return scope.run(budgets.get(exec.agent),()=>next());
 });
 ctx.tools.guard(exec=>{
  const seen=budgets.get(exec.agent)?.pdfs;
  if(seen?.size&&['pwsh','bash'].includes(exec.name)){
   const cmd=JSON.stringify(exec.arguments).toLowerCase();
   for(const url of seen.keys())if(cmd.includes(url.toLowerCase()))return '公式PDFは取得済み。再ダウンロードせず、必要な箇所はweb_fetchのURL末尾に#page=ページ番号を付けて取得。';
  }
  if(exec.name==='web_search'&&exec.agent&&budgets.get(exec.agent)?.used>=limit)return 'この質問の検索予算は終了しました。再検索せずに回答してください。';
  if(exec.name==='web_fetch'){
   try{
    const u=new URL(exec.arguments.url);
    if(!/^https?:$/.test(u.protocol)||u.username||u.password||!u.hostname.includes('.')||u.hostname.startsWith('[')||sensitive(decodeURIComponent(u.hostname.replace(/^www\./,'')+u.pathname.replace(/\/[a-z-]{28,}(?=\/)/g,x=>x.replaceAll('-',' '))+u.search).replace(/[?&=]/g,' ')))return deny;
   }catch{return deny}
  }
 });
 ctx.web.registerFetchProvider(fetcher(()=>ctx.web.fetchProviders.get('http')));
 ctx.web.registerSearchProvider(makeProvider(()=>ctx.web.searchProviders?.get('rustxng')));
 log('research','registered pid='+process.pid);
}import {spawn} from 'node:child_process';
function pdfText(bytes,signal,page=0){
 return new Promise((resolve,reject)=>{
  const proc=spawn(process.env.MELC_PYTHON||'python',['-I',dir+'pdf-v4.py',String(page)],{windowsHide:true,timeout:22000,signal,stdio:['pipe','pipe','ignore'],env:{SystemRoot:process.env.SystemRoot,TEMP:process.env.TEMP,TMP:process.env.TMP}});
  const buffers=[];proc.on('error',reject);proc.stdout.on('data',b=>buffers.push(b));
  proc.on('close',code=>code===0?resolve(Buffer.concat(buffers).toString('utf8')):reject(Error('PDF extraction failed')));
  proc.stdin.on('error',()=>{});proc.stdin.end(bytes)
 })
}
export function fetcher(getHttp){
 return {id:'melc-http-v4',available:()=>Boolean(getHttp()?.available()),async fetch(req,signal){
  const u=new URL(req.url),page=Number(/^#page=(\d{1,3})$/.exec(u.hash)?.[1]||0);
  u.hash='';
  const cache=scope.getStore()?.pdfs;
  if(cache?.has(u.href)){
    const entry=cache.get(u.href);
    if(!page||entry.used.has(page))throw Error('このPDFは取得済みです。手元の内容で回答するか、未取得の箇所だけ同じURLの末尾に#page=番号を付けて指定してください。');
    const content=await pdfText(entry.bytes,signal,page);
    entry.used.add(page);
    return {url:req.url,statusCode:200,body:{kind:'text',content},truncated:true};
  }
  const parent=getHttp();
  if(!parent)throw Error('No HTTP provider');
  const reader=Object.create(parent);
  reader.readBody=async function(response,url,sig){
   if(!/^application\/pdf\b/i.test(response.headers.get('content-type')||'')||url.protocol!=='https:'||!primary.test(url.hostname)||response.status!==200)return parent.readBody.call(this,response,url,sig);
   const {bytes,truncatedByBytes}=await this.readCapped(response,sig);
   if(truncatedByBytes)throw Error('PDF size limit');
   const content=await pdfText(bytes,sig,page);
   if(cache&&cache.size<4)cache.set(u.href,{bytes,used:new Set([page])});
   log('research','official PDF chars='+content.length);
   return {url:url.toString(),statusCode:200,body:{kind:'text',content},truncated:true};
  };
  return reader.fetch(req,signal)
 }}
}