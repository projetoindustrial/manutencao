// Uso: node teste_manutencao_lista.js <pasta com index.html e data.json> <url local da pasta>   (npm i jsdom)
const {JSDOM}=require('jsdom'),fs=require('fs');
const base=(process.argv[2]||'.')+'/', url=process.argv[3]||'http://localhost:8124/';
const dom=new JSDOM(fs.readFileSync(base+'index.html','utf8'),{url,runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,
 beforeParse(w){w.matchMedia=w.matchMedia||(()=>({matches:false,addEventListener(){},addListener(){}}));w.scrollTo=()=>{};w.fetch=(u)=>fetch(new URL(u,url));}});
const w=dom.window,d=w.document,errs=[];w.addEventListener('error',e=>errs.push(e.message));
let falhas=0; const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m); if(!c) falhas++};
const t=s=>d.querySelector(s)?.textContent.trim().replace(/\s+/g,' ');
const n=()=>d.querySelectorAll('.entry').length;
const set=(id,v)=>{const e=d.getElementById(id);e.value=v;e.dispatchEvent(new w.Event(id==='verifBox'?'change':'input',{bubbles:true}))};
setTimeout(()=>{
 ok(t('#statTotal')==='157','estatística total = 157 ('+t('#statTotal')+')');
 ok(t('#statOk')==='64','estatística uso livre = 64 ('+t('#statOk')+')');
 ok(n()===20,'abre com 20 fontes (de 157) → '+n());
 ok(/157 de 157 fontes · exibindo 20/.test(t('#countLine')),'contador: '+t('#countLine'));
 ok(/Mostrar mais 20 \(restam 137\)/.test(t('#moreBtn')||''),'botão: '+t('#moreBtn'));
 d.getElementById('moreBtn').click(); ok(n()===40,'após "Mostrar mais": 40 → '+n());
 const opts=[...d.querySelectorAll('#verifBox option')].map(o=>o.textContent);
 const soma=opts.slice(1).reduce((a,o)=>a+Number(/\((\d+)\)$/.exec(o)[1]),0);
 ok(opts.length===6 && soma===157,'6 opções de verificação, soma das contagens = '+soma);
 set('verifBox','confirmada'); ok(/89 de 157/.test(t('#countLine')),'verificação "confirmada": '+t('#countLine')+' | entradas '+n());
 ok(n()===20,'filtro reinicia a paginação (20)');
 d.querySelector('.module[data-cluster="rul_ia"]').click(); console.log('     frente RUL + confirmada:',t('#countLine'));
 d.querySelector('.module[data-cluster="rul_ia"]').click(); set('verifBox','');
 d.getElementById('onlyOk').checked=true; d.getElementById('onlyOk').dispatchEvent(new w.Event('change',{bubbles:true}));
 ok(/64 de 157/.test(t('#countLine')),'"só uso livre confirmado": '+t('#countLine'));
 d.getElementById('onlyOk').checked=false; d.getElementById('onlyOk').dispatchEvent(new w.Event('change',{bubbles:true}));
 set('searchBox','zzzzzz'); ok(/Nenhuma fonte bate/.test(t('#logbook')),'estado vazio com busca sem resultado'); ok(!d.getElementById('moreBtn'),'sem botão "mais" no estado vazio');
 set('verifBox','ambigua'); d.getElementById('clearFilters').click();
 ok(d.getElementById('searchBox').value===''&&d.getElementById('verifBox').value===''&&/157 de 157/.test(t('#countLine')),'"Limpar filtros" restaura tudo: '+t('#countLine'));
 const h=d.querySelector('.entry-head'); h.click(); ok(h.parentElement.classList.contains('open')&&h.getAttribute('aria-expanded')==='true','item expande e atualiza aria-expanded');
 ok(!/66 de uso livre/.test(d.documentElement.innerHTML),'texto estático não diz mais 66 de uso livre');
 console.log('erros JS:',errs.filter(e=>!/pi-shell|Could not load/.test(e)));
 console.log(falhas?('FALHAS: '+falhas):'TODOS OS TESTES PASSARAM'); process.exit(falhas?1:0)},2500);
