(function(){
  'use strict';
  var root=document.querySelector('.sa7-faq');
  if(!root)return;
  var input=root.querySelector('#faq-search'), clear=root.querySelector('#faq-clear'), status=root.querySelector('#faq-status'), empty=root.querySelector('#faq-empty');
  if(!input||!clear||!status||!empty)return;
  var groups=Array.from(root.querySelectorAll('[data-faq-group]'));
  var items=Array.from(root.querySelectorAll('[data-faq-item]'));
  var index=items.map(function(el){return {el:el, text:(el.textContent||'').toLowerCase()};});
  var tools=root.querySelector('.sa7-faq-tools'); tools.hidden=false;
  function filter(){
    var value=input.value.trim().toLowerCase();
    var terms=value.split(/\s+/).filter(Boolean);
    var count=0;
    index.forEach(function(item){
      var matches=terms.every(function(term){return item.text.includes(term);});
      item.el.hidden=!matches;
      if(matches)count++;
    });
    groups.forEach(function(group){group.hidden=!Array.from(group.querySelectorAll('[data-faq-item]')).some(function(el){return !el.hidden;});});
    empty.hidden=count!==0; clear.hidden=!value;
    status.textContent=value?count+' of '+items.length+' questions match':items.length+' questions';
  }
  input.addEventListener('input',filter);
  input.addEventListener('keydown',function(e){if(e.key==='Escape'){input.value='';filter();}});
  clear.addEventListener('click',function(){input.value='';filter();input.focus();});
  root.querySelectorAll('[data-faq-jump]').forEach(function(a){a.addEventListener('click',function(){if(input.value){input.value='';filter();}});});
  filter();
})();