(() => {
if(document.getElementById('sa-contact-modal')) return;
document.body.insertAdjacentHTML('beforeend', `<dialog id="sa-contact-modal" aria-labelledby="sa-contact-heading"><div class="top"><span class="eyebrow">SIGNAL AUDIT / CONTACT</span><button type="button" class="close" aria-label="Close contact modal"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div><h2 id="sa-contact-heading">Let's talk.</h2><p class="intro">Tell us what you're looking to accomplish.</p><form><div class="hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div><div class="fields"><label>Full name *<input name="name" autocomplete="name" required maxlength="120" placeholder="Full name"></label><label>Work email *<input name="email" type="email" autocomplete="email" required maxlength="254" placeholder="you@company.com"></label><label class="wide">Company<input name="company" autocomplete="organization" maxlength="160" placeholder="Company or organization"></label><label class="wide">I'm interested in *<select name="interest" required></select></label><label class="wide">How can we help? *<textarea name="message" required maxlength="4000" placeholder="Tell us about your objectives."></textarea></label></div><button class="submit">Submit inquiry <svg viewBox="0 0 24 24"><path d="M7 17 17 7M7 7h10v10"/></svg></button><p class="note">We'll use your information to respond to your inquiry.</p><p id="sa-contact-status" role="status"></p></form></dialog>`);
const d=document.getElementById('sa-contact-modal'), f=d.querySelector('form'), status=d.querySelector('[role=status]'), submit=f.querySelector('.submit');
const options={'general':'General inquiry','partnership':'Partnership','oem':'OEM licensing','channel':'Channel distribution','enterprise-review':'Enterprise operational review','security':'Security & architecture','referral':'Referral / introduction','pricing':'Pricing inquiry','signal-audit':'Product inquiry','consulting':'Consulting engagement','grafana':'Grafana','datadog':'Datadog','alert-noise':'Alert noise','other':'Other'};
for(const [v,l] of Object.entries(options)) f.elements.interest.add(new Option(l,v));
let opener, source, pending=false;

function trackContact(event, interest) {
  const params = {
    page_path: location.pathname,
    inquiry_type: interest || 'general'
  };

  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', event, params);
    } else {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({event, ...params});
    }
  } catch (_) {
    // Analytics must never interrupt contact functionality.
  }
}
function category(label){
 const rules=[[/oem/i,'oem'],[/channel/i,'channel'],[/enterprise/i,'enterprise-review'],[/security/i,'security'],[/partnership/i,'partnership'],[/introduction/i,'referral'],[/estimate|pricing/i,'pricing'],[/engagement/i,'consulting']];
 return rules.find(([r])=>r.test(label))?.[1] || 'general';
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href]'); if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
 const u=new URL(a.href,location.href);
 if(!((['minimalism.agency','www.minimalism.agency'].includes(u.hostname)&&u.hash==='#contact')||(u.origin===location.origin&&u.pathname==='/contact'))) return;
 e.preventDefault(); opener=a; const label=a.textContent.trim(); source=(location.pathname+' | '+label).slice(0,500);
 f.elements.interest.value=category(label); status.textContent=''; if(!d.open){
    d.showModal();
    trackContact('contact_modal_open', f.elements.interest.value);
  }
  f.elements.name.focus();
});
d.querySelector('.close').addEventListener('click',()=>{if(!pending)d.close()});
d.addEventListener('cancel',e=>{if(pending)e.preventDefault()});
d.addEventListener('click',e=>{if(e.target===d&&!pending){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});
d.addEventListener('close',()=>{if(opener?.getClientRects().length)opener.focus();else document.querySelector('.site-header__menu-toggle')?.focus()});
f.addEventListener('submit',async e=>{
 e.preventDefault(); if(pending)return; pending=true;submit.disabled=true;status.textContent='Sending…';
 const inquiryType=f.elements.interest.value;
 const isHoneypot=Boolean(f.elements.website.value.trim());
 if(!isHoneypot)
   trackContact('contact_submit_attempt', inquiryType);
 try{const payload=Object.fromEntries(new FormData(f));payload.source=source||location.pathname;
 const res=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(15000)});
 const data=await res.json();if(!res.ok||data.ok!==true)throw new Error(data.error?.message||data.message||'Unable to send your inquiry. Please try again.');
 if(!isHoneypot)
    trackContact('generate_lead', inquiryType);
  f.reset();status.textContent='Thank you. Your inquiry has been sent.';
 }catch(err){
  if(!isHoneypot)
    trackContact('contact_submit_error', inquiryType);
  status.textContent=err.message||'Unable to send your inquiry. Please try again.';}finally{pending=false;submit.disabled=false;}
});
})();
