(function(){try{if(localStorage.getItem('fv-cookies'))return;}catch(e){}
var base=location.pathname.indexOf('/artigos/')>-1?'../':'';
var d=document.createElement('div');d.className='cookie-bar';d.setAttribute('role','region');d.setAttribute('aria-label','Aviso de cookies');
d.innerHTML='<p>Usamos cookies para melhorar sua experiência, medir audiência e personalizar publicidade. Ao continuar, você concorda com nossa <a href="'+base+'privacidade.html">Política de Privacidade</a>.</p><div class="cookie-actions"><button type="button" class="cookie-accept">Aceito</button><button type="button" class="cookie-reject">Recusar</button></div>';
function choose(v){try{localStorage.setItem('fv-cookies',v);}catch(e){} d.remove();}
document.addEventListener('DOMContentLoaded',function(){document.body.appendChild(d);d.querySelector('.cookie-accept').onclick=function(){choose('aceito');};d.querySelector('.cookie-reject').onclick=function(){choose('recusado');};});
})();
