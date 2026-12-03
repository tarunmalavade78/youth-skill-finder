const $=s=>document.querySelector(s);let authMode='login',opportunities=[];
const learningArt=`<div class="learning-art" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 330" focusable="false" aria-hidden="true">
<defs>
 <linearGradient id="learning-bg" x1="20" y1="10" x2="620" y2="320" gradientUnits="userSpaceOnUse"><stop stop-color="#F5F8FF"/><stop offset="1" stop-color="#EEF3FF"/></linearGradient>
 <linearGradient id="learning-screen" x1="184" y1="84" x2="467" y2="268" gradientUnits="userSpaceOnUse"><stop stop-color="#FFFFFF"/><stop offset="1" stop-color="#F5F7FD"/></linearGradient>
 <filter id="learning-shadow" x="10" y="28" width="620" height="290" color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse"><feGaussianBlur in="SourceAlpha" stdDeviation="7"/><feOffset dy="5"/><feComponentTransfer><feFuncA type="linear" slope=".14"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>
<rect x="4" y="4" width="632" height="322" rx="26" fill="url(#learning-bg)"/>
<path d="M42 282V153c0-7 6-13 13-13h50v142H42Zm466 0V117c0-7 6-13 13-13h57v178H508Z" fill="#E4EBFA"/>
<path d="M126 282V94c0-7 6-13 13-13h29v201h-42Zm297 0V131c0-7 6-13 13-13h46v164h-59Z" fill="#EAF0FC"/>
<circle cx="116" cy="111" r="36" fill="#DFE8FC"/>
<circle cx="557" cy="228" r="43" fill="#E4EBFA"/>
<path d="M32 294h576" stroke="#C9D3E5" stroke-width="3" stroke-linecap="round"/>
<g class="learning-wifi" fill="none" stroke="#ECA45F" stroke-linecap="round" stroke-width="4">
 <path d="M121 71c15-14 37-14 52 0"/>
 <path d="M129 81c11-10 26-10 37 0"/>
 <path d="M138 91c6-5 13-5 19 0"/>
 <circle cx="148" cy="99" r="2.5" fill="#ECA45F" stroke="none"/>
</g>
<g class="course-card" filter="url(#learning-shadow)">
 <rect x="25" y="112" width="125" height="67" rx="13" fill="#FFFFFF"/>
 <circle cx="49" cy="136" r="13" fill="#EAF0FC"/>
 <path d="M41 134c5-3 9-2 12 1v11c-3-3-7-4-12-1v-11Z" fill="#5575C1"/>
 <path class="learning-book-page" d="M53 135c3-3 7-4 12-1v11c-5-3-9-2-12 1v-11Z" fill="#7892CF"/>
 <text x="69" y="136" fill="#526CA8" font-family="Arial,sans-serif" font-size="8" font-weight="700" letter-spacing=".8">NEW COURSE</text>
 <text x="40" y="163" fill="#273D79" font-family="Arial,sans-serif" font-size="11" font-weight="700">Learn online</text>
</g>
<g filter="url(#learning-shadow)">
 <rect x="171" y="71" width="306" height="205" rx="17" fill="#304B91"/>
 <rect x="181" y="81" width="286" height="182" rx="10" fill="url(#learning-screen)"/>
 <circle cx="195" cy="94" r="2.5" fill="#ECA45F"/>
 <circle cx="204" cy="94" r="2.5" fill="#8BA3DB"/>
 <circle cx="213" cy="94" r="2.5" fill="#CFD8EB"/>
 <text x="226" y="97" fill="#7182AA" font-family="Arial,sans-serif" font-size="7" font-weight="700" letter-spacing="1">LEARNING HUB</text>
 <rect x="197" y="110" width="254" height="137" rx="12" fill="#FFFFFF"/>
 <circle cx="324" cy="151" r="29" fill="#EDF2FF"/>
 <path d="m297 147 27-12 27 12-27 12-27-12Z" fill="#405DAB"/>
 <path d="M307 153v11c10 8 24 8 34 0v-11l-17 8-17-8Z" fill="#5977C2"/>
 <path d="M350 148v14" stroke="#ECA45F" stroke-width="2.5" stroke-linecap="round"/>
 <circle cx="350" cy="164" r="3" fill="#ECA45F"/>
 <text x="215" y="193" fill="#273D79" font-family="Arial,sans-serif" font-size="12" font-weight="700">Build new skills</text>
 <text x="215" y="207" fill="#8490AA" font-family="Arial,sans-serif" font-size="8">Lesson 02 · Online class</text>
 <rect x="215" y="220" width="186" height="5" rx="2.5" fill="#E8EDF7"/>
 <rect class="learning-progress" x="215" y="220" width="186" height="5" rx="2.5" fill="#ECA45F"/>
 <text x="407" y="226" fill="#7280A0" font-family="Arial,sans-serif" font-size="7">72%</text>
 <circle cx="324" cy="256" r="2" fill="#9BA9C8"/>
</g>
<path d="m276 276-8 17h82l-8-17h-66Z" fill="#415DAB"/>
<path d="M237 293h145l17 8H220l17-8Z" fill="#2F4A91"/>
<g class="student-learner">
 <path d="M110 245c-19 8-34 25-35 45h90c-3-24-20-42-42-47l-13 2Z" fill="#344F99"/>
 <path d="M96 266c14-8 29-8 42 1l17 20c4 5 0 11-6 10l-27-6-27 8c-7 2-12-4-9-10l10-23Z" fill="#344F99"/>
 <path d="M111 221c-1 9-2 17-9 22l16 16 17-16c-6-6-7-13-7-22h-17Z" fill="#E9A36D"/>
 <path d="M98 202c1-14 12-22 25-20 13 1 19 12 16 26-2 12-9 20-20 20-13 0-22-12-21-26Z" fill="#F5C49D"/>
 <path d="M97 207c-5-20 7-34 25-34 15 0 24 11 19 28-4-7-10-11-18-13-6 8-14 12-26 13Z" fill="#273D79"/>
 <path d="M118 228c9 0 16 4 22 11l-13 16-20-14 11-13Z" fill="#ECA45F"/>
 <path d="M130 238c17 2 28 9 40 21" stroke="#F5C49D" stroke-width="8" stroke-linecap="round"/>
 <path d="M159 250c10-4 20-3 29 2" stroke="#F5C49D" stroke-width="7" stroke-linecap="round"/>
 <path d="M174 242h28c3 0 5 2 5 5v17h-33v-22Z" fill="#FFFFFF" stroke="#5977C2" stroke-width="2" stroke-linejoin="round"/>
 <path d="M178 248h18M178 253h14" stroke="#A8B6D7" stroke-width="1.5" stroke-linecap="round"/>
</g>
<g class="certificate-card" filter="url(#learning-shadow)">
 <rect x="505" y="174" width="94" height="73" rx="12" fill="#FFFFFF"/>
 <path d="M522 190h34v3h-34zm0 9h25v3h-25zm0 9h19v3h-19z" fill="#93A4CD"/>
 <circle cx="574" cy="224" r="12" fill="#FFF0DF"/>
 <path d="m570 224 3 3 6-7" stroke="#E29A50" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
 <text x="522" y="235" fill="#516AA7" font-family="Arial,sans-serif" font-size="7" font-weight="700" letter-spacing=".5">CERTIFICATE</text>
</g>
<circle class="learning-spark" cx="494" cy="65" r="4" fill="#ECA45F"/>
<path class="learning-spark spark-delay" d="M156 195v8m-4-4h8" stroke="#5977C2" stroke-width="2" stroke-linecap="round"/>
<path class="learning-spark" d="M485 271v7m-3.5-3.5h7" stroke="#ECA45F" stroke-width="2" stroke-linecap="round"/>
</svg></div>`;
$('.hero-copy').insertAdjacentHTML('beforeend',learningArt);
async function api(path,body,method){const r=await fetch(path,{method:method|| (body?'POST':'GET'),headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});const d=await r.json();if(!r.ok)throw Error(d.error||'Request failed');return d;}
function notice(el,msg,good=false){el.textContent=msg;el.className='notice '+(good?'success':'');if(good){void el.offsetWidth;el.classList.add('success-pop');}}
function setMode(mode){authMode=mode;$('.tab.active')?.classList.remove('active');$(`[data-tab="${mode}"]`).classList.add('active');$('#name-wrap').classList.toggle('hidden',mode!=='register');$('#name-wrap input').required=mode==='register';$('#auth-heading').textContent=mode==='register'?'Create your account':'Welcome back';$('#auth-submit').textContent=mode==='register'?'Create account':'Sign in';$('#auth-notice').textContent='';}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>setMode(b.dataset.tab));
$('#auth-form').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),body=Object.fromEntries(f);try{await api(authMode==='login'?'/api/login':'/api/register',body);await boot();}catch(err){notice($('#auth-notice'),err.message);}};
$('#logout').onclick=async()=>{await api('/api/logout',{});location.reload();};
function card(o){return `<article class="op-card"><div class="op-top"><span class="pill ${o.type}">${o.type}</span><span class="cost">${esc(o.cost)}</span></div><h3>${esc(o.title)}</h3><p class="provider">${esc(o.provider)} · ${esc(o.mode||'Online')}</p><p>${esc(o.description)}</p><div class="tags">${(o.skills||[]).map(s=>`<span>${esc(s)}</span>`).join('')}</div><div class="op-meta"><span>◷ ${esc(o.duration||'Flexible')}</span><span>✦ ${esc(o.certificate)}</span></div>${o.url?`<a class="text-link" href="${safeUrl(o.url)}" target="_blank" rel="noopener noreferrer">Visit provider ↗</a>`:''}</article>`;}
function esc(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}function safeUrl(u){try{const x=new URL(u);return x.protocol==='https:'?esc(u):'#'}catch{return '#'}}
function renderCatalog(){const type=$('#filter-type').value,cost=$('#filter-cost').value;const arr=opportunities.filter(o=>(type==='all'||o.type===type)&&(cost==='all'||(cost==='free'?/free/i.test(o.cost):/paid|₹|stipend/i.test(o.cost))));$('#catalog-list').innerHTML=arr.length?arr.map(card).join(''):'<p class="empty">No opportunities match those filters.</p>';}
$('#filter-type').onchange=renderCatalog;$('#filter-cost').onchange=renderCatalog;
$('#recommendations .section-head .muted').textContent='Ranked using education, study area, interests, skills, location, format, and goals.';
$('#profile-form').onsubmit=async e=>{e.preventDefault();const fd=new FormData(e.target),body=Object.fromEntries(fd);body.interests=fd.getAll('interests');body.skills=fd.getAll('skills');try{const d=await api('/api/profile',body);$('#recommended-list').innerHTML=d.recommendations.length?d.recommendations.map(card).join(''):'<p class="empty">No direct matches yet. Browse all listings below.</p>';$('#recommendations').classList.remove('hidden');notice($('#profile-notice'),`Profile saved. ${d.recommendations.length} match${d.recommendations.length===1?'':'es'} found.`,true);$('#recommendations').scrollIntoView({behavior:'smooth'});}catch(err){notice($('#profile-notice'),err.message);}};
$('#issue-form').onsubmit=async e=>{e.preventDefault();const body=Object.fromEntries(new FormData(e.target));try{await api('/api/issues',body);e.target.reset();notice($('#issue-notice'),'Your request was sent. The admin team can now review it.',true);}catch(err){notice($('#issue-notice'),err.message);}};
async function boot(){const s=await api('/api/session');opportunities=(await api('/api/opportunities')).opportunities;renderCatalog();if(s.user?.role==='student'){$('#auth-view').classList.add('hidden');$('#app-view').classList.remove('hidden');$('#student-name').textContent=s.user.name.split(' ')[0];const d=await api('/api/profile');if(d.profile){const f=$('#profile-form');for(const k of ['education','study','location','mode','experience'])if(d.profile[k])f.elements[k].value=d.profile[k];for(const k of ['interests','skills'])d.profile[k].forEach(v=>{const x=[...f.querySelectorAll(`[name="${k}"]`)].find(x=>x.value===v);if(x)x.checked=true;});}}}
boot().catch(()=>{});
