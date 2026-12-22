/* 40-ia */
(function(U){'use strict';
const PROV={
  groq:{nome:'Groq',base:'https://api.groq.com/openai/v1',modelo:'llama-3.3-70b-versatile',tipo:'openai'},
  gemini:{nome:'Google Gemini',base:'https://generativelanguage.googleapis.com/v1beta',modelo:'gemini-2.5-flash',tipo:'gemini'},
  openrouter:{nome:'OpenRouter',base:'https://openrouter.ai/api/v1',modelo:'deepseek/deepseek-chat',tipo:'openai'},
  deepseek:{nome:'DeepSeek',base:'https://api.deepseek.com/v1',modelo:'deepseek-chat',tipo:'openai'},
  anthropic:{nome:'Claude',base:'https://api.anthropic.com/v1',modelo:'claude-haiku-5-5',tipo:'anthropic'},
  openai:{nome:'OpenAI',base:'https://api.openai.com/v1',modelo:'gpt-4o-mini',tipo:'openai'},
  monica:{nome:'Monica',base:'https://openapi.monica.im/v1',modelo:'gpt-4o',tipo:'openai'},
  ollama:{nome:'Ollama/Termux (local, sem chave)',base:'http://127.0.0.1:11434/v1',modelo:'llama3.2',tipo:'openai',semChave:true}
};
function detectarProv(chave){
  chave=(chave||'').trim();
  if(!chave)return null;
  if(/^(AIza|AQ\.)/.test(chave))return'gemini';
  if(chave.startsWith('gsk_'))return'groq';
  if(chave.startsWith('sk-ant-'))return'anthropic';
  if(chave.startsWith('sk-or-'))return'openrouter';
  if(chave.startsWith('sk-proj-')||(/^sk-[A-Za-z0-9]{40,}$/.test(chave)))return'openai';
  if(/^sk-[a-f0-9]{32}$/.test(chave))return'deepseek';
  if(chave.startsWith('mk-'))return'monica';
  if(chave.length>30)return'gemini';
  return null;
}
const REGRAS_PADRAO='Você é um programador cuidadoso que converte projetos da Replit (React+TypeScript+Express) em app que roda SEM servidor, no navegador.\nRegras:\n- Converta SÓ o arquivo enviado. Devolva INTEIRO num único bloco ```, sem cortar.\n- Mantenha o MESMO visual.\n- Tire o TypeScript. Imports "@/" viram caminho relativo.\n- Chamadas ao servidor viram api(rota,opções) de "src/api-local.js". Liste: ROTAS: GET /api/x.\n- Nada de Replit. Se faltar algo: FALTA: o que falta.\n- Responda em português do Brasil.';
const REGRAS_LIVRE='Você é um assistente prestativo e honesto. Responda em português do Brasil de forma clara e direta.';
const K='upu-ia';
const cfg=()=>{try{return Object.assign({prov:'groq',chaves:{},modelos:{},regras:REGRAS_PADRAO,velVoz:1,vozIdx:0,visProj:'nada',arqsVisiveis:[]},JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){return{prov:'groq',chaves:{},modelos:{},regras:REGRAS_PADRAO,velVoz:1,vozIdx:0,visProj:'nada',arqsVisiveis:[]}}};
const salvarCfg=c=>{try{localStorage.setItem(K,JSON.stringify(c))}catch(e){}};
let gasto=0;
/* 📏 medidor (20/12): o que vai em cada pedido e quanto a IA diz que usou */
const MED=[];let usoReal=null;
const tkn=n=>Math.round((n||0)/4);
function medirPedido(prov,modelo,sys,mem,msgs){const ult=msgs[msgs.length-1]||{content:''},antigas=msgs.slice(0,-1);
 const ctxM=String(ult.content).match(/\n\n(📁|🗂|📂)[\s\S]*$/);const ctx=ctxM?ctxM[0].length:0;
 const r={quando:new Date(),prov,modelo,partes:[['regras (sistema)',tkn(String(sys||'').length-String(mem||'').length)],['🧠 memória/cérebro',tkn(String(mem||'').length)],['sua mensagem',tkn(String(ult.content).length-ctx)],['📁 projeto junto',tkn(ctx)],['conversa anterior ('+antigas.length+' msgs)',tkn(antigas.reduce((a,m)=>a+String(m.content).length,0))]].filter(p=>p[1]>0),
  texto:'━━ REGRAS (sistema) ━━\n'+(sys||'(nenhuma)')+'\n\n'+msgs.map(m=>'━━ '+(m.role==='user'?'VOCÊ':'IA')+' ━━\n'+m.content).join('\n\n'),real:null};
 r.total=r.partes.reduce((a,p)=>a+p[1],0);MED.unshift(r);if(MED.length>15)MED.pop();return r}
function anotarUso(j,tipo){try{let e=0,s=0;if(tipo==='gemini'){const u=j.usageMetadata||{};e=u.promptTokenCount;s=u.candidatesTokenCount}else if(tipo==='anthropic'){const u=j.usage||{};e=u.input_tokens;s=u.output_tokens}else{const u=j.usage||{};e=u.prompt_tokens;s=u.completion_tokens}if(e&&MED[0])MED[0].real={entrada:e,saida:s||0}}catch(x){}pintarMedidor()}
function pintarMedidor(){const b=U.$('#ia-med',el);if(!b)return;const r=MED[0];b.textContent=r?'📏 '+(r.real?r.real.entrada.toLocaleString('pt-BR')+' → '+r.real.saida.toLocaleString('pt-BR')+' tokens':'~'+r.total.toLocaleString('pt-BR')+' tokens'):'📏 medidor'}
function abrirMedidor(){let p=U.$('#ia-med-painel',el);if(!p)return;if(!p.hidden){p.hidden=true;return}p.hidden=false;
 const tot=MED.reduce((a,r)=>a+(r.real?r.real.entrada+r.real.saida:r.total),0);
 p.innerHTML='<div class="lin" style="justify-content:space-between"><b>📏 Quanto vai para a IA</b><button class="bt mini" data-medx>✕</button></div><p class="m" style="margin:2px 0 6px">Nesta sessão: ~'+tot.toLocaleString('pt-BR')+' tokens. "→" = o número REAL que a IA devolveu (entrada → resposta). 1 token ≈ 4 letras.</p>'+
  (MED.length?MED.map((r,i)=>'<div style="border-top:1px solid var(--l);padding:6px 0"><b>'+(r.real?r.real.entrada.toLocaleString('pt-BR')+' entrada → '+r.real.saida.toLocaleString('pt-BR')+' resposta':'~'+r.total.toLocaleString('pt-BR')+' tokens (estimado)')+'</b> <span class="m">'+r.quando.toLocaleTimeString('pt-BR')+' · '+U.esc(r.prov)+' · '+U.esc(r.modelo)+'</span><div class="m">'+r.partes.map(x=>U.esc(x[0])+': <b>~'+x[1].toLocaleString('pt-BR')+'</b>').join(' · ')+'</div><button class="bt mini" data-medver="'+i+'">👁 Ver exatamente o que foi</button></div>').join(''):'<p class="m">Mande uma mensagem e veja aqui.</p>')+
  '<p class="m">Para economizar: em ⚙️ ponha "projeto junto" em <b>nada</b> quando for só dúvida; desligue o 🧠 cérebro; use 🧹 Nova conversa quando mudar de assunto.</p>';
 p.onclick=e=>{if(e.target.closest('[data-medx]'))p.hidden=true;const v=e.target.closest('[data-medver]');if(v){const r=MED[+v.dataset.medver];const w=document.createElement('div');w.style.cssText='position:fixed;inset:0;z-index:90;background:var(--p);display:flex;flex-direction:column';w.innerHTML='<div class="lin" style="padding:8px;justify-content:space-between;border-bottom:1px solid var(--l)"><b>👁 O que foi para a IA (sem a chave)</b><button class="bt mini">✕</button></div><pre class="cod" style="flex:1;margin:0;max-height:none;border:0;border-radius:0"></pre>';w.querySelector('pre').textContent=r.texto;w.querySelector('button').onclick=()=>w.remove();document.body.appendChild(w)}}}
const chamar=(url,init)=>(U.noPC&&/^https:/.test(url)&&!/generativelanguage/.test(url))?fetch('/proxy/ia',Object.assign({},init,{headers:Object.assign({},init.headers||{},{'x-destino':url})})):fetch(url,init);
const GEMINI_FILA=['gemini-2.5-flash','gemini-flash-latest','gemini-2.5-flash-lite','gemini-2.0-flash'];
const ORDEM=['gemini','anthropic','groq','openrouter','deepseek','openai','monica'];
const revezar=()=>{try{return localStorage.getItem('upu-revezar')!=='0'}catch(e){return true}};
const trocavel=e=>/429|RESOURCE_EXHAUSTED|quota|limit|overloaded|503|500|502|504|404|NOT_FOUND|not found|Sem conexão|Failed to fetch|credit|billing|insufficient/i.test(String(e&&e.message)+' '+(e&&e.st||''));
async function perguntar(msgs,opt){
  opt=opt||{};const c=cfg();
  // tira mensagens de erro antigas (gastam e confundem a IA)
  msgs=msgs.filter(m=>!(m.role==='assistant'&&/^❌/.test(String(m.content))));while(msgs.length&&msgs[0].role!=='user')msgs.shift();
  const tentativas=[];const modeloEscolhido=(c.modelos[c.prov]||'').trim();
  if(c.prov==='gemini'){const f=[modeloEscolhido||PROV.gemini.modelo].concat(GEMINI_FILA);[...new Set(f)].forEach(m=>tentativas.push([c.prov,m]))}else tentativas.push([c.prov,'']);
  if(revezar())ORDEM.filter(p=>p!==c.prov&&(c.chaves[p]||'').trim()).forEach(p=>{if(p==='gemini')GEMINI_FILA.forEach(m=>tentativas.push([p,m]));else tentativas.push([p,''])});
  let ultimo;for(let i=0;i<tentativas.length;i++){const[pv,md]=tentativas[i];if(i>0&&!revezar()&&pv!==c.prov)break;
   try{const r=await perguntarUm(msgs,opt,pv,md);if(i>0)U.aviso('🔁 Respondeu com '+PROV[pv].nome+(md?' ('+md+')':'')+' — a primeira não deu: '+String(ultimo&&ultimo.message||'').slice(0,80),'ok',7000);return r}
   catch(e){ultimo=e;if(MED[0]&&!MED[0].real)MED.shift();pintarMedidor();if(opt.signal&&opt.signal.aborted)throw e;if(!trocavel(e))throw e}}
  throw ultimo}
async function perguntarUm(msgs,opt,provForce,modeloForce){
  opt=opt||{};
  const c=cfg(),pv=provForce||c.prov,P=PROV[pv]||PROV.groq;
  const chave=(c.chaves[pv]||'').trim();
  const modelo=(modeloForce||c.modelos[pv]||P.modelo).trim();
  if(!chave&&!P.semChave)throw new Error('Ponha a chave da '+P.nome+' nas configurações.');
  const sys=opt.regras!==undefined?opt.regras:(modoLivre?(c.regrasLivre||REGRAS_LIVRE):(c.regras||REGRAS_PADRAO));
  const mem=cerebrosAtivos();
  const sysFinal=sys+(mem?'\n\nMEMÓRIA DO USUÁRIO:\n'+mem:'');
  gasto+=(sysFinal+msgs.map(m=>m.content).join('')).length;medirPedido(P.nome,modelo,sysFinal,mem?'\n\nMEMÓRIA DO USUÁRIO:\n'+mem:'',msgs);pintarMedidor();
  let r,j;
  if(P.tipo==='gemini'){r=await fetch(P.base+'/models/'+encodeURIComponent(modelo)+':generateContent?key='+encodeURIComponent(chave),{method:'POST',headers:{'Content-Type':'application/json'},signal:opt.signal,body:JSON.stringify({systemInstruction:sysFinal?{parts:[{text:sysFinal}]}:undefined,contents:msgs.map(m=>({role:m.role==='assistant'?'model':'user',parts:[{text:m.content}]})),generationConfig:{maxOutputTokens:16000}})});j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error((j.error&&j.error.message)||'Gemini '+r.status),{st:r.status});anotarUso(j,'gemini');return((j.candidates||[])[0]||{}).content?j.candidates[0].content.parts.map(p=>p.text||'').join(''):''}
  if(P.tipo==='anthropic'){r=await chamar(P.base+'/messages',{method:'POST',signal:opt.signal,headers:{'Content-Type':'application/json','x-api-key':chave,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:modelo,max_tokens:16000,system:sysFinal||undefined,messages:msgs})});j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error((j.error&&j.error.message)||'Claude '+r.status),{st:r.status});anotarUso(j,'anthropic');return(j.content||[]).map(x=>x.text||'').join('')}
  r=await chamar(P.base+'/chat/completions',{method:'POST',signal:opt.signal,headers:Object.assign({'Content-Type':'application/json'},chave?{Authorization:'Bearer '+chave}:{}),body:JSON.stringify({model:modelo,messages:(sysFinal?[{role:'system',content:sysFinal}]:[]).concat(msgs)})}).catch(e=>{throw new Error('Sem conexão: '+e.message)});
  j=await r.json().catch(()=>({}));
  if(!r.ok)throw Object.assign(new Error((j.error&&(j.error.message||j.error))||P.nome+' '+r.status),{st:r.status});
  anotarUso(j,'openai');
  return((j.choices||[])[0]||{}).message?j.choices[0].message.content||'':'';
}
async function listarModelos(){
  const c=cfg(),P=PROV[c.prov],chave=(c.chaves[c.prov]||'').trim();
  if(P.tipo==='gemini'){const r=await fetch(P.base+'/models?key='+encodeURIComponent(chave));const j=await r.json();return(j.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')).map(m=>m.name.replace('models/',''))}
  if(P.tipo==='anthropic'){const r=await fetch(P.base+'/models',{headers:{'x-api-key':chave,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'}});const j=await r.json();return(j.data||[]).map(m=>m.id)}
  const r=await fetch(P.base+'/models',{headers:chave?{Authorization:'Bearer '+chave}:{}});const j=await r.json();return(j.data||j.models||[]).map(m=>m.id||m.name).filter(Boolean).sort();
}
const CONV_KEY='upu-conversas';const CEREBRO_KEY='upu-cerebro';
let conversas={},convAtual='',arquivosAnexos=[],modoLivre=false,cerebro=[];
async function carregarTudo(){try{const c=await U.ler(CONV_KEY);if(c&&typeof c==='object')conversas=c}catch(e){}try{const b=await U.ler(CEREBRO_KEY);if(Array.isArray(b))cerebro=b}catch(e){}}
U.ia=Object.assign(U.ia||{},{conversaAberta:()=>conversas[convAtual]});
async function salvarConversas(){try{await U.guardar(CONV_KEY,conversas)}catch(e){}}
async function salvarCerebro(){try{await U.guardar(CEREBRO_KEY,cerebro)}catch(e){}}
function novaConversa(){const id='c'+Date.now();conversas[id]={id,titulo:'Nova conversa',msgs:[],quando:Date.now(),livre:modoLivre};convAtual=id;arquivosAnexos=[];salvarConversas();return id}
function convAberta(){return conversas[convAtual]||(convAtual=novaConversa(),conversas[convAtual])}
function tituloAuto(msgs){const p=(msgs.find(m=>m.role==='user')||{}).content||'';return p.replace(/📎[\s\S]*$/,'').trim().slice(0,45)||'Conversa'}
function cerebrosAtivos(){return cerebro.filter(x=>x.ativo).map(x=>x.texto).filter(Boolean).join('\n')}
function contextoProj(){
  const c=cfg(),arqs=U.proj.arquivos;
  if(!Object.keys(arqs).length||c.visProj==='nada')return'';
  let txt='\n\n--- PROJETO: '+(U.proj.nome||'')+'---\n';
  const dec=new TextDecoder('utf-8',{fatal:false});
  if(c.visProj==='tudo'){
    Object.keys(arqs).filter(k=>U.ehCodigo(k)).slice(0,25).forEach(k=>{const v=typeof arqs[k]==='string'?arqs[k]:dec.decode(arqs[k]);txt+='📄 '+k+':\n```\n'+v.slice(0,3000)+'\n```\n\n'});
  }else if(c.visProj==='escolher'){
    (c.arqsVisiveis||[]).forEach(k=>{if(arqs[k]==null)return;const v=typeof arqs[k]==='string'?arqs[k]:dec.decode(arqs[k]);txt+='📄 '+k+':\n```\n'+v.slice(0,5000)+'\n```\n\n'});
  }
  return txt;
}
let reconhecendo=false,rec=null;
let gravador=null,maos=false;
const usarIAnaFala=()=>{try{return localStorage.getItem('upu-micia')==='1'}catch(e){return false}};
async function transcrever(blob){const ch=cfg().chaves||{};const g=(ch.groq||'').trim(),ge=(ch.gemini||'').trim();
 if(g){const f=new FormData();f.append('file',blob,'fala.webm');f.append('model','whisper-large-v3-turbo');f.append('language','pt');const r=await fetch('https://api.groq.com/openai/v1/audio/transcriptions',{method:'POST',headers:{Authorization:'Bearer '+g},body:f});const j=await r.json();if(!r.ok)throw new Error((j.error&&j.error.message)||r.status);return j.text||''}
 if(ge){const b64=await new Promise(ok=>{const fr=new FileReader();fr.onload=()=>ok(String(fr.result).split(',')[1]);fr.readAsDataURL(blob)});const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':ge},body:JSON.stringify({contents:[{role:'user',parts:[{inline_data:{mime_type:(blob.type||'audio/webm').split(';')[0],data:b64}},{text:'Transcreva exatamente esta fala em português. Responda só com o texto falado.'}]}]})});const j=await r.json();if(!r.ok)throw new Error((j.error&&j.error.message)||r.status);return(((j.candidates||[])[0]||{}).content||{parts:[]}).parts.map(p=>p.text||'').join('').trim()}
 throw new Error('para a IA entender a fala, salve uma chave Groq ou Gemini')}
async function gravarComIA(cb){if(gravador){gravador.stop();return}let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){return U.aviso('🎤 Sem permissão do microfone.','ruim')}
 const ped=[];gravador=new MediaRecorder(st);gravador.ondataavailable=e=>ped.push(e.data);const b=U.$('#ia-mic',el);if(b){b.classList.add('gravando');b.textContent='⏹'}
 gravador.onstop=async()=>{st.getTracks().forEach(t=>t.stop());gravador=null;if(b){b.classList.remove('gravando');b.textContent='🎤'}U.aviso('🎤 Entendendo a fala…','ok');try{cb(await transcrever(new Blob(ped,{type:(ped[0]&&ped[0].type)||'audio/webm'})))}catch(e){U.aviso('🎤 '+e.message,'ruim');maos=false;marcaMaos()}};
 gravador.start();U.aviso(maos?'🎤 Pode falar… (para sozinho quando você calar)':'🎤 Gravando… toque ⏹ quando terminar.','ok',4000);
 if(maos){const ctx=new(window.AudioContext||window.webkitAudioContext)(),an=ctx.createAnalyser(),buf=new Uint8Array(an.fftSize);ctx.createMediaStreamSource(st).connect(an);let calado=0,falou=false;const iv=setInterval(()=>{if(!gravador){clearInterval(iv);ctx.close();return}an.getByteTimeDomainData(buf);let m=0;for(const x of buf)m=Math.max(m,Math.abs(x-128));if(m>12){falou=true;calado=0}else calado+=200;if(falou&&calado>1600)gravador.stop()},200)}}
function marcaMaos(){const b=U.$('#ia-maos',el);if(b)b.classList.toggle('f',maos)}
function iniciarVoz(cb){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(window.speechSynthesis)window.speechSynthesis.cancel();if(!SR||usarIAnaFala())return gravarComIA(cb);if(reconhecendo){rec&&rec.stop();return}rec=new SR();rec.lang='pt-BR';rec.continuous=false;rec.interimResults=false;rec.onresult=e=>cb(e.results[0][0].transcript);rec.onerror=e=>{if(/network|not-allowed|service-not-allowed|audio-capture/.test(e.error)){try{localStorage.setItem('upu-micia','1')}catch(x){}U.aviso('🎤 O microfone deste lugar não funciona sozinho. Liguei "🎤 a IA entende a fala" — toque 🎤 de novo.','ruim',7000);maos=false;marcaMaos()}else if(e.error!=='no-speech'&&e.error!=='aborted')U.aviso('Voz: '+e.error,'ruim')};rec.onend=()=>{reconhecendo=false;const b=U.$('#ia-mic',el);if(b)b.classList.remove('gravando')};rec.start();reconhecendo=true;const b=U.$('#ia-mic',el);if(b)b.classList.add('gravando')}
function notaVoz(v){const n=(v.name+' '+v.voiceURI).toLowerCase();let s=0;if(/francisca/.test(n))s+=80;if(/francisco/.test(n))s+=60;if(/pt-br-x-pte/.test(n))s+=50;if(/natural|online|neural/.test(n))s+=30;if(/antonio|thalita/.test(n))s+=20;if(/br/i.test(v.lang))s+=10;return s}
function vozesPT(){return window.speechSynthesis?window.speechSynthesis.getVoices().filter(v=>/^pt/i.test(v.lang)).sort((a,b)=>notaVoz(b)-notaVoz(a)):[]}
function vozEscolhida(){const l=vozesPT(),n=(cfg().vozNome||'').replace(/^loc:.*/,'');return l.find(v=>v.name===n)||l[0]}
const VOZ_PY=U.VOZ_PY||'';
const LOCAIS=[['loc:pt-BR-FranciscoNeural','🗣 Francisco (terminal / programa do PC)'],['loc:pt-BR-FranciscaNeural','🗣 Francisca (terminal / programa do PC)'],['loc:pt-BR-AntonioNeural','🗣 Antonio (terminal / programa do PC)']];
let audioLocal=null;
async function vozLocalViva(){try{const r=await fetch('http://127.0.0.1:7790/ping',{signal:AbortSignal.timeout(2500)});return r.ok}catch(e){return false}}
async function falarLocal(txt,voz){const c=cfg(),vel=Math.round(((parseFloat(c.velVoz)||1)-1)*100);const partes=txt.match(/[^]{1,2500}(?:[.!?\n]|$)/g)||[txt];audioLocal=true;
 const pede=t=>fetch('http://127.0.0.1:7790/falar',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({texto:t,voz,velocidade:(vel>=0?'+':'')+vel+'%',tom:'+0Hz'})}).then(r=>{if(!r.ok)throw new Error('voz '+r.status);return r.blob()});
 let prox=pede(partes[0]);for(let i=0;i<partes.length;i++){const b=await prox;if(i+1<partes.length)prox=pede(partes[i+1]);if(!audioLocal)return;
  await new Promise(ok=>{const a=new Audio(URL.createObjectURL(b));audioLocal=a;a.onended=a.onerror=()=>{URL.revokeObjectURL(a.src);ok()};a.play().catch(ok)})}audioLocal=null}
function calarLocal(){if(audioLocal&&audioLocal.pause)try{audioLocal.pause()}catch(e){}audioLocal=null}
U.ligarVozTerminal=async()=>{if(await vozLocalViva())return U.aviso('🗣 A voz já está ligada.','ok');if(!U.termMandar)return U.aviso('Terminal não carregou.','ruim');
 const partes=VOZ_PY.match(/.{1,900}/g);let cmd='mkdir -p ~/sk && : > ~/sk/voz.b64';partes.forEach(p=>cmd+=' && printf %s \''+p+'\' >> ~/sk/voz.b64');
 cmd+=' && base64 -d ~/sk/voz.b64 > ~/sk/voz-francisco.py && rm ~/sk/voz.b64; command -v python >/dev/null || pkg install -y python; python -c "import edge_tts" 2>/dev/null || pip install edge-tts; (nohup python ~/sk/voz-francisco.py > ~/sk/voz.log 2>&1 &); sleep 4; tail -3 ~/sk/voz.log';
 U.termMandar(cmd);U.aviso('🗣 Ligando a voz pelo terminal… (a 1ª vez instala, pode demorar)','ok',6000)};
function falar(txt){const c=cfg();calarLocal();if(window.speechSynthesis)window.speechSynthesis.cancel();
 if(/^loc:/.test(c.vozNome||'')){const t=String(txt).replace(/```[\s\S]*?```/g,' (código na tela) ').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/https?:\/\/\S+/g,'link').replace(/[#*`_>|]/g,'').trim();if(!t)return Promise.resolve();
  return falarLocal(t,c.vozNome.slice(4)).catch(()=>{U.aviso('🗣 A voz do terminal não respondeu — usei a do aparelho. Ligue em ⚙️ → 🗣 Ligar a voz.','ruim',6000);return falarAparelho(txt,Object.assign({},c,{vozNome:''}))})}
 return falarAparelho(txt,c)}
function falarAparelho(txt,c){if(!window.speechSynthesis)return Promise.resolve();window.speechSynthesis.cancel();const limpo0=String(txt).replace(/```[\s\S]*?```/g,' (código na tela) ').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/https?:\/\/\S+/g,'link').replace(/[#*`_>|]/g,'').trim(),limpo=limpo0;if(!limpo)return Promise.resolve();const partes=limpo.match(/[^.!?\n]{1,220}[.!?\n]*/g)||[limpo];const v=vozEscolhida();let i=0;return new Promise(ok=>{const prox=()=>{if(i>=partes.length)return ok();const u=new SpeechSynthesisUtterance(partes[i++]);u.lang=v?v.lang:'pt-BR';if(v)u.voice=v;u.rate=parseFloat(c.velVoz)||1;u.onend=prox;u.onerror=()=>ok();window.speechSynthesis.speak(u)};prox()})}
function fmt(txt){
  txt=String(txt);const CX=[];
  txt=txt.replace(/```(\w*)\n?([\s\S]*?)```/g,(_,lang,code)=>{
    const l=lang||'código';
    const raw=code.trim();
    CX.push('<div class="cod-box"><div class="cod-topo"><span class="cod-lang">'+U.esc(l)+'</span><button class="cod-copiar" data-codigo="'+U.esc(raw).replace(/\n/g,'&#10;')+'">📋 Copiar</button><button class="cod-copiar cod-rasc" data-codigo="'+U.esc(raw).replace(/\n/g,'&#10;')+'" data-lang="'+U.esc(l)+'" title="Guardar este código no 📝 Rascunho">📝 Rascunho</button><button class="cod-copiar cod-term" data-codigo="'+U.esc(raw).replace(/\n/g,'&#10;')+'" title="Mandar para o terminal (sem IA)">▶ Terminal</button></div><pre><code>'+U.esc(raw)+'</code></pre></div>');return '\n\u0000'+(CX.length-1)+'\u0000\n';
  });
    const inl=t=>U.esc(t).replace(/`([^`\n]+)`/g,'<code class="inline-cod">$1</code>').replace(/\*\*([^*\n]+)\*\*/g,'<b>$1</b>').replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,!?:;]|$)/g,'$1<i>$2</i>').replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g,'$1<a href="$2" target="_blank" rel="noopener">$2</a>');
  const out=[];let lista=null,par=[];
  const fechaPar=()=>{if(par.length){out.push('<p class="ia-p">'+par.join('<br>')+'</p>');par=[]}};
  const fechaLista=()=>{if(lista){out.push('<'+lista.t+' class="ia-l">'+lista.i.map(x=>'<li>'+x+'</li>').join('')+'</'+lista.t+'>');lista=null}};
  txt.split('\n').forEach(l=>{let m;
   if(/^\u0000\d+\u0000$/.test(l.trim())){fechaPar();fechaLista();out.push(CX[+l.trim().slice(1,-1)]);return}
   if(!l.trim()){fechaPar();fechaLista();return}
   if((m=l.match(/^\s{0,3}(#{1,4})\s+(.*)$/))){fechaPar();fechaLista();out.push('<h4 class="ia-h">'+inl(m[2])+'</h4>');return}
   if((m=l.match(/^\s*[-*•]\s+(.*)$/))){fechaPar();if(!lista||lista.t!=='ul'){fechaLista();lista={t:'ul',i:[]}}lista.i.push(inl(m[1]));return}
   if((m=l.match(/^\s*\d+[.)]\s+(.*)$/))){fechaPar();if(!lista||lista.t!=='ol'){fechaLista();lista={t:'ol',i:[]}}lista.i.push(inl(m[1]));return}
   if((m=l.match(/^\s*>\s?(.*)$/))){fechaPar();fechaLista();out.push('<blockquote class="ia-q">'+inl(m[1])+'</blockquote>');return}
   fechaLista();par.push(inl(l))});
  fechaPar();fechaLista();
  return out.join('');
}
function exportarBackup(){const d={versao:'20/12-D',quando:new Date().toISOString(),conversas,cerebro};U.compartilhar('sk-backup-'+Date.now()+'.json',new Blob([JSON.stringify(d,null,2)],{type:'application/json;charset=utf-8'}),'application/json')}
function importarBackup(txt){try{const d=JSON.parse(txt);if(!d.conversas)throw new Error('arquivo inválido');if(!confirm('Importar? Conversas atuais serão mantidas.'))return;Object.assign(conversas,d.conversas);if(Array.isArray(d.cerebro))cerebro=[...cerebro,...d.cerebro.filter(n=>!cerebro.find(x=>x.id===n.id))];salvarConversas();salvarCerebro();U.aviso('✅ '+Object.keys(d.conversas).length+' conversa(s) importadas.','ok',5000);desenhar()}catch(e){U.aviso('❌ '+e.message,'ruim')}}
function baixarConv(id,formato){
  const cv=conversas[id];if(!cv)return;
  const nome=(cv.titulo.replace(/[^\w\s-]/g,'').trim().replace(/\s+/g,'-').slice(0,30)||'conversa')+'-'+id;
  if(formato==='md'){U.baixar(nome+'.md',['# '+cv.titulo,''].concat(cv.msgs.map(m=>(m.role==='user'?'**Você**':'**IA**')+':\n'+m.content)).join('\n\n'),'text/markdown;charset=utf-8')}
  else{const corpo=cv.msgs.map(m=>'<div class="'+(m.role==='user'?'eu':'ia')+'"><b>'+(m.role==='user'?'Você':'IA')+':</b><div>'+fmt(m.content)+'</div></div>').join('');U.baixar(nome+'.html',new Blob(['<!doctype html><html><head><meta charset="utf-8"><title>'+U.esc(cv.titulo)+'</title><style>body{font:15px system-ui;max-width:800px;margin:0 auto;padding:20px;background:#0f1318;color:#e8ebf0}.eu{background:#1e2530;border-radius:10px;padding:10px;margin:8px 0}.ia{background:#171c24;border-radius:10px;padding:10px;margin:8px 0}.cod-box{background:#0b0f14;border:1px solid #2b3341;border-radius:8px;margin:8px 0}.cod-topo{display:flex;justify-content:space-between;padding:4px 8px;border-bottom:1px solid #2b3341}.cod-lang{font-size:12px;color:#9aa3b3}.cod-copiar{background:#1e2530;border:1px solid #2b3341;color:#e8ebf0;padding:3px 8px;border-radius:6px;cursor:pointer;font-size:12px}pre{padding:10px;overflow:auto;margin:0}code{font:12px Consolas,monospace}.inline-cod{background:#1e2530;padding:1px 5px;border-radius:4px;font:12px Consolas,monospace}</style></head><body><h1>'+U.esc(cv.titulo)+'</h1>'+corpo+'<script>document.querySelectorAll(".cod-copiar").forEach(b=>b.onclick=()=>{navigator.clipboard.writeText(b.dataset.codigo).then(()=>{b.textContent="✅";setTimeout(()=>b.textContent="📋 Copiar",2000)})});<\/script></body></html>'],{type:'text/html;charset=utf-8'}),'text/html')}
}
let el,abaCfg=false;
function desenhar(){
  const c=cfg(),P=PROV[c.prov]||PROV.groq;
  const ids=Object.keys(conversas).sort((a,b)=>conversas[b].quando-conversas[a].quando);
  el.innerHTML=
  '<div class="c"><div class="lin"><h2 style="margin:0">🤖 IA</h2><span class="cresce"></span>'+
  '<button class="bt mini'+(modoLivre?' ok':'')+'" id="ia-livre">💬 '+(modoLivre?'Livre ✓':'Livre')+'</button>'+
  '<button class="bt mini" id="ia-ollama" title="Liga o Ollama (IA grátis no aparelho) e passa a usar ele">🦙</button><button class="bt mini" id="ia-nuvem" title="Backup de tudo, no aparelho ou no GitHub">☁️</button>'+
  '<button class="bt mini" id="ia-cfg-btn">⚙️'+(abaCfg?' ▲':' ▼')+'</button></div>'+
  (abaCfg?
  '<div style="margin-top:12px">'+
  '<h3 style="margin-top:0">🔑 Chave</h3>'+
  '<div class="lin"><input id="ia-chave-input" type="password" placeholder="Cole a chave — detecta a IA sozinho" autocomplete="off" style="flex:1;min-width:180px" value="'+U.esc(c.chaves[c.prov]||'')+'"><button class="bt f" id="ia-detectar">🔍 Detectar</button></div>'+
  '<div id="ia-det-st" class="m" style="margin-top:4px"></div>'+
  '<div class="lin" style="margin-top:8px"><label>IA: <select id="ia-prov">'+Object.keys(PROV).map(k=>'<option value="'+k+'"'+(k===c.prov?' selected':'')+'>'+PROV[k].nome+'</option>').join('')+'</select></label>'+
  (P.semChave?'<span class="m">sem chave — porta 11434</span>':'')+
  '</div>'+
  '<div class="lin" style="margin-top:8px"><input id="ia-modelo" list="ia-lista" placeholder="modelo (vazio=padrão: '+U.esc(P.modelo)+')" value="'+U.esc(c.modelos[c.prov]||'')+'" style="flex:1;min-width:150px"><datalist id="ia-lista"></datalist><button class="bt" id="ia-modelos">🔄</button></div>'+
  '<p class="m">~'+Math.round(gasto/4).toLocaleString('pt-BR')+' tokens nesta sessão.</p>'+
  '<h3>🔊 Voz</h3>'+
  '<div class="lin"><label class="m">Vel <input type="range" id="ia-vel" min="0.5" max="2" step="0.1" value="'+U.esc(c.velVoz||1)+'" style="width:80px"></label><span id="ia-vel-val" class="m">'+(c.velVoz||1)+'x</span>'+
  '<label class="m">Voz <select id="ia-voz-sel" style="max-width:180px"><option>Padrão</option></select></label></div>'+
  '<div class="lin" style="margin-top:6px"><button class="bt mini" id="ia-liga-voz" title="Instala (1ª vez) e liga a voz Francisco no Termux">🗣 Ligar a voz pelo terminal</button><span class="m" id="ia-voz-st"></span></div><p class="m" style="margin:4px 0 0">🗣 = a voz Francisco do AI Studio. No programa do PC já vem ligada; no celular toque "🗣 Ligar a voz pelo terminal".</p>'+
  '<label class="m" style="display:flex;gap:6px;align-items:center;margin-top:6px"><input type="checkbox" id="ia-micia" style="width:auto"'+(usarIAnaFala()?' checked':'')+'>🎤 A IA entende a fala (para quando o microfone do aparelho não funciona, ex.: no programa do PC ou no APK). Usa a chave Groq (grátis) ou Gemini.</label>'+
  '<h3>👁 Projeto para a IA</h3>'+
  '<div class="lin">'+
  '<label><input type="radio" name="vis" value="nada"'+(c.visProj==='nada'?' checked':'')+'>🚫 Nada</label>'+
  '<label><input type="radio" name="vis" value="tudo"'+(c.visProj==='tudo'?' checked':'')+'>📂 Tudo</label>'+
  '<label><input type="radio" name="vis" value="escolher"'+(c.visProj==='escolher'?' checked':'')+'>🔍 Escolher</label>'+
  '</div>'+
  (c.visProj==='escolher'&&Object.keys(U.proj.arquivos).length?
  '<div class="lista" style="max-height:160px;margin-top:6px">'+Object.keys(U.proj.arquivos).filter(k=>U.ehCodigo(k)).map(k=>'<div class="it"><label style="flex:1;cursor:pointer;display:flex;gap:6px"><input type="checkbox" data-arqvis="'+U.esc(k)+'"'+((c.arqsVisiveis||[]).includes(k)?' checked':'')+'>'+U.esc(k)+'</label></div>').join('')+'</div>':
  '<div class="m">'+(c.visProj==='tudo'?'Todos os arquivos vão junto.':!Object.keys(U.proj.arquivos).length?'Nenhum projeto importado.':'Nenhum arquivo vai junto.')+'</div>')+
  '<details style="margin-top:10px"><summary><b>📜 Regras de código</b></summary><textarea id="ia-regras" style="min-height:100px;margin-top:6px">'+U.esc(c.regras)+'</textarea><div class="lin"><button class="bt" id="ia-regras-ok">💾</button><button class="bt" id="ia-regras-volta">↩ Padrão</button></div></details>'+
  '<h3>💾 Backup</h3><div class="lin"><button class="bt mini" id="ia-exp">📤 Exportar</button><label class="bt mini" style="cursor:pointer">📥 Importar<input type="file" id="ia-imp-f" accept=".json" hidden></label></div>'+
  '</div>':'')+
  '</div>'+
  '<div class="c"><div class="lin"><h2 style="margin:0">🧠 Mini Cérebro</h2><span class="cresce"></span><button class="bt mini" id="cb-add">+</button></div>'+
  '<div class="m">Marcado = a IA lembra em toda conversa.</div>'+
  '<div id="cb-lista" style="margin-top:6px">'+
  (cerebro.length?cerebro.map((x,i)=>'<div class="cerebro-item"><input type="checkbox" data-cbi="'+i+'"'+(x.ativo?' checked':'')+' style="margin-top:6px;flex-shrink:0"><textarea data-cbt="'+i+'" style="flex:1;min-height:38px">'+U.esc(x.texto)+'</textarea><button class="bt mini" data-cbd="'+i+'" style="color:var(--ruim);flex-shrink:0">🗑</button></div>').join(''):'<div class="m">Nenhuma memória.</div>')+
  '</div></div>'+
  '<div class="c"><div class="lin"><h2 style="margin:0">💬 Conversas</h2><span class="cresce"></span><button class="bt f mini" id="ia-nova">✏️ Nova</button></div>'+
  (ids.length?'<div style="margin-top:8px">'+ids.slice(0,15).map(id=>{const cv=conversas[id];return'<div class="conv-item'+(id===convAtual?' on':'')+'" data-cid="'+id+'"><span>'+(cv.livre?'💬 ':'')+U.esc(cv.titulo)+'</span><span class="tag">'+cv.msgs.filter(m=>m.role==='user').length+'</span><button class="bt mini" data-dl-md="'+id+'" style="padding:3px 6px">📄</button><button class="bt mini" data-dl-html="'+id+'" style="padding:3px 6px">🌐</button><button class="bt mini" data-del="'+id+'" style="color:var(--ruim);padding:3px 6px">🗑</button></div>'}).join('')+'</div>':'<div class="m" style="margin-top:6px">Nenhuma conversa.</div>')+
  '</div>'+
  '<div class="c"><div class="lin" style="margin-bottom:8px"><h2 style="margin:0;flex:1">'+U.esc(convAberta().titulo)+(convAberta().livre?' 💬':'')+'</h2></div>'+
  '<div id="ia-anexos" style="margin-bottom:6px"></div>'+
  '<div class="lin" style="margin-bottom:8px">'+
  (Object.keys(U.proj.arquivos).length?'<button class="bt mini" id="ia-add-arq">📎 Anexar</button>':'')+
  '<button class="bt mini" id="ia-cop-conv">📋 Copiar</button>'+
  '<button class="bt mini" id="ia-lim">🧽 Limpar</button>'+
  '</div>'+
  '<div id="ia-log"></div>'+
  '<div class="lin" style="margin-top:8px;flex-wrap:nowrap;gap:6px">'+
  '<button class="mic-btn" id="ia-mic">🎤</button>'+
  '<textarea id="ia-in" placeholder="Escreva ou fale (🎤). Enter envia, Shift+Enter pula linha." style="min-height:60px;flex:1"></textarea>'+
  '</div>'+
  '<div class="lin" style="margin-top:6px"><button class="bt mini" id="ia-med" title="Quanto vai para a IA">📏 medidor</button><button class="bt mini" id="ia-rasc" title="Montar uma versão nova, arquivo por arquivo">📝 Rascunho</button><label class="m" style="display:flex;gap:4px;align-items:center"><input type="checkbox" id="ia-rev" style="width:auto"'+(revezar()?' checked':'')+'>🔁 revezar se falhar</label></div><div id="ia-med-painel" class="card" hidden style="margin:6px 0;max-height:50vh;overflow:auto"></div>'+
  '<div class="lin" style="margin-top:6px"><button class="bt f" id="ia-env">➤ Mandar</button><button class="bt" id="ia-maos" title="Conversa por voz: você fala, ela responde falando e escuta de novo">🙌 Conversar falando</button><button class="bt" id="ia-ler" title="Ler as respostas em voz alta">🔇</button><button class="bt" id="ia-parar-voz" title="Calar agora">⏹ Calar</button><span id="ia-st" class="m"></span></div>'+
  '</div>';
  const $=s=>U.$(s,el);
  pintarLog();pintarAnexos();
  $('#ia-nuvem').onclick=()=>U.nuvem&&U.nuvem.abrir();
  $('#ia-ollama').onclick=async()=>{const c=cfg();const vivo=async()=>{try{return(await fetch('http://127.0.0.1:11434/api/tags',{signal:AbortSignal.timeout(2500)})).ok}catch(e){return false}};
    if(c.prov==='ollama'){if(!confirm('Voltar para a IA de antes (com chave)?'))return;c.prov=c.provAntes||'gemini';salvarCfg(c);desenhar();return U.aviso('🔁 Voltei para '+(PROV[c.prov]||{}).nome,'ok')}
    if(!(await vivo())){if(!U.termMandar)return U.aviso('Ligue o terminal primeiro.','ruim');U.termMandar('command -v ollama >/dev/null || pkg install -y ollama; (nohup ollama serve > ~/sk/ollama.log 2>&1 &); sleep 4; ollama list || echo "baixe um modelo: ollama pull llama3.2"');U.aviso('🦙 Ligando o Ollama no terminal… (1ª vez instala). Depois toque 🦙 de novo.','ok',8000);return}
    c.provAntes=c.prov;c.prov='ollama';salvarCfg(c);desenhar();U.aviso('🦙 Usando o Ollama (grátis, no aparelho). Toque 🦙 de novo para voltar.','ok',6000)};
  $('#ia-livre').onclick=()=>{modoLivre=!modoLivre;convAberta().livre=modoLivre;desenhar()};
  $('#ia-cfg-btn').onclick=()=>{abaCfg=!abaCfg;desenhar()};
  if(abaCfg){
    $('#ia-detectar').onclick=async()=>{
      const chave=$('#ia-chave-input').value.trim();
      if(!chave)return U.aviso('Cole a chave primeiro.','ruim');
      const st=$('#ia-det-st');
      const prov=detectarProv(chave);
      if(prov){
        const c2=cfg();c2.prov=prov;c2.chaves[prov]=chave;salvarCfg(c2);
        st.textContent='✅ Detectado: '+PROV[prov].nome+'. Buscando modelos…';
        try{const lista=await listarModelos();st.textContent='✅ '+PROV[prov].nome+' — '+lista.length+' modelo(s).';const dl=$('#ia-lista');if(dl)dl.innerHTML=lista.map(m=>'<option value="'+U.esc(m)+'">').join('');setTimeout(desenhar,400)}catch(e){st.textContent='✅ '+PROV[prov].nome+' (modelos: '+e.message+')';setTimeout(desenhar,400)}
      }else{
        st.textContent='🔍 Testando provedores…';
        let achou=false;
        for(const[k,p]of Object.entries(PROV)){if(p.semChave)continue;try{const c2=cfg();c2.prov=k;c2.chaves[k]=chave;salvarCfg(c2);const lista=await listarModelos();if(lista.length){st.textContent='✅ Funcionou como '+p.nome+'! '+lista.length+' modelo(s).';achou=true;setTimeout(desenhar,400);break}}catch(e){}}
        if(!achou){const c2=cfg();c2.chaves[c2.prov]=chave;salvarCfg(c2);st.textContent='⚠️ Não detectei. Chave salva para '+PROV[c2.prov].nome+'. Escolha a IA manualmente.'}
      }
    };
    $('#ia-prov').onchange=e=>{const c2=cfg();c2.prov=e.target.value;salvarCfg(c2);desenhar()};
    $('#ia-modelo').onchange=()=>{const c2=cfg();c2.modelos[c2.prov]=$('#ia-modelo').value.trim();salvarCfg(c2)};
    $('#ia-modelos').onclick=async()=>{const ch=$('#ia-chave-input');if(ch){const c2=cfg();c2.chaves[c2.prov]=ch.value.trim();salvarCfg(c2)}try{const l=await listarModelos();const dl=$('#ia-lista');if(dl)dl.innerHTML=l.map(m=>'<option value="'+U.esc(m)+'">').join('');U.aviso(l.length+' modelo(s).','ok')}catch(e){U.aviso(''+e.message,'ruim')}};
    const velEl=$('#ia-vel');if(velEl)velEl.oninput=()=>{const c2=cfg();c2.velVoz=velEl.value;salvarCfg(c2);const vv=$('#ia-vel-val');if(vv)vv.textContent=velEl.value+'x'};
    const lv=$('#ia-liga-voz');if(lv){lv.onclick=()=>U.ligarVozTerminal();vozLocalViva().then(v=>{const e=$('#ia-voz-st');if(e)e.textContent=v?' ✅ ligada':' desligada'})}
    const vs=$('#ia-voz-sel');if(vs){const preencher=()=>{const vozes=vozesPT(),e=vozEscolhida(),nome=cfg().vozNome||'';vs.innerHTML=LOCAIS.map(([v,n])=>'<option value="'+v+'"'+(nome===v?' selected':'')+'>'+n+'</option>').join('')+(vozes.length?vozes.map(v=>'<option value="'+U.esc(v.name)+'"'+(!/^loc:/.test(nome)&&e&&v.name===e.name?' selected':'')+'>📱 '+U.esc(v.name)+'</option>').join(''):'<option value="">(sem voz em português neste aparelho)</option>');vs.onchange=()=>{const c2=cfg();c2.vozNome=vs.value;salvarCfg(c2);falar('Olá, esta é a voz que vai ler as respostas.')}};preencher();if(window.speechSynthesis)window.speechSynthesis.onvoiceschanged=preencher}
    U.$$('[name=vis]',el).forEach(r=>r.onchange=()=>{const c2=cfg();c2.visProj=r.value;salvarCfg(c2);desenhar()});
    U.$$('[data-arqvis]',el).forEach(cb=>cb.onchange=()=>{const c2=cfg();c2.arqsVisiveis=c2.arqsVisiveis||[];if(cb.checked){if(!c2.arqsVisiveis.includes(cb.dataset.arqvis))c2.arqsVisiveis.push(cb.dataset.arqvis)}else c2.arqsVisiveis=c2.arqsVisiveis.filter(x=>x!==cb.dataset.arqvis);salvarCfg(c2)});
    $('#ia-regras-ok').onclick=()=>{const c2=cfg();c2.regras=$('#ia-regras').value;salvarCfg(c2);U.aviso('📜 Guardado.','ok')};
    $('#ia-regras-volta').onclick=()=>{if(!confirm('Voltar ao padrão?'))return;const c2=cfg();c2.regras=REGRAS_PADRAO;salvarCfg(c2);desenhar()};
    $('#ia-exp').onclick=()=>U.nuvem?U.nuvem.abrir():exportarBackup();
    $('#ia-imp-f').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=ev=>importarBackup(ev.target.result);r.readAsText(f,'utf-8');e.target.value=''};
  }
  $('#cb-add').onclick=()=>{cerebro.push({id:'b'+Date.now(),texto:'',ativo:true});salvarCerebro();desenhar()};
  U.$$('[data-cbi]',el).forEach(cb=>cb.onchange=()=>{cerebro[+cb.dataset.cbi].ativo=cb.checked;salvarCerebro()});
  U.$$('[data-cbt]',el).forEach(ta=>ta.oninput=()=>{cerebro[+ta.dataset.cbt].texto=ta.value;salvarCerebro()});
  U.$$('[data-cbd]',el).forEach(b=>b.onclick=()=>{cerebro.splice(+b.dataset.cbd,1);salvarCerebro();desenhar()});
  $('#ia-nova').onclick=()=>{novaConversa();modoLivre=false;desenhar()};
  el.addEventListener('click',e=>{
    const ci=e.target.closest('[data-cid]');
    if(ci&&!e.target.dataset.del&&!e.target.dataset.dlMd&&!e.target.dataset.dlHtml){convAtual=ci.dataset.cid;modoLivre=!!(conversas[convAtual]||{}).livre;arquivosAnexos=[];desenhar();return}
    if(e.target.dataset.del){if(!confirm('Apagar?'))return;delete conversas[e.target.dataset.del];if(convAtual===e.target.dataset.del)convAtual='';salvarConversas();desenhar();return}
    if(e.target.dataset.dlMd){baixarConv(e.target.dataset.dlMd,'md');return}
    if(e.target.dataset.dlHtml){baixarConv(e.target.dataset.dlHtml,'html');return}
    const cr=e.target.closest('.cod-rasc');if(cr){if(U.rascunho)U.rascunho.guardarDaIA(cr.dataset.codigo,cr.dataset.lang);return}const ct=e.target.closest('.cod-term');if(ct){if(U.termMandar)U.termMandar(ct.dataset.codigo);return}const cb=e.target.closest('.cod-copiar');if(cb){U.copiar(cb.dataset.codigo).then(ok=>{if(ok){cb.textContent='✅';setTimeout(()=>cb.textContent='📋 Copiar',2000)}else U.aviso('Não deixou copiar.','ruim')});return}
    const fb=e.target.closest('[data-falar]');if(fb){falar(fb.dataset.falar);return}
  });
  const ba=$('#ia-add-arq');if(ba)ba.onclick=()=>{const ks=Object.keys(U.proj.arquivos).filter(k=>U.ehCodigo(k));if(!ks.length)return U.aviso('Nenhum arquivo de código.','ruim');const k=prompt('Arquivo para anexar:\n'+ks.slice(0,20).join('\n'));if(!k||U.proj.arquivos[k]==null)return U.aviso('Não encontrado.','ruim');if(arquivosAnexos.find(a=>a.caminho===k))return U.aviso('Já anexado.','av');arquivosAnexos.push({nome:k.split('/').pop(),caminho:k,texto:U.proj.arquivos[k]});pintarAnexos()};
  $('#ia-cop-conv').onclick=async()=>{const cv=convAberta();U.aviso((await U.copiar(cv.msgs.map(m=>(m.role==='user'?'Você':'IA')+': '+m.content).join('\n\n')))?'📋 Copiado.':'Não deixou copiar.')};
  $('#ia-lim').onclick=()=>{if(!confirm('Limpar conversa?'))return;convAberta().msgs=[];salvarConversas();pintarLog()};
  const rb=$('#ia-rasc');if(rb&&U.rascunho){rb.onclick=()=>U.rascunho.abrir();U.rascunho.botao(rb)}const md=$('#ia-med');if(md){md.onclick=abrirMedidor;pintarMedidor()}const rv=$('#ia-rev');if(rv)rv.onchange=()=>{try{localStorage.setItem('upu-revezar',rv.checked?'1':'0')}catch(e){}U.aviso(rv.checked?'🔁 Se uma IA falhar, tento a próxima que tem chave (Gemini troca de modelo primeiro).':'Sem revezamento.','ok')};
  $('#ia-mic').onclick=()=>iniciarVoz(t=>{const inp=$('#ia-in');if(inp)inp.value=(inp.value?inp.value+' ':'')+t;if(maos&&t.trim())enviar()});
  const lerSempre=()=>{try{return localStorage.getItem('upu-ler')==='1'}catch(e){return false}};
  const marcaLer=()=>{const b=$('#ia-ler');if(b){b.textContent=lerSempre()?'🔊 Lendo':'🔇';b.classList.toggle('f',lerSempre())}};marcaLer();marcaMaos();
  $('#ia-ler').onclick=()=>{try{localStorage.setItem('upu-ler',lerSempre()?'0':'1')}catch(e){}marcaLer();if(!lerSempre()&&window.speechSynthesis)speechSynthesis.cancel();U.aviso(lerSempre()?'🔊 Vou ler as respostas em voz alta.':'🔇 Não vou ler.','ok')};
  $('#ia-maos').onclick=()=>{maos=!maos;marcaMaos();if(maos){U.aviso('🙌 Fale. Ela responde falando e escuta de novo. Toque 🙌 para parar.','ok',5000);$('#ia-mic').click()}else{if(window.speechSynthesis)speechSynthesis.cancel();try{rec&&rec.stop()}catch(e){}if(gravador)gravador.stop()}};
  const mi=$('#ia-micia');if(mi)mi.onchange=()=>{try{localStorage.setItem('upu-micia',mi.checked?'1':'0')}catch(e){}};
  $('#ia-parar-voz').onclick=()=>{calarLocal();if(window.speechSynthesis)window.speechSynthesis.cancel()};
  $('#ia-in').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();enviar()}});
  $('#ia-env').onclick=enviar;
}
U.anexar=(nome,texto)=>{arquivosAnexos.push({nome,caminho:nome,texto});pintarAnexos()};
U.escreverNaCaixa=t=>{const i=U.$('#ia-in',el);if(i){i.value=t;i.focus()}};
function pintarAnexos(){const el2=U.$('#ia-anexos',el);if(!el2)return;if(!arquivosAnexos.length){el2.innerHTML='';return}el2.innerHTML='<div class="m">📎</div>'+arquivosAnexos.map((a,i)=>'<span class="arq-chip">'+U.esc(a.nome)+'<button data-ri="'+i+'">×</button></span>').join('');el2.onclick=e=>{const b=e.target.closest('[data-ri]');if(!b)return;arquivosAnexos.splice(+b.dataset.ri,1);pintarAnexos()}}
function pintarLog(){const log=U.$('#ia-log',el);if(!log)return;const msgs=convAberta().msgs;if(!msgs.length){log.innerHTML='<div class="m" style="text-align:center;padding:20px">Nenhuma mensagem.<br>Escreva ou toque em 🎤.</div>';return}log.innerHTML=msgs.map(m=>'<div class="msg '+(m.role==='user'?'eu':'ia')+'">'+( m.role==='user'?'<div>'+U.esc(m.content).replace(/\n/g,'<br>')+'</div>':fmt(m.content))+'<div class="msg-hora">'+(m.hora?new Date(m.hora).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'')+( m.role==='assistant'?'&nbsp;<button class="bt mini" data-falar="'+U.esc(m.content.slice(0,600))+'" style="padding:2px 6px;font-size:11px">🔊</button>':'')+'</div></div>').join('');log.scrollTop=log.scrollHeight}
async function enviar(){const inp=U.$('#ia-in',el);if(!inp)return;const txt=inp.value.trim();if(!txt)return;inp.value='';const cv=convAberta();let conteudo=txt;if(arquivosAnexos.length){conteudo+='\n\n'+arquivosAnexos.map(a=>'📎 '+a.caminho+':\n```\n'+a.texto.slice(0,8000)+'\n```').join('\n\n');arquivosAnexos=[];pintarAnexos()}const ctx=contextoProj();if(ctx)conteudo+=ctx;if(U.termAuto&&U.termAuto()){const nv=U.termNovo();if(nv.trim())conteudo+='\n\n⌨️ Terminal (o que apareceu desde a última mensagem):\n```\n'+nv.slice(-3000)+'\n```'}cv.msgs.push({role:'user',content:conteudo,hora:Date.now()});if(cv.msgs.length===1)cv.titulo=tituloAuto(cv.msgs);cv.quando=Date.now();pintarLog();const st=U.$('#ia-st',el),btn=U.$('#ia-env',el);if(st)st.textContent='⏳';if(btn)btn.disabled=true;try{const resp=await perguntar(cv.msgs.slice(-10).map(m=>({role:m.role,content:m.content})));cv.msgs.push({role:'assistant',content:resp,hora:Date.now()})}catch(e){cv.msgs.push({role:'assistant',content:'❌ '+e.message,hora:Date.now()})}if(st)st.textContent='';if(btn)btn.disabled=false;salvarConversas();pintarLog();const ult=cv.msgs[cv.msgs.length-1];let ler=false;try{ler=localStorage.getItem('upu-ler')==='1'}catch(e){}if(ult&&!/^❌/.test(ult.content)&&(ler||maos)){await falar(ult.content)}else if(ult&&/^❌/.test(ult.content)){maos=false;marcaMaos()}if(maos){const b=U.$('#ia-mic',el);if(b)setTimeout(()=>b.click(),400)}}
U.ia={conversaAberta:()=>conversas[convAtual],montar(e){el=e;carregarTudo().then(()=>{if(!convAtual||!conversas[convAtual])novaConversa();desenhar()});U.on('ia-arquivo',k=>{if(U.proj.arquivos[k]==null)return;if(!convAtual||!conversas[convAtual])novaConversa();arquivosAnexos=[{nome:k.split('/').pop(),caminho:k,texto:U.proj.arquivos[k]}];desenhar()})},perguntar,cfg,PROV,REGRAS_PADRAO};
})(window.U);
