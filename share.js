(function(){
  var ar = document.documentElement.lang === 'ar';
  var T = ar ? {share:'شارك الأداة', wa:'واتساب', x:'إكس', fb:'فيسبوك', copy:'انسخ اللينك', done:'تم نسخ اللينك', more:'مشاركة'}
              : {share:'Share this tool', wa:'WhatsApp', x:'X', fb:'Facebook', copy:'Copy link', done:'Link copied', more:'Share'};
  function ready(fn){ if(document.readyState!=='loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function(){
    if(!document.querySelector('meta[name="pl-tool"]')) return;
    var host = document.querySelector('.pagehead') || document.querySelector('main .wrap') || document.querySelector('main');
    if(!host || document.getElementById('pl-share')) return;
    var title = document.title, url = location.href.split('#')[0].split('?')[0];
    var box = document.createElement('div'); box.id='pl-share'; box.className='pl-share';
    var btn = document.createElement('button'); btn.type='button'; btn.className='pl-share-btn'; btn.textContent = T.share;
    var menu = document.createElement('div'); menu.className='pl-share-menu'; menu.hidden = true;
    function link(href, label){ var a=document.createElement('a'); a.href=href; a.target='_blank'; a.rel='noopener'; a.textContent=label; return a; }
    menu.appendChild(link('https://wa.me/?text='+encodeURIComponent(title+' '+url), T.wa));
    menu.appendChild(link('https://x.com/intent/tweet?text='+encodeURIComponent(title)+'&url='+encodeURIComponent(url), T.x));
    menu.appendChild(link('https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(url), T.fb));
    var cbtn = document.createElement('button'); cbtn.type='button'; cbtn.className='pl-share-copy'; cbtn.textContent = T.copy;
    cbtn.onclick = function(){
      var done = function(){ cbtn.textContent = T.done; setTimeout(function(){ cbtn.textContent = T.copy; }, 1800); };
      if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(url).then(done, function(){ prompt(T.copy, url); }); }
      else { prompt(T.copy, url); }
    };
    menu.appendChild(cbtn);
    btn.onclick = function(){
      if(navigator.share && !menu.dataset.opened){ navigator.share({title:title, url:url}).catch(function(){ menu.hidden=false; menu.dataset.opened='1'; }); return; }
      menu.hidden = !menu.hidden;
    };
    box.appendChild(btn); box.appendChild(menu); host.appendChild(box);
  });
})();