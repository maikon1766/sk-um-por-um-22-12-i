/* 99-app */
(async function(U){'use strict';
U.$('#ver').textContent='v'+U.versao;
const raiz=document.documentElement,bt=U.$('#bt-tema');
const pinta=()=>{bt.textContent=raiz.dataset.tema==='claro'?'☀️':'🌙'};
pinta();
bt.onclick=()=>{raiz.dataset.tema=raiz.dataset.tema==='claro'?'escuro':'claro';try{localStorage.setItem('upu-tema',raiz.dataset.tema)}catch(e){}pinta()};
const MOD={projeto:U.projeto,mapa:U.mapa,converter:U.converter,previa:U.previa,terminal:U.terminal,ia:U.ia};
U.abrirAba=n=>{U.$$('#abas button').forEach(b=>b.classList.toggle('on',b.dataset.aba===n));U.$$('.painel').forEach(p=>p.classList.toggle('on',p.id==='p-'+n));if(n==='mapa'||n==='converter')MOD[n].desenhar();try{localStorage.setItem('upu-aba',n)}catch(e){}scrollTo(0,0)};
U.$('#abas').onclick=e=>{const b=e.target.closest('[data-aba]');if(b)U.abrirAba(b.dataset.aba)};
await U.carregar();
for(const[n,m]of Object.entries(MOD)){try{m.montar(U.$('#p-'+n))}catch(e){console.error(e);U.$('#p-'+n).innerHTML='<div class="c">Erro: '+U.esc(e.message)+'</div>'}}
let ab='projeto';try{ab=localStorage.getItem('upu-aba')||'projeto'}catch(e){}
U.abrirAba(Object.keys(U.proj.arquivos).length?ab:'projeto');
})(window.U);
