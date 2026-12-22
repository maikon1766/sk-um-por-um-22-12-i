/* 30-fatiar */
(function(U){'use strict';
function fatiar(texto,max){max=max||12000;if(texto.length<=max)return[texto];const linhas=texto.split('\n'),partes=[];let atual=[],tam=0;for(const l of linhas){const bom=/^(export\s|function\s|const\s+\w+\s*=\s*(\(|async|function)|class\s|\/\/\s*[-=]{3,})/.test(l);if(tam+l.length+1>max&&atual.length&&(bom||tam>max*1.25)){partes.push(atual.join('\n'));atual=[];tam=0}atual.push(l);tam+=l.length+1}if(atual.length)partes.push(atual.join('\n'));return partes}
U.fatiar=fatiar;
})(window.U);
