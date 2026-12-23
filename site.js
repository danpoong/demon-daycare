(function(){
  var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  // class photo: nap / no nap
  var ph=document.getElementById('photo'),r=document.getElementById('nap');
  var sd=ph.querySelector('.s-day'),sk=ph.querySelector('.s-dusk');
  function set(v){ph.style.setProperty('--x',v+'%');sd.style.opacity=v<30?0:1;sk.style.opacity=v>74?0:1}
  r.addEventListener('input',function(){ph.classList.add('used');set(+r.value)});
  set(+r.value);
  if(!calm){
    var t0=null,stop=false;r.addEventListener('pointerdown',function(){stop=true});r.addEventListener('keydown',function(){stop=true});
    var go=function(t){if(stop)return;if(t0===null)t0=t;var k=(t-t0)/2600;if(k>=1){r.value=56;set(56);return}
      var v=100-44*(1-Math.pow(1-k,3))+Math.sin(k*Math.PI*2)*-7*(1-k);r.value=v;set(v);requestAnimationFrame(go)};
    r.value=100;set(100);setTimeout(function(){requestAnimationFrame(go)},700);
  } else {r.value=56;set(56)}

  // crayon lines draw themselves in
  var marks=[].slice.call(document.querySelectorAll('.dood'));
  function draw(svg){
    var ps=[].slice.call(svg.querySelectorAll('path')),d=0;
    ps.forEach(function(p){var L=p.getTotalLength(),ms=Math.max(160,L*.95);
      p.animate([{strokeDasharray:'0 '+(L+60),visibility:'visible'},{strokeDasharray:L+' '+(L+60),visibility:'visible'}],{duration:ms,delay:d,easing:'ease-in-out',fill:'backwards'}).onfinish=function(){p.style.visibility='visible'};
      d+=ms*.8});
    ps.forEach(function(p){p.style.visibility=''});
  }
  if(!calm&&'IntersectionObserver' in window){
    marks.forEach(function(s){s.querySelectorAll('path').forEach(function(p){p.style.visibility='hidden'})});
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.unobserve(e.target);var late=e.target.classList.contains('hug')?620:0;setTimeout(function(){draw(e.target)},late)}})},{threshold:.4});
    marks.forEach(function(s){io.observe(s)});
  }

  // trailer
  var film=document.getElementById('film'),play=document.getElementById('play');
  film.controls=false;
  play.addEventListener('click',function(){play.hidden=true;film.controls=true;film.play();film.focus()});
  film.addEventListener('play',function(){play.hidden=true;film.controls=true;clip.pause()});

  // timetable
  var cap={breakfast:'Three pumpkins. One complaint.',rounds:'Fed. Changed. Suspiciously happy.',stories:'Everyone listened. Nobody sat down.',nap:'So. About that nap.',field:'We only want to borrow the egg.',siege:'Please come back during visiting hours.',hatch:'It’s a Sol!'};
  var clip=document.getElementById('clip'),cc=document.getElementById('clipcap'),rows=[].slice.call(document.querySelectorAll('#table li')),cur=null,near=false;
  function show(li){var k=li.dataset.c;if(k===cur)return;cur=k;rows.forEach(function(x){x.classList.toggle('on',x===li)});
    clip.poster='assets/clips/'+k+'.webp';clip.src='assets/clips/'+k+'.mp4';cc.textContent=cap[k];if(!calm&&near)clip.play().catch(function(){})}
  rows.forEach(function(li){var b=li.querySelector('button');b.addEventListener('click',function(){show(li);if(calm)clip.play()});b.addEventListener('mouseenter',function(){show(li)});b.addEventListener('focus',function(){show(li)})});
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(e){near=e[0].isIntersecting;if(near){if(!cur)show(rows[0]);if(!calm&&film.paused)clip.play().catch(function(){})}else clip.pause()},{rootMargin:'100px'}).observe(document.getElementById('day'));
    var small=matchMedia('(max-width:860px)').matches;
    var ro=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)show(e.target)})},{rootMargin:small?'-62% 0px -30% 0px':'-49% 0px -49% 0px'});
    rows.forEach(function(x){ro.observe(x)});
  } else show(rows[0]);
})();
