/* 45-rascunho (20/12-G) · 📝 RASCUNHO — montar uma VERSÃO NOVA, arquivo por arquivo, com a IA
   Como funciona:
   1. 📥 Pôr arquivos de base: os códigos de onde quer tirar funções (ex.: Chat Leve, Testar IA).
   2. 📋 Pedido pronto: escreve na caixa da IA o jeito certo de pedir (um arquivo por resposta,
      com o nome no começo). Você completa com o que quer e manda.
   3. Em cada código que a IA escrever, toque 📝 Rascunho: ele guarda com o nome do arquivo.
   4. Aqui você vê/edita cada arquivo, manda um de volta para a IA corrigir (📤), abre a ▶ Prévia
      (junta index.html + css + js) e ⬇ baixa tudo em .zip.
   Fica guardado neste aparelho. Nada é apagado sem perguntar. */
(function(U){'use strict';
const K='upu-rascunho';
const ler=()=>{try{return JSON.parse(localStorage.getItem(K)||'{}')}catch(e){return{}}};
const gravar=r=>{try{localStorage.setItem(K,JSON.stringify(r));return true}catch(e){U.aviso('⚠ Memória cheia: baixe o .zip e apague arquivos de base grandes.','ruim',7000);return false}};
let botaoEl=null;
const contar=()=>{const r=ler();return Object.keys(r.arquivos||{}).length};
function atualizaBotao(){if(botaoEl)botaoEl.textContent='📝 Rascunho'+(contar()?' ('+contar()+')':'')}
const EXT={javascript:'js',js:'js',jsx:'jsx',ts:'ts',tsx:'tsx',typescript:'ts',html:'html',css:'css',json:'json',python:'py',py:'py',bash:'sh',sh:'sh',md:'md',markdown:'md'};
function nomeDoCodigo(cod,lang){const l=String(cod).split('\n').slice(0,3).join('\n');
 const m=l.match(/(?:arquivo|file|caminho)\s*:\s*([\w./@-]+\.\w+)/i)||l.match(/^\s*(?:\/\/|#|<!--|\/\*)\s*([\w./@-]+\.(?:html|css|js|jsx|ts|tsx|json|py|md|sh))\b/i);
 return m?m[1].replace(/^\.?\//,''):('novo.'+(EXT[String(lang||'').toLowerCase()]||'txt'))}
function guardar(nome,texto,base){const r=ler();r.arquivos=r.arquivos||{};r.base=r.base||{};
 if(!base&&r.arquivos[nome]&&r.arquivos[nome]!==texto&&!confirm('Já existe "'+nome+'" no rascunho. Trocar pela versão nova?'))return false;
 (base?r.base:r.arquivos)[nome]=texto;if(gravar(r)){atualizaBotao();return true}return false}
U.rascunho={
 botao(b){botaoEl=b;atualizaBotao()},
 guardarDaIA(cod,lang){const sug=nomeDoCodigo(cod,lang);const nome=(prompt('Nome do arquivo no rascunho (com pasta, se tiver):',sug)||'').trim().replace(/^\.?\//,'');if(!nome)return;
  if(guardar(nome,cod))U.aviso('📝 Guardado no rascunho: '+nome,'ok')},
 abrir:abrir};
const PEDIDO_MOLDE=`Quero montar uma VERSÃO NOVA no MOLDE MODULAR SK (o padrão está no docs/PADRAO.md anexado, junto com o núcleo e o módulo de exemplo). Os códigos de onde tirar as funções vão anexados como base/.

O que eu quero que a versão nova tenha:
- (escreva aqui, um por linha. Ex.: o chat simples do Chat Leve; os prontos do Testar IA; a voz Francisco)

Siga o docs/PADRAO.md À RISCA: primeiro o PLANO (lista de módulos js/NN-nome.js e de onde vem cada função), depois UM arquivo por resposta, inteiro, com a 1ª linha /* arquivo: ... */. Não reescreva os arquivos que já existem no molde. No fim, o index.html com as linhas <script> novas e TERMINOU.`;
const PEDIDO=`Quero montar uma VERSÃO NOVA e LEVE juntando funções de outros códigos (estão anexados como base).

O que eu quero que a versão nova tenha:
- (escreva aqui, um por linha. Ex.: o chat simples do Chat Leve; os prontos do Testar IA; a voz Francisco)

Como trabalhar comigo (IMPORTANTE):
1. Primeiro me mostre só o PLANO: a lista de arquivos da versão nova (ex.: index.html, css/app.css, js/01-chat.js…) e o que cada um faz. Ainda sem código.
2. Depois, quando eu disser "próximo", mande UM arquivo por resposta, INTEIRO, num único bloco de código, com a primeira linha assim:  // arquivo: caminho/nome.js   (no HTML: <!-- arquivo: index.html -->; no CSS: /* arquivo: css/app.css */)
3. Pegue as funções dos códigos de base sem inventar o que não existe. Se faltar algo, escreva FALTA: e o que falta.
4. Nada de servidor: tem que abrir pelo index.html, no celular e no PC. Tema claro.
5. Não repita arquivos já prontos. No fim, diga "TERMINOU" e a lista final.`;
function abrir(){let w=document.getElementById('rasc-painel');if(w)w.remove();
 w=document.createElement('div');w.id='rasc-painel';w.style.cssText='position:fixed;inset:0;z-index:80;background:var(--p);color:var(--fg);display:flex;flex-direction:column';
 const r=ler(),arq=r.arquivos||{},base=r.base||{};
 const linha=(n,t,tipo)=>'<div style="border-top:1px solid var(--l);padding:6px 0;display:flex;flex-wrap:wrap;gap:4px;align-items:center"><span style="flex:1 1 160px;font:12.5px Consolas,monospace;overflow-wrap:anywhere">'+U.esc(n)+' <span class="m">· '+Math.round(t.length/1024*10)/10+' KB</span></span><button class="bt mini" data-ver="'+tipo+'|'+U.esc(n)+'">👁</button><button class="bt mini" data-ia="'+tipo+'|'+U.esc(n)+'" title="Mandar para a IA (vai como anexo)">📤</button><button class="bt mini" data-del="'+tipo+'|'+U.esc(n)+'">🗑</button></div>';
 w.innerHTML='<div class="lin" style="padding:8px;justify-content:space-between;border-bottom:1px solid var(--l);margin:0"><b>📝 Rascunho — versão nova</b><button class="bt mini" data-x>✕</button></div>'+
  '<div style="flex:1;overflow:auto;padding:10px">'+
  '<p class="m" style="margin-top:0">0) 🧱 começar do molde (padrão Caça-Bug) · 1) 📥 ponha os códigos de base · 2) 📋 pedido pronto (vai para a caixa da IA) · 3) em cada código da IA toque <b>📝 Rascunho</b> · 4) ▶ Prévia e ⬇ .zip.</p>'+
  '<div class="lin"><button class="bt" data-pbase>📥 Pôr arquivos de base</button><input type="file" id="rasc-in" multiple hidden><button class="bt" data-molde title="Começa a versão nova já com o padrão do Caça-Bug: índice, importar projeto e módulos que conversam">🧱 Começar do molde</button><button class="bt f" data-pedido>📋 Pedido pronto</button><button class="bt" data-proximo>➡ "próximo"</button></div>'+
  '<div class="lin"><button class="bt f" data-previa>▶ Prévia</button><button class="bt" data-zip>⬇ Baixar .zip</button><button class="bt" data-novo>➕ Arquivo em branco</button><button class="bt" data-limpar>🧹 Começar de novo</button></div>'+
  '<h4 style="margin:12px 0 2px">🆕 Versão nova ('+Object.keys(arq).length+')</h4>'+(Object.keys(arq).sort().map(n=>linha(n,arq[n],'a')).join('')||'<p class="m">Vazio. Toque 📝 Rascunho nos códigos que a IA escrever.</p>')+
  '<h4 style="margin:12px 0 2px">📚 Base (de onde tirar as funções) ('+Object.keys(base).length+')</h4>'+(Object.keys(base).sort().map(n=>linha(n,base[n],'b')).join('')||'<p class="m">Nenhum. Ex.: o Chat Leve e o Testar IA.</p>')+
  '</div>';
 document.body.appendChild(w);
 const pega=v=>{const[t,n]=v.split('|');const rr=ler();return{t,n,lugar:t==='a'?'arquivos':'base',rr}};
 w.onclick=async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.x!==undefined)return w.remove();
  if(b.dataset.pbase!==undefined)return w.querySelector('#rasc-in').click();
  if(b.dataset.pedido!==undefined){const rr=ler(),A=rr.arquivos||{},temMolde=!!A['docs/PADRAO.md'];if(temMolde)['docs/PADRAO.md','js/00-nucleo.js','js/20-arquivos.js','index.html'].forEach(n=>{if(A[n]!=null)U.anexar&&U.anexar(n,A[n])});Object.entries(rr.base||{}).forEach(([n,t])=>U.anexar&&U.anexar('base/'+n,t));U.escreverNaCaixa&&U.escreverNaCaixa(temMolde?PEDIDO_MOLDE:PEDIDO);w.remove();U.abrirAba&&U.abrirAba('ia');return U.aviso('📋 Pedido pronto na caixa'+(Object.keys(rr.base||{}).length?' com os arquivos de base anexados':'')+'. Complete o que quer e toque ➤ Mandar.','ok',7000)}
  if(b.dataset.molde!==undefined){if(!U.MOLDE)return U.aviso('O molde não carregou.','ruim');const rr=ler();rr.arquivos=rr.arquivos||{};if(Object.keys(rr.arquivos).length&&!confirm('Já tem arquivos na versão nova. Pôr o molde por cima? (os seus com o mesmo nome serão trocados)'))return;Object.assign(rr.arquivos,U.MOLDE);if(gravar(rr)){atualizaBotao();U.aviso('🧱 Molde colocado: index, núcleo, importar, módulo de exemplo e docs/PADRAO.md. Agora 📥 a base e 📋 Pedido pronto.','ok',8000);abrir()}return}
  if(b.dataset.proximo!==undefined){U.escreverNaCaixa&&U.escreverNaCaixa('próximo');w.remove();return}
  if(b.dataset.novo!==undefined){const n=(prompt('Nome do arquivo (ex.: js/01-chat.js):','index.html')||'').trim();if(n&&guardar(n,''))abrir();return}
  if(b.dataset.limpar!==undefined){if(confirm('Apagar a VERSÃO NOVA do rascunho? (os arquivos de base ficam)')){const rr=ler();rr.arquivos={};gravar(rr);atualizaBotao();abrir()}return}
  if(b.dataset.zip!==undefined){if(!window.JSZip)return U.aviso('Leitor de zip não carregou.','ruim');const rr=ler(),z=new JSZip();Object.entries(rr.arquivos||{}).forEach(([n,t])=>z.file(n,t));if(!Object.keys(rr.arquivos||{}).length)return U.aviso('O rascunho está vazio.','ruim');const blob=await z.generateAsync({type:'blob'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='versao-nova-'+new Date().toISOString().slice(0,10)+'.zip';document.body.appendChild(a);a.click();a.remove();return}
  if(b.dataset.previa!==undefined){const rr=ler(),A=rr.arquivos||{};const idx=A['index.html']||Object.entries(A).find(([n])=>/\.html$/.test(n))?.[1];if(!idx)return U.aviso('Falta um index.html no rascunho.','ruim');
   let h=idx.replace(/<link[^>]+href=["']([^"']+\.css)["'][^>]*>/g,(m,p)=>A[p.replace(/^\.?\//,'')]!=null?'<style>\n'+A[p.replace(/^\.?\//,'')]+'\n</style>':m).replace(/<script([^>]*)\ssrc=["']([^"']+\.js)["']([^>]*)><\/script>/g,(m,a1,p,a2)=>A[p.replace(/^\.?\//,'')]!=null?'<script'+a1+a2+'>\n'+A[p.replace(/^\.?\//,'')].replace(/<\/script/gi,'<\\/script')+'\n<\/script>':m);
   const u=URL.createObjectURL(new Blob([h],{type:'text/html'}));const j=window.open(u,'_blank');if(!j){const a=document.createElement('a');a.href=u;a.target='_blank';a.click()}return}
  if(b.dataset.ver){const{n,lugar,rr}=pega(b.dataset.ver);const v=document.createElement('div');v.style.cssText='position:fixed;inset:0;z-index:85;background:var(--p);display:flex;flex-direction:column';
   v.innerHTML='<div class="lin" style="padding:8px;justify-content:space-between;border-bottom:1px solid var(--l);margin:0"><b style="overflow-wrap:anywhere">'+U.esc(n)+'</b><span><button class="bt mini f" data-s>💾 Salvar</button> <button class="bt mini" data-c>📋</button> <button class="bt mini" data-f>✕</button></span></div><textarea spellcheck="false" style="flex:1;border:0;border-radius:0;font:12.5px/1.45 Consolas,monospace;padding:8px;white-space:pre;resize:none"></textarea>';
   const ta=v.querySelector('textarea');ta.value=rr[lugar][n]||'';document.body.appendChild(v);
   v.querySelector('[data-f]').onclick=()=>v.remove();v.querySelector('[data-c]').onclick=()=>U.copiar(ta.value);
   v.querySelector('[data-s]').onclick=()=>{const r2=ler();r2[lugar]=r2[lugar]||{};r2[lugar][n]=ta.value;if(gravar(r2)){U.aviso('💾 Salvo.','ok');v.remove();abrir()}};return}
  if(b.dataset.ia){const{n,lugar,rr}=pega(b.dataset.ia);U.anexar&&U.anexar((lugar==='base'?'base/':'')+n,rr[lugar][n]||'');w.remove();U.abrirAba&&U.abrirAba('ia');return U.aviso('📤 '+n+' vai junto na próxima mensagem. Diga o que mudar.','ok',6000)}
  if(b.dataset.del){const{n,lugar,rr}=pega(b.dataset.del);if(!confirm('Apagar "'+n+'" do rascunho?'))return;delete rr[lugar][n];gravar(rr);atualizaBotao();abrir()}};
 w.querySelector('#rasc-in').onchange=async e=>{const fs=[...e.target.files];e.target.value='';let n=0;
  for(const f of fs){if(/\.zip$/i.test(f.name)&&window.JSZip){const z=await JSZip.loadAsync(f);const ps=[];z.forEach((p,o)=>{if(!o.dir&&/\.(html?|css|m?jsx?|tsx?|json|md|py)$/i.test(p)&&!/node_modules|\.git\//.test(p))ps.push([p,o])});for(const[p,o]of ps){guardar(f.name.replace(/\.zip$/i,'')+'/'+p,await o.async('string'),true);n++}}
   else{guardar(f.name,await f.text(),true);n++}}
  U.aviso('📥 '+n+' arquivo(s) de base guardado(s).','ok');abrir()};
}
})(window.U);
