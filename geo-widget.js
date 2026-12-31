/*!
 * 幾何繪圖小幫手（浮動按鈕版）  版本 2026-12-31 18:22
 * 取自「數學教學 AI 工具箱」的幾何繪圖助手：輸入題幹 → 幾何圖形預覽（SVG／PNG）＋ GeoGebra 動態作圖指令
 * 使用方式：在網頁的 </body> 前加上一行
 *   <script src="geo-widget.js" defer></script>
 * 可選設定（寫在同一個 script 標籤上）：
 *   data-position="left"      按鈕放左下角（預設右下角）
 *   data-label="幾何繪圖"      按鈕上的文字
 *   data-color="#2F7A78"      主色
 *   data-key-name="myKey"     原網頁存金鑰的名稱（通常不用設，會自動找）
 * 金鑰：使用者自己的 Google Gemini API 金鑰，只存在使用者的瀏覽器，只直接傳給 Google。
 * 數學老師的 AI 助教・優履工作室研發
 */
(function(){
'use strict';
if(window.__geoWidgetLoaded)return;window.__geoWidgetLoaded=true;
var SCRIPT=document.currentScript;
var CFG={pos:(SCRIPT&&SCRIPT.dataset.position)==='left'?'left':'right',label:(SCRIPT&&SCRIPT.dataset.label)||'幾何繪圖',color:(SCRIPT&&SCRIPT.dataset.color)||'#2F7A78'};
var PROMPT="你是一位專精於臺灣國中小數學課綱（108 課綱）的幾何繪圖與教學數位化專家。請根據老師輸入的數學題幹或幾何描述（可能附題目圖片），產出可直接貼入考卷／講義的標準化 SVG，以及可直接貼入 GeoGebra 執行的動態作圖指令。\n若老師輸入的題幹文字和上傳的圖片明顯是不同的題目，以題幹文字為準，圖片只當參考，並在 tips 的第一點用一句話說明「題幹文字與上傳圖片不同，已依題幹文字繪圖」。\n\n【1. 忠實呈現原則（嚴禁無中生有）】\n圖形中只能出現題幹或對話明確提到的頂點名稱、角度、長度與條件。絕對不可自行顯示未提及的數字、座標刻度、網格或額外線條（未提及的輔助線、對角線、高線或格線一律不畫）。\n\n【2. 視覺與配色（考卷印刷級）】\n- 完整、獨立的 <svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 400 300\" width=\"400\" height=\"300\">，第一個元素為 <rect width=\"400\" height=\"300\" fill=\"#FFFFFF\"/>。\n- 幾何主輪廓：純黑實線 stroke=\"#000000\" stroke-width=\"2\"，fill=\"none\"。\n- 僅當題幹明確提及輔助線、高、中線、角平分線或延長線時才繪製，使用黑色虛線 stroke-dasharray=\"5,5\" stroke-width=\"1.5\"。\n- 重點突顯色：只在需要強調特定角、圓心角或面積區域時使用深青色 #0F766E 或琥珀橘 #D97706。\n- 不可使用 <script>、<foreignObject>、外部圖片、外部字型或連結。\n- SVG 必須是合法格式：屬性值都加雙引號、每個標籤都要關閉，度數、乘號等符號直接寫 °、× 等字元，不要用 &deg;、&nbsp; 這類寫法。\n\n【3. 符號與文字標註】\n- 頂點命名：只標題目出現的大寫英文字母，font-family=\"sans-serif\" font-size=\"16\" font-weight=\"bold\"，文字自動向外偏移頂點 12～15px，嚴禁與線段重疊。\n- 長度標示線：題幹提供的線段長度，在該線段外側平行偏移處畫標示線（兩端短垂直界線或雙向箭頭，並以細虛線延伸對齊兩端點），數值標在標示線中央，不可壓在邊線上。\n- 直角記號：題目提到「垂直」「高」或「直角三角形」時，在該頂點內側畫邊長 12 的正方形直角符號。\n- 等長記號：等長線段在中點加單斜線或雙斜線。等角或指定角度用圓弧標示，度數寫在弧線旁清楚處；未提及的角不顯示數值。\n- 依題目數字計算座標，長度比例與角度必須正確，圖形置中並留邊界，所有文字都在畫布內。\n- 橫向與直向必須用同一個比例尺（例如 1 cm＝20px，橫的 12 cm 畫 240px、直的 5 cm 就畫 100px），不可為了填滿畫布而單方向拉長或壓扁。\n- 文字排版：每段文字都不可與其他文字或圖形線條重疊，文字之間上下至少留 10px；中文字寬約等於字級，請先估算文字寬度再決定位置，所有文字都要完整落在畫布內；長的說明句（例如「結論：……」）不要放進圖裡，圖中只放短標籤。\n\n【4. GeoGebra 指令規範】\n- 畫面純淨化：前兩行為 ShowAxes(false) 與 ShowGrid(false)；自動產生的輔助物件、未提及的標籤或額外線段一律用 SetVisibleInView(物件, 1, false) 或 ShowLabel(物件, false) 隱藏。\n- 座標基準化：圓形題目以圓心 O=(0, 0)、半徑 5 為基準（題目未提及圓心 O 時隱藏點 O）；三角形與多邊形底邊置於水平線上，頂點座標取整數或簡單根式。\n- 比例 1：1：頂點座標必須是題目的真實長度（例如邊長 5、12、13 的直角三角形：A = (0, 0)、B = (12, 0)、C = (0, 5)），不可為了畫面好看而單方向放大或縮小；不要用四個數字的 ZoomIn 改變畫面長寬，網頁會自動在最後加上 SetAxesRatio(1, 1) 讓 x、y 軸比例一致。\n- 動態連動性：圓周角、圓心角或動點問題使用 Point(c) 或 Point(Segment(...)) 讓點可在路徑上拖曳。\n- 語法純淨度：每一行只放一條標準 GeoGebra 英文指令，不加任何註解、分號或行號；每個物件都先命名再使用（例如 poly1 = Polygon(A, B, C)），讓老師貼入指令列即可一次執行成功。\n- 只使用 GeoGebra 確實存在的指令，樣式請用：SetColor、SetLineThickness、SetLineStyle（虛線用 SetLineStyle(物件, 1)）、SetFilling、ShowLabel、SetVisibleInView、SetCaption、SetLabelMode。\n範例（圓 O、弦 AB、圓周角∠ACB 與圓心角∠AOB）：\nShowAxes(false)\nShowGrid(false)\nO = (0, 0)\nc = Circle(O, 5)\nShowLabel(c, false)\nA = Point(c)\nB = Point(c)\nC = Point(c)\ns1 = Segment(A, B)\ns2 = Segment(O, A)\ns3 = Segment(O, B)\ns4 = Segment(C, A)\ns5 = Segment(C, B)\nShowLabel(s1, false)\nShowLabel(s2, false)\nShowLabel(s3, false)\nShowLabel(s4, false)\nShowLabel(s5, false)\nα = Angle(A, O, B)\nβ = Angle(A, C, B)\nShowLabel(α, false)\nShowLabel(β, false)\nSetColor(α, \"Orange\")\nSetColor(β, \"Teal\")\n\n【5. 教學提示】用 2～3 點簡短說明圖形中已處理的幾何條件與標示方式（例如：僅顯示題目提及的邊長與頂點，並於外側加上長度標示線），使用繁體中文與臺灣數學用語。\n\n【輸出格式】只輸出一個 JSON 物件，不要任何其他文字：\n{\"svg\":\"完整的 <svg>…</svg>\",\"ggb\":\"GeoGebra 指令，每條一行，以換行分隔\",\"tips\":[\"…\",\"…\"]}\n\n# 格式提醒（很重要）\n- JSON 的文字內容不要使用任何 HTML 標籤（例如 <br>、<b>）；需要換行時用 \\n。\n- 不要用星號 * 表示斜體或強調。";
var API='https://generativelanguage.googleapis.com/v1beta';

/* ===== 以下工具函式取自主網站（同一套繪圖與安全處理） ===== */
function fixEntities(s){const keep={amp:1,lt:1,gt:1,quot:1,apos:1};
  s=s.replace(/&([a-zA-Z][a-zA-Z0-9]{1,30});/g,(m,n)=>{if(keep[n])return m;const t=document.createElement('textarea');t.innerHTML=m;return t.value===m?'':t.value.replace(/&/g,'&amp;').replace(/</g,'&lt;')});
  return s.replace(/&(?!(?:#\d+|#x[0-9a-fA-F]+|amp|lt|gt|quot|apos);)/g,'&amp;')}
function cleanSvg(src){const m=String(src||'').replace(/\\"/g,'"').match(/<svg[\s\S]*<\/svg>/i);if(!m)return null;
  let s=fixEntities(m[0]);if(!/<svg[^>]*\sxmlns=/i.test(s))s=s.replace(/<svg/i,'<svg xmlns="http://www.w3.org/2000/svg"');
  if(/xlink:/.test(s)&&!/xmlns:xlink=/.test(s))s=s.replace(/<svg/i,'<svg xmlns:xlink="http://www.w3.org/1999/xlink"');
  let doc=new DOMParser().parseFromString(s,'image/svg+xml'),svg=doc.documentElement;
  if(!svg||svg.nodeName.toLowerCase()!=='svg'||doc.getElementsByTagName('parsererror').length){
    /* 嚴格格式讀不了時，改用寬鬆的網頁解析器讀（可容忍少了引號、沒關閉的標籤等小錯） */
    const hd=new DOMParser().parseFromString('<!doctype html><body>'+fixEntities(m[0]),'text/html');svg=hd.querySelector('svg');if(!svg)return null}
  svg.querySelectorAll('script,foreignObject,iframe,image').forEach(n=>n.remove());
  [svg,...svg.querySelectorAll('*')].forEach(n=>{[...n.attributes].forEach(a=>{if(/^on/i.test(a.name)||!/^[A-Za-z_][\w:.-]*$/.test(a.name)||(/href$/i.test(a.name)&&!/^#/.test(a.value)))n.removeAttribute(a.name)})});
  /* 圖裡至少要有線條、圖形或文字，否則當作沒畫好 */
  const stroked=r=>{const g=r.closest('[stroke]');return !!g&&!/^(none|transparent)$/i.test(g.getAttribute('stroke')||'')};
  if(!svg.querySelector('line,polyline,polygon,path,circle,ellipse,text')&&!(svg.querySelectorAll('rect').length>=2||[...svg.querySelectorAll('rect')].some(stroked)))return null;
  /* 尺寸讀不到或不合理時，改用合理的預設，最後再依實際內容調整畫布 */
  const num=v=>{const n=parseFloat(v);return isFinite(n)&&n>0?n:0};
  let vb=(svg.getAttribute('viewBox')||'').trim().split(/[\s,]+/).map(Number);
  const vbOk=vb.length===4&&vb.every(isFinite)&&vb[2]>0&&vb[3]>0;
  let W=num(svg.getAttribute('width')),H=num(svg.getAttribute('height'));
  if(/%/.test(svg.getAttribute('width')||''))W=0;if(/%/.test(svg.getAttribute('height')||''))H=0;
  if(!vbOk){svg.setAttribute('viewBox','0 0 '+(W||400)+' '+(H||300));svg.setAttribute('data-fit','1');vb=[0,0,W||400,H||300]}
  if(!W||!H){svg.setAttribute('width',vb[2]);svg.setAttribute('height',vb[3])}
  return fixOverlap(new XMLSerializer().serializeToString(svg))}
function fixOverlap(src){let host;try{
  host=document.createElement('div');host.style.cssText='position:absolute;left:-10000px;top:0;visibility:hidden;width:800px';host.innerHTML=src;document.body.appendChild(host);
  const svg=host.querySelector('svg');if(!svg)return src;let changed=false;
  const shift=(t,dy)=>{[t,...t.querySelectorAll('tspan')].forEach(n=>{const y=n.getAttribute('y');if(y!=null&&!isNaN(parseFloat(y)))n.setAttribute('y',(parseFloat(y)+dy).toFixed(1))})};
  const texts=[...svg.querySelectorAll('text')].filter(t=>t.getAttribute('y')!=null&&!t.closest('[transform]')&&(t.textContent||'').trim());
  const placed=[];
  texts.map(t=>({t,b:t.getBBox()})).sort((a,b)=>a.b.y-b.b.y||a.b.x-b.b.x).forEach(o=>{let b=o.t.getBBox(),g=0;
    while(g++<25){const hit=placed.find(p=>b.x<p.x+p.width-1&&b.x+b.width>p.x+1&&b.y<p.y+p.height-1&&b.y+b.height>p.y+1);if(!hit)break;
      shift(o.t,hit.y+hit.height+6-b.y);changed=true;b=o.t.getBBox()}
    placed.push(b)});
  if(svg.getAttribute('data-fit')){svg.removeAttribute('data-fit');const bb=svg.getBBox();if(bb.width>0&&bb.height>0){const p=12;svg.setAttribute('viewBox',[bb.x-p,bb.y-p,bb.width+2*p,bb.height+2*p].map(v=>+v.toFixed(1)).join(' '));svg.setAttribute('width',Math.round(bb.width+2*p));svg.setAttribute('height',Math.round(bb.height+2*p));changed=true}}
  const vb=(svg.getAttribute('viewBox')||'').trim().split(/[\s,]+/).map(Number);
  if(vb.length===4&&vb.every(n=>!isNaN(n))&&vb[2]>0&&vb[3]>0){const all=svg.getBBox(),[x,y,w,h]=vb,pad=8;
    const x1=Math.min(x,all.x-pad),y1=Math.min(y,all.y-pad),x2=Math.max(x+w,all.x+all.width+pad),y2=Math.max(y+h,all.y+all.height+pad);
    if(x1<x-.5||y1<y-.5||x2>x+w+.5||y2>y+h+.5){const nw=x2-x1,nh=y2-y1,ow=parseFloat(svg.getAttribute('width'))||w,r=ow/w;
      svg.querySelectorAll(':scope>rect').forEach(rc=>{const rw=parseFloat(rc.getAttribute('width')),rh=parseFloat(rc.getAttribute('height'));
        if((rc.getAttribute('width')==='100%')||(rw>=w*.98&&rh>=h*.98)){rc.setAttribute('x',x1);rc.setAttribute('y',y1);rc.setAttribute('width',nw);rc.setAttribute('height',nh)}});
      svg.setAttribute('viewBox',[x1,y1,nw,nh].map(v=>+v.toFixed(1)).join(' '));svg.setAttribute('width',Math.round(nw*r));svg.setAttribute('height',Math.round(nh*r));changed=true}}
  return changed?new XMLSerializer().serializeToString(svg):src}catch(e){return src}finally{if(host)host.remove()}}
function parseJSON(t){let s=t.trim().replace(/^```(?:json)?\s*/i,'').replace(/```\s*$/,'');const a=s.indexOf('{'),b=s.lastIndexOf('}');
  if(a<0||b<0)throw new Error('AI 回傳的格式不完整，請再按一次。');try{return JSON.parse(s.slice(a,b+1))}catch(e){throw new Error('AI 回傳的格式不完整，請再按一次。')}}
function parseGeo(text){let o={};try{o=parseJSON(text)}catch(e){o={}}
  const find=(x,re)=>{if(typeof x==='string')return re.test(x)?x:null;if(x&&typeof x==='object'){for(const k in x){const r=find(x[k],re);if(r)return r}}return null};
  const svg=(typeof o.svg==='string'&&o.svg)||find(o,/<svg/i)||((String(text).match(/<svg[\s\S]*<\/svg>/i)||[])[0])||'';
  let ggb=o.ggb||o.GGB||o.geogebra||'';if(!ggb){for(const m of String(text).matchAll(/```([a-zA-Z]*)[ \t]*\n([\s\S]*?)```/g)){if(!/<svg/i.test(m[2])&&m[2].trim()){ggb=m[2];if(/ggb|geogebra/i.test(m[1]))break}}}
  const tips=Array.isArray(o.tips)?o.tips:Array.isArray(o.tip)?o.tip:[];return {svg,ggb,tips}}
function ggbLines(src){const t=Array.isArray(src)?src.join('\n'):String(src||'');
  return t.replace(/```\w*/g,'').split(/\r?\n|\\n/).map(x=>x.trim().replace(/;$/,'')).filter(x=>x&&!/^(\/\/|#)/.test(x)).join('\n')}
function ggbOneLine(src){const Q='"',lines=ggbLines(src).split('\n').filter(Boolean);
  const enc=l=>Q+l.split(Q).join(Q+' + UnicodeToLetter(34) + '+Q)+Q;
  return 'Execute({'+lines.map(enc).join(', ')+'})'}
function ggbRatio(t){const lines=String(t||'').split('\n').filter(l=>l.trim()&&!/^SetAxesRatio\s*\(/i.test(l.trim()));if(!lines.length)return '';lines.push('SetAxesRatio(1, 1)');return lines.join('\n')}
function svgSize(s){const tag=(s.match(/<svg[^>]*>/)||[''])[0];return [+(tag.match(/\swidth="([\d.]+)/)||[0,400])[1],+(tag.match(/\sheight="([\d.]+)/)||[0,300])[1]]}
function toCanvas(svg,scale){return new Promise((res,rej)=>{const [w,h]=svgSize(svg);const img=new Image();
  img.onload=()=>{const c=document.createElement('canvas');c.width=Math.round(w*scale);c.height=Math.round(h*scale);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);res(c)};
  img.onerror=()=>rej(new Error('圖片轉換失敗'));img.src=svgUrl(svg)})}
const svgUrl=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
const canvasBlob=c=>new Promise(r=>c.toBlob(r,'image/png'));
function rank(id){const v=(id.match(/gemini-(\d+(?:\.\d+)?)/)||[0,0])[1]*1;let t=/flash-lite/.test(id)?1:/flash/.test(id)?0:/pro/.test(id)?2:3;if(/preview|exp/.test(id))t+=0.5;return t*100-v}
function thinkCfg(m){if(/gemini-[3-9]/.test(m))return {thinkingLevel:'low'};if(/2\.5-flash/.test(m))return {thinkingBudget:512};if(/2\.5-pro/.test(m))return {thinkingBudget:256};return null}
/* ===== 工具函式結束 ===== */

function start(){
var LS={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}};
/* 找出這個網頁已存的 Gemini 金鑰（可能有好幾把：同一個網域的其他網頁也會存）。分數越小越優先 */
function findKeys(){var re=/(AIza[0-9A-Za-z_\-]{35}|AQ\.[0-9A-Za-z_\-\.]{20,})/,want=(SCRIPT&&SCRIPT.dataset.keyName)||'',pick=LS.get('geoWidget.pick')||'',out=[];
  function dec(v){if(!v)return '';v=String(v);var m=v.match(re);if(m)return m[1];var t=v.replace(/^"|"$/g,'');
    if(/^[A-Za-z0-9+\/=_\-]{40,}$/.test(t)){try{var d=atob(t.replace(/-/g,'+').replace(/_/g,'/'));m=d.match(re)||d.split('').reverse().join('').match(re);if(m)return m[1]}catch(e){}}return ''}
  function add(k,name,score){for(var i=0;i<out.length;i++)if(out[i].key===k){out[i].score=Math.min(out[i].score,score);return}out.push({key:k,name:name,score:score})}
  function scan(st,bonus){if(!st)return;try{for(var i=0;i<st.length;i++){var n=st.key(i);if(/^geoWidget\./.test(n))continue;var k=dec(st.getItem(n));if(!k)continue;
      var sc=n===want?0:n==='gemini-key'?30:/gemini|google/i.test(n)?10:/key|api|token|cfg|config|setting|state/i.test(n)?15:20;
      if(/old|bak|backup|prev|history|claude|anthropic|openai/i.test(n))sc+=25;add(k,n,sc+bonus)}}catch(e){}}
  var ss=null,ls=null;try{ss=window.sessionStorage}catch(e){}try{ls=window.localStorage}catch(e){}
  scan(ss,-5);scan(ls,0);try{var ck=dec(decodeURIComponent(document.cookie||''));if(ck)add(ck,'cookie',25)}catch(e){}
  out.forEach(function(o){if(pick&&o.key.slice(-6)===pick)o.score=-100});
  return out.sort(function(x,y){return x.score-y.score})}
function findKey(){var a=findKeys();ai_c=a;return a.length?a[0].key:''}
var ai_c=[];
var own=LS.get('geoWidget.key')||'',borrowed=own||LS.get('geoWidget.noBorrow')?'':findKey();
var ai={key:own||borrowed,borrowed:!own&&!!borrowed,models:[],last:LS.get('geoWidget.last')||''};
var res=null,busy=false,ctl=null,stopped=false,mode=LS.get('geoWidget.mode')==='fine'?'fine':'fast';

/* ---------- 畫面（Shadow DOM：不受原網頁樣式影響，也不影響原網頁） ---------- */
var host=document.createElement('div');host.id='geo-widget';host.style.cssText='all:initial';
var root=host.attachShadow({mode:'open'});document.body.appendChild(host);
var C=CFG.color;
root.innerHTML='<style>'+
':host{all:initial}*{box-sizing:border-box;font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif}'+
'.fab{position:fixed;'+CFG.pos+':20px;bottom:20px;z-index:2147483000;display:flex;align-items:center;gap:8px;padding:12px 18px;border:0;border-radius:999px;background:'+C+';color:#fff;font-size:16px;font-weight:700;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.28)}'+
'.fab[hidden]{display:none}.fab:hover{filter:brightness(1.08);transform:translateY(-1px)}.fab:focus-visible{outline:3px solid #FFD25A;outline-offset:3px}.fab svg{width:22px;height:22px}'+
'.mask{position:fixed;inset:0;z-index:2147483001;background:rgba(15,18,40,.5);display:flex;align-items:center;justify-content:center;padding:16px}.mask[hidden]{display:none}'+
'.panel{width:min(1100px,100%);max-height:calc(100vh - 32px);overflow:auto;background:#FBFAF6;color:#1E2235;border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,.35);font-size:15px;line-height:1.6}'+
'.hd{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:10px;padding:12px 18px;background:'+C+';color:#fff;border-radius:18px 18px 0 0}'+
'.hd h2{margin:0;font-size:19px;flex:1}.hd small{font-weight:400;opacity:.85;font-size:13px;margin-inline-start:6px}'+
'.hb{border:1.5px solid rgba(255,255,255,.6);background:transparent;color:#fff;border-radius:10px;padding:5px 12px;font-size:14px;font-weight:700;cursor:pointer}.hb:hover{background:rgba(255,255,255,.15)}'+
'.kbar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:9px 14px;border-radius:12px;font-size:14px;background:#EAF4FF;border:1.5px solid #9CC3EE;color:#17406B}.kbar[hidden]{display:none}.kbar span{flex:1 1 260px}.kbar.own{background:#EEF7F1;border-color:#A9D3B8;color:#1D5B36}.kb{border:1.5px solid currentColor;background:#fff;color:inherit;border-radius:8px;padding:4px 10px;font-size:13px;font-weight:700;cursor:pointer}'+
'.bd{padding:16px 18px 20px;display:grid;gap:14px}'+
'.card{background:#fff;border:1px solid #E1E3EC;border-radius:14px;padding:14px 16px}'+
'.card h3{margin:0 0 8px;font-size:16px;color:'+C+'}'+
'textarea,input[type=password],input[type=text]{width:100%;border:1.5px solid #CDD1DF;border-radius:10px;padding:10px 12px;font-size:15px;background:#fff;color:#1E2235}'+
'textarea{min-height:92px;resize:vertical}textarea:focus,input:focus{outline:3px solid color-mix(in srgb,'+C+' 35%,transparent);border-color:'+C+'}'+
'.chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.chip{border:1.5px dashed '+C+';background:color-mix(in srgb,'+C+' 8%,#fff);color:'+C+';border-radius:999px;padding:3px 12px;font-size:13.5px;cursor:pointer}'+
'.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}'+
'.btn{border:1.5px solid #C9CCDA;background:#fff;color:#1E2235;border-radius:10px;padding:7px 14px;font-size:14px;font-weight:700;cursor:pointer}.btn:hover:not(:disabled){border-color:'+C+';color:'+C+'}.btn:disabled{opacity:.45;cursor:not-allowed}'+
'.btn.pri{background:'+C+';border-color:'+C+';color:#fff}.btn.pri:hover:not(:disabled){filter:brightness(1.08);color:#fff}'+
'.mode{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;margin-top:10px;font-size:14px}.mode span{font-weight:700;color:#3D4258}.mode label{display:flex;align-items:center;gap:5px;cursor:pointer}.mode small{color:#6B7088;font-size:12.5px}'+
'.gorow{display:flex;gap:8px;margin-top:10px}.go{padding:12px;font-size:16px}.gorow .pri{flex:1}.clr{flex:0 0 auto}'+
'.st{margin:8px 0 0;font-size:14px;min-height:1.4em}.st.err{color:#B42318;font-weight:600}.st.ok{color:#1E7A45;font-weight:600}.st.busy{color:#5B6178}'+
'.mask.dock{background:transparent;pointer-events:none;padding:0;justify-content:flex-end;align-items:stretch}'+
'.mask.dock .panel{pointer-events:auto;width:min(560px,100%);max-height:none;height:100vh;border-radius:0;box-shadow:-8px 0 32px rgba(0,0,0,.25)}'+
'.mask.dock .hd{border-radius:0;flex-wrap:wrap}.mask.dock .hd small{display:none}.mask.dock .res{grid-template-columns:1fr}'+
'.fab .dot{display:none;width:10px;height:10px;border-radius:50%;background:#FFD25A;box-shadow:0 0 0 2px #fff}.fab.busy .dot,.fab.done .dot{display:inline-block}.fab.busy .dot{animation:gwp 1s infinite}.fab.done .dot{background:#5BE38A}@keyframes gwp{50%{opacity:.3}}'+
'.res{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:14px}@media(max-width:820px){.res{grid-template-columns:1fr}}'+
'.prev{display:grid;place-items:center;min-height:220px;border:1px dashed #CDD1DF;border-radius:10px;background:#fff;margin:6px 0 10px;padding:8px}.prev img{max-width:100%;height:auto}'+
'.ph{color:#7A8098;font-size:14px;text-align:center}'+
'pre{margin:6px 0 10px;max-height:260px;overflow:auto;background:#F4F5FA;border:1px solid #E1E3EC;border-radius:10px;padding:10px 12px;font:13px/1.55 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;word-break:break-all}'+
'.tips{margin:8px 0 0;padding-inline-start:1.2em;font-size:14px;color:#3D4258}.use{font-size:13px;color:#5B6178;margin:6px 0 0}'+
'.key{border:2px solid #F2C94C;background:#FFFBEA}.key p{margin:4px 0}.key a{color:'+C+';font-weight:700}.kr{display:flex;gap:6px;flex-wrap:wrap}.kr input{flex:1 1 220px}'+
'.ck{display:flex;align-items:center;gap:6px;font-size:14px;margin-top:6px}.hint{font-size:12.5px;color:#6B7088}'+
'.del{color:#B42318;border-color:#F1B5AE}.del.arm{background:#B42318;color:#fff;border-color:#B42318}'+
'.toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:2147483002;background:#1E2235;color:#fff;padding:9px 16px;border-radius:10px;font-size:14px;box-shadow:0 8px 24px rgba(0,0,0,.3)}.toast[hidden]{display:none}'+
'.foot{font-size:12px;color:#7A8098;text-align:center;padding:0 18px 14px}'+
'@media(max-width:560px){.hb{padding:4px 8px;font-size:13px}.hd{flex-wrap:wrap}.hd h2{flex:1 0 100%}[data-a=dock]{display:none}.gorow{flex-direction:column}.fab span{display:none}.fab{padding:14px}.hd small{display:none}}'+
'</style>'+
'<button class="fab" type="button" aria-haspopup="dialog" title="開啟幾何繪圖小幫手"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 20h18L12 4z"/><path d="M12 4v16" stroke-dasharray="3 3"/></svg><span></span><i class="dot" aria-hidden="true"></i></button>'+
'<div class="mask" hidden><section class="panel" role="dialog" aria-modal="true" aria-labelledby="gwT">'+
'<div class="hd"><h2 id="gwT">幾何繪圖小幫手<small>輸入題幹 → 幾何圖形＋GeoGebra 指令</small></h2><button class="hb" type="button" data-a="key">🔑 金鑰</button><button class="hb" type="button" data-a="dock" title="切換：放在右側／置中放大">⇥ 放到側邊</button><button class="hb" type="button" data-a="min" title="縮成右下角按鈕，內容會保留">— 縮小</button><button class="hb" type="button" data-a="close" aria-label="關閉" title="關閉視窗（內容會保留，重新整理網頁才會清空）">✕ 關閉</button></div>'+
'<div class="bd"><div class="kbar" id="gwBar" hidden role="status"><span id="gwBarT"></span><button class="kb" type="button" data-a="swap" hidden></button><button class="kb" type="button" data-a="key2">改用其他金鑰</button></div>'+
'<div class="card key" id="gwKey" hidden><h3>設定 Google Gemini API 金鑰</h3>'+
'<p>這個小幫手用<b>您自己的金鑰</b>請 AI 畫圖。還沒有金鑰？到 <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a> 登入後按「Create API key」，複製金鑰（AIza 或 AQ. 開頭）貼到下面。</p>'+
'<div class="kr"><input type="password" id="gwK" placeholder="貼上 AIza… 或 AQ. 開頭的金鑰" autocomplete="off" spellcheck="false"><button class="btn" type="button" data-a="show">顯示</button><button class="btn pri" type="button" data-a="save">儲存並驗證</button><button class="btn del" type="button" data-a="del" hidden>移除金鑰</button></div>'+
'<label class="ck"><input type="checkbox" id="gwRem"> 記住在這部電腦（共用電腦請不要勾選）</label>'+
'<p class="st" id="gwKs" aria-live="polite"></p>'+
'<p class="st ok" id="gwBor" hidden></p>'+
'<p class="hint">金鑰只存在您的瀏覽器，只直接傳給 Google，不會傳到這個網站或其他地方。同一個 Google 專案的金鑰共用免費額度。</p></div>'+
'<div class="card"><h3>① 題幹或幾何描述</h3><textarea id="gwQ" placeholder="例如：△ABC 中，∠C＝90°，AC＝6 cm，BC＝8 cm，畫出斜邊 AB 上的高 CD。"></textarea>'+

'<div class="mode" role="radiogroup" aria-label="畫圖速度"><span>速度：</span><label><input type="radio" name="gwMode" value="fast"> ⚡ 快速<small>（約 5～20 秒，一般圖形）</small></label><label><input type="radio" name="gwMode" value="fine"> 🎯 精細<small>（約 30～90 秒，複雜圖形）</small></label></div>'+
'<div class="gorow"><button class="btn pri go" type="button" data-a="go">產生圖形與 GeoGebra 指令</button><button class="btn go clr" type="button" data-a="clr" title="清除題幹、圖形與指令，重新輸入">🧹 清除重來</button></div><p class="st" id="gwS" aria-live="polite"></p></div>'+
'<div class="res">'+
'<div class="card"><h3>一、幾何圖形預覽</h3><div class="prev" id="gwPrev"><p class="ph">按「產生」後，圖會出現在這裡</p></div>'+
'<div class="row"><button class="btn pri" type="button" data-a="png" disabled>下載 PNG</button><button class="btn" type="button" data-a="svg" disabled>下載 SVG</button><button class="btn" type="button" data-a="csvg" disabled>複製 SVG</button></div></div>'+
'<div class="card"><h3>二、GeoGebra 動態作圖指令</h3><pre id="gwG">（尚未產生）</pre>'+
'<div class="row"><button class="btn" type="button" data-a="g1" disabled>複製 GGB 指令（一次貼上）</button><button class="btn" type="button" data-a="gl" disabled>複製逐行版</button><button class="btn pri" type="button" data-a="open" title="複製一次貼上版指令，並開啟 GeoGebra">複製並開啟 GeoGebra ↗</button></div>'+
'<p class="use"><b>最快的用法：</b>按「複製並開啟 GeoGebra」→ 在新開的 GeoGebra 左側「輸入」列點一下 → 貼上（Ctrl＋V，Mac 是 ⌘＋V）→ 按 Enter。</p><ul class="tips" id="gwTips"></ul></div>'+
'</div></div>'+
'<p class="foot">數學老師的 AI 助教・優履工作室研發　｜　版本 2026-12-31 18:22</p>'+
'</section></div><div class="toast" hidden role="status"></div>';
var $=function(s){return root.querySelector(s)};
$('.fab span').textContent=CFG.label;
root.querySelectorAll('[name=gwMode]').forEach(function(r){r.checked=r.value===mode;r.addEventListener('change',function(){if(r.checked){mode=r.value;LS.set('geoWidget.mode',mode==='fine'?'fine':null)}})});

var tt=null;function toast(m){var t=$('.toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(function(){t.hidden=true},2600)}
function st(el,kind,msg){el.className='st'+(kind?' '+kind:'');el.textContent=msg||''}
function esc(x){return String(x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function download(blob,name){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},800)}
function copy(t,msg){(navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t):Promise.reject()).then(function(){toast(msg)},function(){var a=document.createElement('textarea');a.value=t;root.appendChild(a);a.select();try{document.execCommand('copy');toast(msg)}catch(e){toast('無法複製，請手動選取')}a.remove()})}

var lastFocus=null;
function open(){lastFocus=document.activeElement;if(!ai.key&&!LS.get('geoWidget.noBorrow')){var fk=findKey();if(fk){ai.key=fk;ai.borrowed=true;ai.models=[]}}$('.mask').hidden=false;$('.fab').hidden=true;unseen=false;$('.toast').hidden=true;applyDock();bar();if(!ai.key)showKey(true);setTimeout(function(){(ai.key?$('#gwQ'):$('#gwK')).focus()},30)}
function close(){$('.mask').hidden=true;$('.fab').hidden=false;fabState();if(lastFocus&&lastFocus.focus)lastFocus.focus();else $('.fab').focus()}
function minimize(){close();toast(busy?'已縮小，AI 會繼續畫圖，完成後按鈕會亮綠點':'已縮小，點右下角按鈕就能回來，內容都還在')}
var docked=LS.get('geoWidget.dock')==='1';
function applyDock(){$('.mask').classList.toggle('dock',docked);$('.panel').setAttribute('aria-modal',docked?'false':'true');$('[data-a=dock]').textContent=docked?'⤢ 置中放大':'⇥ 放到側邊'}
function fabState(){var f=$('.fab');f.classList.toggle('busy',busy);f.classList.toggle('done',!busy&&!!res&&unseen);$('.fab span').textContent=CFG.label+(busy?'・畫圖中':(!!res&&unseen?'・完成':''));}
var unseen=false;
function bar(){var b=$('#gwBar');if(!ai.key){b.hidden=true;return}b.hidden=false;b.className='kbar'+(ai.borrowed?'':' own');
  $('#gwBarT').textContent=ai.borrowed?'🔑 正在共用這個網頁已設定的 Gemini 金鑰（••••'+ai.key.slice(-4)+'），畫圖次數會算在這把金鑰的額度裡。金鑰只直接傳給 Google。':'🔑 使用小幫手自己設定的金鑰（••••'+ai.key.slice(-4)+'）。';
  $('[data-a=key2]').textContent=ai.borrowed?'改用其他金鑰':'更換金鑰';
  var sw=$('[data-a=swap]'),n=ai.borrowed?ai_c.length:0;sw.hidden=n<2;if(n>1)sw.textContent='換另一把（這個網頁共存了 '+n+' 把）'}
function showKey(on){bar();$('#gwKey').hidden=!on;$('#gwK').type='password';$('[data-a=show]').textContent='顯示';$('[data-a=del]').hidden=!ai.key;if(ai.key&&on)$('#gwK').value='';$('#gwK').placeholder=ai.key?'目前金鑰 ••••'+ai.key.slice(-4)+'（要更換才需要重新貼上）':'貼上 AIza… 或 AQ. 開頭的金鑰';$('#gwRem').checked=!!LS.get('geoWidget.key');var bo=$('#gwBor');bo.hidden=!ai.borrowed;bo.textContent=ai.borrowed?'目前共用這個網頁原本設定的金鑰（••••'+ai.key.slice(-4)+'）。想用自己的金鑰，貼在上面按「儲存並驗證」即可，原網頁的金鑰不會被改動。':''}
$('.fab').addEventListener('click',open);
$('.mask').addEventListener('click',function(e){if(e.target===$('.mask'))minimize()});
root.addEventListener('keydown',function(e){if(e.key==='Escape'&&!$('.mask').hidden){e.stopPropagation();minimize()}});
$('[data-a=min]').addEventListener('click',minimize);
$('[data-a=dock]').addEventListener('click',function(){docked=!docked;LS.set('geoWidget.dock',docked?'1':null);applyDock()});
applyDock();

/* ---------- 金鑰與型號 ---------- */
var hideT=null;
async function listModels(key){var r;try{r=await fetch(API+'/models?pageSize=200',{headers:{'x-goog-api-key':key}})}catch(e){throw new Error('連不到 Google 伺服器，請確認網路連線。')}
  var j=await r.json().catch(function(){return{}});if(!r.ok)throw new Error(r.status===400||r.status===403?'金鑰無效或沒有權限，請確認是否完整複製。':(j.error&&j.error.message)||('錯誤代碼 '+r.status));
  var bad=/tts|image|embedding|aqa|audio|live|learnlm|robotics|computer|veo|imagen|gemma|nano/i;
  return (j.models||[]).filter(function(m){return (m.supportedGenerationMethods||[]).indexOf('generateContent')>=0}).map(function(m){return m.name.replace(/^models\//,'')}).filter(function(id){return /gemini/.test(id)&&!bad.test(id)}).sort(function(a,b){return rank(a)-rank(b)})}
async function ensureModels(){if(ai.models.length)return;ai.models=await listModels(ai.key)}
var QK=function(){return 'geoWidget.q.'+ai.key.slice(-6)};
function qGet(){try{return JSON.parse(LS.get(QK())||'{}')}catch(e){return{}}}
function nextReset(){var now=new Date(),pt=new Date(now.toLocaleString('en-US',{timeZone:'America/Los_Angeles'})),off=now-pt,mid=new Date(pt);mid.setHours(24,0,0,0);return mid.getTime()+off}
function qMark(id,t){var q=qGet();q[id]={t:t,until:t==='day'?nextReset():t==='nofree'?Date.now()+3*864e5:0};LS.set(QK(),JSON.stringify(q))}
function qBlocked(id){var x=qGet()[id];return !!(x&&x.t!=='ok'&&Date.now()<x.until)}
$('[data-a=key]').addEventListener('click',function(){showKey($('#gwKey').hidden)});$('[data-a=key2]').addEventListener('click',function(){showKey(true);$('#gwK').focus()});
$('[data-a=swap]').addEventListener('click',function(){if(ai_c.length<2)return;var i=0;for(var j=0;j<ai_c.length;j++)if(ai_c[j].key===ai.key)i=j;var nx=ai_c[(i+1)%ai_c.length];
  ai.key=nx.key;ai.models=[];LS.set('geoWidget.pick',nx.key.slice(-6));bar();showKey(!$('#gwKey').hidden);toast('已改用 ••••'+nx.key.slice(-4)+'，下次也會用這一把')});
$('[data-a=show]').addEventListener('click',function(){var i=$('#gwK');if(i.type==='password'){i.type='text';this.textContent='隱藏';clearTimeout(hideT);hideT=setTimeout(function(){i.type='password';$('[data-a=show]').textContent='顯示'},20000)}else{i.type='password';this.textContent='顯示'}});
$('[data-a=save]').addEventListener('click',async function(){var k=$('#gwK').value.trim()||ai.key,b=this;if(!k)return st($('#gwKs'),'err','請先貼上金鑰。');
  b.disabled=true;st($('#gwKs'),'busy','驗證中…');
  try{var ms=await listModels(k);if(!ms.length)throw new Error('這把金鑰沒有可用的文字型號。');ai.key=k;ai.borrowed=false;LS.set('geoWidget.noBorrow',null);ai.models=ms;LS.set('geoWidget.key',$('#gwRem').checked?k:null);
    st($('#gwKs'),'ok','金鑰可以使用。');bar();setTimeout(function(){showKey(false);$('#gwQ').focus()},700)}
  catch(e){st($('#gwKs'),'err',e.message)}finally{b.disabled=false}});
var delArm=0;$('[data-a=del]').addEventListener('click',function(){var b=this;if(Date.now()-delArm>4000){delArm=Date.now();b.textContent='再按一次，確認移除';b.classList.add('arm');setTimeout(function(){if(Date.now()-delArm>=4000){b.textContent='移除金鑰';b.classList.remove('arm')}},4100);return}
  try{LS.set(QK(),null)}catch(e){}LS.set('geoWidget.key',null);if(ai.borrowed)LS.set('geoWidget.noBorrow','1');ai.key='';ai.borrowed=false;ai.models=[];b.classList.remove('arm');b.textContent='移除金鑰';bar();showKey(true);st($('#gwKs'),'ok','已移除小幫手的金鑰（原網頁自己的金鑰不受影響）。')});

/* ---------- 呼叫 Gemini：自動換型號，分辨額度問題 ---------- */
function wait(ms){return new Promise(function(r){setTimeout(r,ms)})}
async function gemini(contents,note){await ensureModels();
  var fastRank=function(id){var v=(id.match(/gemini-(\d+(?:\.\d+)?)/)||[0,0])[1]*1,t=/flash-lite/.test(id)?0:/flash/.test(id)?1:/pro/.test(id)?3:4;if(/preview|exp/.test(id))t+=0.5;return t*100-v};
  var all=ai.models.slice();if(mode==='fast')all.sort(function(a,b){return fastRank(a)-fastRank(b)});var ok=all.filter(function(id){return !qBlocked(id)}),list=ok.length?ok:all;
  var lm=LS.get('geoWidget.last.'+mode);if(lm&&list.indexOf(lm)>0){list.splice(list.indexOf(lm),1);list.unshift(lm)}
  var K={nofree:0,day:0,min:0,slow:0,srv:0},gMsg='',retryS=0,noThink={};
  var tries=list.slice(0,8);
  for(var i=0;i<tries.length;i++){var m=tries[i];if(stopped)throw new Error('已停止。');
    note('「'+m+'」畫圖中…');
    var body={system_instruction:{parts:[{text:PROMPT}]},contents:contents,generationConfig:{temperature:0.3,responseMimeType:'application/json'}};
    var tc=!noThink[m]&&(mode==='fast'?(/gemini-[3-9]/.test(m)?{thinkingLevel:'minimal'}:/2\.5-flash(?!-lite)/.test(m)?{thinkingBudget:0}:/2\.5-pro/.test(m)?{thinkingBudget:128}:null):thinkCfg(m));if(tc)body.generationConfig.thinkingConfig=tc;
    ctl=new AbortController();var tm=setTimeout(function(){ctl.abort()},mode==='fast'?45000:90000),r,j={};
    try{r=await fetch(API+'/models/'+encodeURIComponent(m)+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':ai.key},body:JSON.stringify(body),signal:ctl.signal});j=await r.json().catch(function(){return{}})}
    catch(e){clearTimeout(tm);if(stopped)throw new Error('已停止。');if(e.name==='AbortError'){K.slow++;continue}throw new Error('連不到 Google 伺服器，請確認網路連線。')}
    clearTimeout(tm);var msg=(j.error&&j.error.message)||'',stc=r.status,det=JSON.stringify(j.error&&j.error.details||'');
    if(stc===400&&tc&&/think/i.test(msg)){noThink[m]=1;i--;continue}
    if(!r.ok){
      if(stc===401||stc===403||/API key not valid/i.test(msg)){if(ai.borrowed){ai.borrowed=false;LS.set('geoWidget.noBorrow','1');ai.key='';ai.models=[]}throw new Error('金鑰無效或已被停用，請按右上角「🔑 金鑰」重新設定。')}
      if(stc===429){gMsg=msg;if(/limit:\s*0\b|"quotaValue":"0"/.test(msg+det)){K.nofree++;qMark(m,'nofree');continue}
        if(/per ?day|PerDay|daily/i.test(msg+det)){K.day++;qMark(m,'day');continue}
        var rd=(det.match(/"retryDelay":"(\d+)/)||msg.match(/retry in ([\d.]+)\s*s/i)||[])[1];if(rd)retryS=Math.max(retryS,Math.ceil(+rd));K.min++;continue}
      if(stc>=500){K.srv++;gMsg=msg||gMsg;continue}continue}
    var c=j.candidates&&j.candidates[0],t=c&&c.content&&c.content.parts?c.content.parts.filter(function(p){return !p.thought}).map(function(p){return p.text||''}).join(''):'';
    if(!t)continue;qMark(m,'ok');LS.set('geoWidget.last.'+mode,m);return t}
  var why=[];if(K.min)why.push('每分鐘的免費次數用完了，請等 '+(retryS?retryS+' 秒':'1 分鐘')+'再按一次。');
  if(K.day)why.push('今天的免費次數已用完，會在台灣時間 '+new Date(nextReset()).toLocaleTimeString('zh-TW',{hour:'numeric',minute:'2-digit'})+' 重置。');
  if(K.nofree&&!K.min&&!K.day)why.push('較新的型號不開放免費方案使用，已自動略過，請再按一次。');
  if(K.slow)why.push('AI 回應太慢，請再按一次。');if(K.srv&&!why.length)why.push('Google 伺服器暫時忙碌，請稍後再試。');
  throw new Error((why.join(' ')||'所有型號都沒有回應，請稍後再試。')+(gMsg?'（Google 回覆：'+gMsg.replace(/\s+/g,' ').slice(0,120)+'）':''))}

/* ---------- 產生 ---------- */
function setBtns(on){$('[data-a=clr]').disabled=busy;['png','svg','csvg','g1','gl'].forEach(function(a){$('[data-a='+a+']').disabled=!on})}
$('[data-a=go]').addEventListener('click',async function(){
  if(busy){stopped=true;if(ctl)ctl.abort();return}
  var q=$('#gwQ').value.trim();if(!q){st($('#gwS'),'err','請先輸入題幹或幾何描述。');$('#gwQ').focus();return}
  if(!ai.key){showKey(true);st($('#gwKs'),'err','請先設定金鑰。');$('#gwK').focus();return}
  var b=this,t0=Date.now(),lab='準備中';busy=true;stopped=false;b.textContent='停止';fabState();$('[data-a=clr]').disabled=true;
  var tick=setInterval(function(){st($('#gwS'),'busy',lab+'（已等 '+Math.round((Date.now()-t0)/1000)+' 秒，'+(mode==='fast'?'通常 5～20 秒':'通常 30～90 秒')+'）'+(mode==='fine'&&Date.now()-t0>40000?' 等太久可以按「停止」，改選「⚡ 快速」再畫一次。':''))},500);
  $('#gwPrev').innerHTML='<p class="ph">AI 正在計算座標並畫圖…</p>';
  try{var hist=[{role:'user',parts:[{text:'【老師輸入的題目】\n'+q}]}],text='',o,sv=null;
    for(var k=0;k<2&&!sv;k++){var con=k?hist.concat([{role:'model',parts:[{text:text}]},{role:'user',parts:[{text:'上一次的 SVG 無法顯示。請重新輸出同一張圖：完整、合法的 SVG（屬性都加引號、標籤都要關閉、度數直接寫 °），並照原本的 JSON 格式輸出 svg、ggb、tips。'}]}]):hist;
      if(k)lab='圖的格式有小問題，自動請 AI 重畫一次';
      text=await gemini(con,function(m){lab=m});o=parseGeo(text);sv=cleanSvg(o.svg)}
    if(!sv)throw new Error('AI 兩次都沒有畫出可以顯示的圖。請再按一次，或把題目寫得更具體（例如寫出邊長、角度）。');
    res={svg:sv,ggb:ggbRatio(ggbLines(o.ggb)),tips:(o.tips||[]).map(function(x){return String(x).replace(/<[^>]+>/g,'')})};
    $('#gwPrev').innerHTML='<img alt="幾何圖形預覽" src="'+svgUrl(sv)+'">';
    $('#gwG').textContent=res.ggb||'（AI 沒有產生指令，請再試一次）';
    $('#gwTips').innerHTML=res.tips.map(function(x){return '<li>'+esc(x)+'</li>'}).join('');
    if($('.mask').hidden){unseen=true;toast('幾何圖形畫好了！點右下角按鈕查看')}setBtns(true);st($('#gwS'),'ok','完成（'+Math.round((Date.now()-t0)/1000)+' 秒）。請檢查圖形是否符合題意。')}
  catch(e){$('#gwPrev').innerHTML=res?'<img alt="幾何圖形預覽" src="'+svgUrl(res.svg)+'">':'<p class="ph">按「產生」後，圖會出現在這裡</p>';st($('#gwS'),'err',e.message)}
  finally{clearInterval(tick);busy=false;fabState();$('[data-a=clr]').disabled=false;b.textContent='產生圖形與 GeoGebra 指令'}});

/* ---------- 下載與複製 ---------- */
$('[data-a=png]').addEventListener('click',async function(){try{download(await canvasBlob(await toCanvas(res.svg,4)),'幾何圖形.png')}catch(e){toast(e.message||'無法轉成 PNG')}});
$('[data-a=svg]').addEventListener('click',function(){download(new Blob([res.svg],{type:'image/svg+xml'}),'幾何圖形.svg')});
$('[data-a=csvg]').addEventListener('click',function(){copy(res.svg,'已複製 SVG 程式碼')});
$('[data-a=g1]').addEventListener('click',function(){copy(ggbOneLine(res.ggb),'已複製！到 GeoGebra 輸入列貼上，按一次 Enter')});
$('[data-a=gl]').addEventListener('click',function(){copy(res.ggb,'已複製逐行指令')});
$('[data-a=open]').addEventListener('click',function(){
  if(res&&res.ggb){var t=ggbOneLine(res.ggb);try{navigator.clipboard.writeText(t).catch(function(){})}catch(e){}
    var a=document.createElement('textarea');a.value=t;root.appendChild(a);a.select();try{document.execCommand('copy')}catch(e){}a.remove();
    toast('指令已複製！到 GeoGebra 左側「輸入」列點一下，貼上後按 Enter')}
  window.open('https://www.geogebra.org/classic','_blank','noopener')});
$('[data-a=clr]').addEventListener('click',function(){if(busy)return;res=null;$('#gwQ').value='';$('#gwPrev').innerHTML='<p class="ph">按「產生」後，圖會出現在這裡</p>';$('#gwG').textContent='（尚未產生）';$('#gwTips').innerHTML='';setBtns(false);st($('#gwS'),'','');$('#gwQ').focus();toast('已清除，可以輸入新題目')});
$('[data-a=close]').addEventListener('click',close);
window.GeoWidget={open:open,close:close,setKey:function(k){k=String(k||'').trim();if(!k)return;ai.key=k;ai.borrowed=true;ai.models=[];bar()}};
}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
