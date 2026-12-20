(function(){
  /* ---------- منوی موبایل ---------- */
  var toggle = document.getElementById('navToggle');
  var nav = document.getElementById('mainNav');
  if(toggle && nav){
    toggle.addEventListener('click', function(){
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click', function(){
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded','false');
      });
    });
    document.addEventListener('click', function(e){
      if(!nav.contains(e.target) && !toggle.contains(e.target)){
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded','false');
      }
    });
  }

  /* ---------- مشاهدهٔ بیشتر + جست‌وجو (فقط در هاب) ---------- */
  var moreBtn = document.getElementById('moreBtn');
  var grid = document.getElementById('sitesGrid');
  var searchInput = document.getElementById('siteSearch');
  var searchCount = document.getElementById('searchCount');

  if(moreBtn && grid && searchInput){
    var moreLabel = moreBtn.querySelector('.more-label');
    var extras = Array.prototype.slice.call(document.querySelectorAll('.site-card.extra'));

    function updateMoreBtnVisibility(){
      var hasVisibleExtra = extras.some(function(el){ return !el.classList.contains('hidden'); });
      moreBtn.hidden = !hasVisibleExtra;
    }
    function setExpanded(open){
      extras.forEach(function(el){
        if(open){ el.classList.remove('hidden'); }
        else { el.classList.add('hidden'); }
      });
      moreBtn.classList.toggle('open', open);
      moreBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      moreLabel.textContent = open ? 'مشاهدهٔ کمتر' : 'مشاهدهٔ بیشتر';
    }

    setExpanded(false);
    updateMoreBtnVisibility();

    moreBtn.addEventListener('click', function(){
      var open = !moreBtn.classList.contains('open');
      setExpanded(open);
    });

    function normalize(s){
      return (s || '').toString().toLowerCase()
        .replace(/ي/g,'ی').replace(/ك/g,'ک')
        .replace(/\u200c/g,' ').trim();
    }

    function applySearch(){
      var q = normalize(searchInput.value);
      var allCards = Array.prototype.slice.call(document.querySelectorAll('.site-card'));
      var visibleCount = 0;

      if(!q){
        extras.forEach(function(el){ el.classList.add('hidden'); });
        allCards.forEach(function(el){
          if(el.classList.contains('extra')) el.classList.add('hidden');
          else el.classList.remove('hidden');
        });
        moreBtn.classList.remove('open');
        moreBtn.setAttribute('aria-expanded','false');
        moreLabel.textContent = 'مشاهدهٔ بیشتر';
        searchCount.textContent = '';
        updateMoreBtnVisibility();
        return;
      }

      allCards.forEach(function(el){
        var kw = normalize(el.getAttribute('data-keywords') || '');
        var text = normalize(el.textContent || '');
        var match = kw.indexOf(q) !== -1 || text.indexOf(q) !== -1;
        if(match){ el.classList.remove('hidden'); visibleCount++; }
        else { el.classList.add('hidden'); }
      });

      moreBtn.hidden = true;
      searchCount.textContent = visibleCount === 0
        ? 'نتیجه‌ای یافت نشد. عبارت دیگری را امتحان کن.'
        : visibleCount + ' بخش پیدا شد.';
    }

    searchInput.addEventListener('input', applySearch);
  }

  /* ---------- شمارندهٔ بازدید ----------
     هر صفحه یک شناسه در <body data-counter="..."> می‌دهد
     مثلاً: data-counter="momenoon" یا "osoul" یا "prophet" */
  var SITE = document.body.getAttribute('data-counter');
  if(!SITE) return;

  function animateNumber(el, target){
    if(!el) return;
    var start = 0, dur = 900, t0 = null;
    function step(ts){
      if(!t0) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      var v = Math.floor(start + (target - start) * (1 - Math.pow(1 - p, 3)));
      el.textContent = v.toLocaleString('fa-IR');
      if(p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  function setCount(id, value){
    var el = document.getElementById(id);
    if(el && typeof value === 'number' && value >= 0) animateNumber(el, value);
  }

  var NAMESPACE = 'mrbm133';
  var API = 'https://api.counterapi.dev/v1/' + NAMESPACE + '/' + SITE;

  function bump(key, cb){
    fetch(API + '/' + key + '/up')
      .then(function(r){ return r.json(); })
      .then(function(d){ cb(d && typeof d.count === 'number' ? d.count : null); })
      .catch(function(){ cb(null); });
  }
  function read(key, cb){
    fetch(API + '/' + key)
      .then(function(r){ return r.json(); })
      .then(function(d){ cb(d && typeof d.count === 'number' ? d.count : null); })
      .catch(function(){ cb(null); });
  }

  bump('visits', function(v){ if(v !== null) setCount('visitsCount', v); });

  var VISITOR_KEY = SITE + '_visitor_seen';
  var seen = false;
  try { seen = !!localStorage.getItem(VISITOR_KEY); } catch(e){}
  if(!seen){
    bump('visitors', function(v){
      if(v !== null) setCount('visitorsCount', v);
      try { localStorage.setItem(VISITOR_KEY, '1'); } catch(e){}
    });
  } else {
    read('visitors', function(v){
      setCount('visitorsCount', v !== null ? v : 0);
    });
  }
})();