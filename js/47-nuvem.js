/* 47-nuvem (22/12-I) · ☁️ BACKUP DE TUDO + GITHUB
   💾 Backup completo: conversas, 🧠 cérebro, ajustes, prontos, 📝 rascunho, preferências (e o projeto aberto, se quiser).
   ☁️ GitHub: manda o backup (e cada conversa como .md legível) para um repositório SEU (de preferência PRIVADO) e puxa de volta.
   🔐 As CHAVES de IA e o token NUNCA vão para o backup nem para o GitHub — ficam só neste aparelho.
   Importar SOMA ao que já tem: nada é apagado. */
(function(U){'use strict';
const CHAVES_FORA=['upu-gh'];             // nunca sai do aparelho
const ghTok=()=>{try{return localStorage.getItem('upu-gh')||''}catch(e){return''}};
const repoBk=()=>{try{return localStorage.getItem('upu-nuvem-repo')||''}catch(e){return''}};
const b64=s=>{const u=new TextEncoder().encode(s);let b='';for(let i=0;i<u.length;i+=0x8000)b+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(b)};
const deb64=b=>{const s=atob(String(b).replace(/\s+/g,'')),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new TextDecoder().decode(u)};
async function juntar(comProjeto){
  const ls={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^upu-/.test(k)&&!CHAVES_FORA.includes(k))ls[k]=localStorage.getItem(k)}}catch(e){}
  // tira as chaves de IA de dentro dos ajustes
  if(ls['upu-ia']){try{const c=JSON.parse(ls['upu-ia']);delete c.chaves;ls['upu-ia']=JSON.stringify(c)}catch(e){delete ls['upu-ia']}}
  const d={app:'sk-um-por-um',tipo:'backup-completo',versao:U.versao,quando:new Date().toISOString(),preferencias:ls,
    conversas:await U.ler('upu-conversas').catch(()=>null)||{},cerebro:await U.ler('upu-cerebro').catch(()=>null)||[]};
  if(comProjeto&&U.proj&&U.proj.nome)d.projeto=U.proj;
  return d}
async function aplicar(d){
  if(!d||d.app!=='sk-um-por-um')throw new Error('não é um backup do Um por Um');
  const conv=await U.ler('upu-conversas').catch(()=>null)||{};let nc=0;Object.entries(d.conversas||{}).forEach(([id,c])=>{if(!conv[id]){conv[id]=c;nc++}else if((c.msgs||[]).length>(conv[id].msgs||[]).length){conv[id]=c;nc++}});await U.guardar('upu-conversas',conv);
  const cb=await U.ler('upu-cerebro').catch(()=>null)||[];(d.cerebro||[]).forEach(n=>{if(!cb.find(x=>x.id===n.id))cb.push(n)});await U.guardar('upu-cerebro',cb);
  Object.entries(d.preferencias||{}).forEach(([k,v])=>{if(CHAVES_FORA.includes(k))return;try{if(k==='upu-ia'){const atual=JSON.parse(localStorage.getItem('upu-ia')||'{}'),novo=JSON.parse(v);novo.chaves=atual.chaves||{};localStorage.setItem(k,JSON.stringify(Object.assign(atual,novo)))}else if(k==='upu-rascunho'){const a=JSON.parse(localStorage.getItem(k)||'{}'),n=JSON.parse(v);a.arquivos=Object.assign({},n.arquivos,a.arquivos);a.base=Object.assign({},n.base,a.base);localStorage.setItem(k,JSON.stringify(a))}else if(localStorage.getItem(k)==null)localStorage.setItem(k,v)}catch(e){}});
  if(d.projeto&&d.projeto.nome&&(!U.proj||!U.proj.nome||confirm('O backup tem o projeto "'+d.projeto.nome+'". Abrir ele no lugar do atual?'))){U.proj=d.projeto;await U.salvar()}
  return nc}
const baixar=(nome,blob)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nome;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
async function gh(caminho,op){const t=ghTok();if(!t)throw new Error('ponha o token do GitHub em 📁 Projeto (fica só no aparelho)');
  const r=await fetch('https://api.github.com'+caminho,Object.assign({},op,{headers:Object.assign({'Accept':'application/vnd.github+json','Authorization':'Bearer '+t},op&&op.body?{'Content-Type':'application/json'}:{})}));
  if(r.status===404&&(!op||!op.method||op.method==='GET'))return null;
  if(!r.ok){const j=await r.json().catch(()=>({}));throw new Error('GitHub '+r.status+': '+(j.message||'')+(r.status===401?' (token vencido ou errado)':r.status===403?' (o token não tem permissão de escrever)':''))}return r.json()}
async function mandar(repo,caminho,texto,msg){const atual=await gh('/repos/'+repo+'/contents/'+caminho.split('/').map(encodeURIComponent).join('/'));
  return gh('/repos/'+repo+'/contents/'+caminho.split('/').map(encodeURIComponent).join('/'),{method:'PUT',body:JSON.stringify({message:msg,content:b64(texto),sha:atual&&atual.sha||undefined})})}
const slug=s=>String(s||'conversa').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,50)||'conversa';
function convMd(c){return '# '+(c.titulo||'Conversa')+'\n\n_'+new Date(c.quando||Date.now()).toLocaleString('pt-BR')+'_\n\n'+(c.msgs||[]).map(m=>'### '+(m.role==='user'?'🙋 Você':'🤖 IA')+'\n\n'+m.content).join('\n\n')+'\n'}
function abrir(){let w=document.getElementById('nuvem-painel');if(w)w.remove();
  w=document.createElement('div');w.id='nuvem-painel';w.style.cssText='position:fixed;inset:0;z-index:80;background:var(--p);color:var(--fg);display:flex;flex-direction:column';
  w.innerHTML='<div class="lin" style="padding:8px;justify-content:space-between;border-bottom:1px solid var(--l);margin:0"><b>☁️ Backup de tudo</b><button class="bt mini" data-x>✕</button></div><div style="flex:1;overflow:auto;padding:10px">'+
   '<p class="m" style="margin-top:0">Leva: conversas, 🧠 cérebro, ajustes, prontos, 📝 rascunho e preferências. <b>🔐 As chaves de IA e o token NÃO vão</b> — ficam só neste aparelho (é o seguro).</p>'+
   '<label class="m" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="nv-proj" style="width:auto"> levar também o projeto aberto (fica maior)</label>'+
   '<h3>💾 No aparelho</h3><div class="lin"><button class="bt f" data-exp>⬇ Baixar backup completo</button><label class="bt" style="cursor:pointer">📂 Importar backup<input type="file" id="nv-imp" accept=".json" hidden></label></div>'+
   '<h3>☁️ No GitHub</h3><p class="m">Use um repositório <b>seu e PRIVADO</b> (ex.: <code>seu-nome/meus-backups</code>). O token é o mesmo do 📁 Projeto ('+(ghTok()?'✅ guardado':'❌ falta pôr')+').</p>'+
   '<input id="nv-repo" placeholder="dono/repositorio" value="'+U.esc(repoBk())+'">'+
   '<div class="lin"><button class="bt f" data-up>☁️⬆ Mandar backup</button><button class="bt" data-down>☁️⬇ Puxar backup</button><button class="bt" data-conv>💬⬆ Mandar a conversa aberta (.md)</button></div>'+
   '<div id="nv-lista"></div><p class="m" id="nv-st"></p></div>';
  document.body.appendChild(w);const st=t=>{w.querySelector('#nv-st').textContent=t};
  const repo=()=>{const v=w.querySelector('#nv-repo').value.trim().replace(/^https?:\/\/github\.com\//,'').replace(/\.git$/,'').replace(/\/+$/,'');if(!/^[\w.-]+\/[\w.-]+$/.test(v))throw new Error('escreva o repositório assim: dono/nome');try{localStorage.setItem('upu-nuvem-repo',v)}catch(e){}return v};
  w.onclick=async e=>{const b=e.target.closest('button');if(!b)return;
   try{
    if(b.dataset.x!==undefined)return w.remove();
    if(b.dataset.exp!==undefined){const d=await juntar(w.querySelector('#nv-proj').checked);baixar('um-por-um-backup-'+new Date().toISOString().slice(0,16).replace(/[:T]/g,'-')+'.json',new Blob([JSON.stringify(d,null,1)],{type:'application/json'}));return st('⬇ Backup baixado: '+Object.keys(d.conversas).length+' conversa(s).')}
    if(b.dataset.up!==undefined){const r=repo();st('⏳ mandando…');const d=await juntar(w.querySelector('#nv-proj').checked),txt=JSON.stringify(d,null,1),q=new Date().toISOString().slice(0,16).replace(/[:T]/g,'-');
      await mandar(r,'sk-um-por-um/backup-'+q+'.json',txt,'backup Um por Um '+q);await mandar(r,'sk-um-por-um/ultimo.json',txt,'backup Um por Um (último)');
      return st('✅ Backup no GitHub: sk-um-por-um/backup-'+q+'.json ('+Object.keys(d.conversas).length+' conversa(s)). Chaves NÃO foram.')}
    if(b.dataset.down!==undefined){const r=repo();st('⏳ procurando backups…');const l=await gh('/repos/'+r+'/contents/sk-um-por-um');if(!l||!l.length)return st('Nenhum backup nesse repositório ainda.');
      const bk=l.filter(x=>/\.json$/.test(x.name)).sort((a,b)=>b.name.localeCompare(a.name));
      w.querySelector('#nv-lista').innerHTML='<p class="m">Toque no que quer puxar (soma ao que já tem):</p>'+bk.slice(0,30).map(x=>'<div class="lin" style="margin:2px 0"><button class="bt mini" data-puxar="'+U.esc(x.path)+'">☁️⬇ '+U.esc(x.name)+'</button></div>').join('');return st('')}
    if(b.dataset.puxar){const r=repo();st('⏳ puxando…');const f=await gh('/repos/'+r+'/contents/'+b.dataset.puxar.split('/').map(encodeURIComponent).join('/'));const d=JSON.parse(deb64(f.content));const n=await aplicar(d);st('✅ Puxado: '+n+' conversa(s) nova(s)/maior(es). Recarregando…');return setTimeout(()=>location.reload(),1200)}
    if(b.dataset.conv!==undefined){const r=repo();const c=U.ia&&U.ia.conversaAberta&&U.ia.conversaAberta();if(!c||!(c.msgs||[]).length)return st('Abra uma conversa com mensagens primeiro.');st('⏳ mandando…');const nome='sk-um-por-um/conversas/'+slug(c.titulo)+'.md';await mandar(r,nome,convMd(c),'conversa: '+(c.titulo||''));return st('✅ Conversa no GitHub: '+nome)}
   }catch(er){st('❌ '+(/Failed to fetch/.test(er.message)?'sem internet (confira o Wi-Fi)':er.message))}};
  w.querySelector('#nv-imp').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const n=await aplicar(JSON.parse(await f.text()));st('✅ Importado: '+n+' conversa(s). Recarregando…');setTimeout(()=>location.reload(),1200)}catch(er){st('❌ '+er.message)}}}
U.nuvem={abrir,juntar,aplicar};
})(window.U);
