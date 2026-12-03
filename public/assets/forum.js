(() => {
'use strict';

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const e = escapeHTML;
let i18n = {locale:document.documentElement.lang||'en',languages:[],messages:{}};
try { i18n = {...i18n,...JSON.parse($('#veyra-i18n')?.textContent||'{}')}; } catch (_) {}
let preferredLocale = i18n.locale;
try { const saved=localStorage.getItem('veyra.locale');if(i18n.languages.some(language=>language.code===saved))preferredLocale=saved; } catch (_) {}
function activeLocale(){try{return new Intl.Locale(i18n.locale).toString();}catch(_){return 'en';}}
function tr(key,params={},fallback=key){const message=typeof i18n.messages?.[key]==='string'?i18n.messages[key]:fallback;return String(message).replace(/:([A-Za-z_][A-Za-z0-9_]*)/g,(match,name)=>Object.prototype.hasOwnProperty.call(params,name)?String(params[name]):match);}
function tx(key,params={},fallback=key){return e(tr(key,params,fallback));}
function applyStaticTranslations(){
    document.documentElement.lang=i18n.locale;
    $$('[data-i18n]').forEach(el=>el.textContent=tr(el.dataset.i18n));
    for(const attr of ['aria-label','placeholder','title','content']){
        $$(`[data-i18n-${attr}]`).forEach(el=>el.setAttribute(attr,tr(el.getAttribute(`data-i18n-${attr}`))));
    }
}
function renderLanguagePicker(){const select=$('#locale-picker');if(!select)return;select.innerHTML=(i18n.languages||[]).map(language=>`<option value="${e(language.code)}" ${language.code===i18n.locale?'selected':''}>${e(language.native_name||language.name||language.code)}</option>`).join('');}
function acceptI18n(payload){if(!payload?.locale||!payload.messages)return;i18n=payload;preferredLocale=payload.locale;applyStaticTranslations();renderLanguagePicker();}
async function changeLocale(select){const previous=i18n.locale;select.disabled=true;try{const response=await request('/api/locale',{method:'POST',body:{locale:select.value}});acceptI18n(response.i18n);try{localStorage.setItem('veyra.locale',i18n.locale);}catch(_){}location.reload();}catch(err){select.value=previous;toast(err.message,true);select.disabled=false;}}
const icons = {
    layout: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    spark: '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"/>',
    trophy: '<path d="M8 3h8v6a4 4 0 0 1-8 0V3ZM8 5H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4M12 13v6m-4 2h8m-7-2h6"/>',
    bookmark: '<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4V4Z"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    layers: '<path d="m12 3 10 5-10 5L2 8l10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.87M15 3.13a4 4 0 0 1 0 7.75"/><circle cx="9" cy="7" r="4"/>',
    github: '<path d="M9 19c-4.3 1.3-4.3-2.2-6-2.7m12 5v-3.8a3.3 3.3 0 0 0-.9-2.6c3-.4 6.1-1.5 6.1-6.8A5.3 5.3 0 0 0 18.8 4a4.9 4.9 0 0 0-.1-3s-1.1-.4-3.6 1.3a12.4 12.4 0 0 0-6.5 0C6.1.6 5 1 5 1a4.9 4.9 0 0 0-.1 3 5.3 5.3 0 0 0-1.4 4.1c0 5.3 3.1 6.4 6.1 6.8a3.3 3.3 0 0 0-.9 2.5v3.9" transform="translate(1 1) scale(.9)"/>',
    'arrow-up-right': '<path d="M7 17 17 7M7 7h10v10"/>',
    'arrow-right': '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    'arrow-left': '<path d="M20 12H4m6-6-6 6 6 6"/>',
    'chevron-right': '<path d="m9 5 7 7-7 7"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    command: '<path d="M9 7V5a2 2 0 1 0-2 2h10a2 2 0 1 0-2-2v14a2 2 0 1 0 2-2H7a2 2 0 1 0 2 2V7Z"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    moon: '<path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18"/>',
    terminal: '<path d="m5 7 5 5-5 5m8 0h6"/><rect x="2" y="3" width="20" height="18" rx="3"/>',
    chat: '<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9.6 9.6 0 0 1-3.6-.7L3 21l1.7-5.1A8.1 8.1 0 0 1 3 11.5a9 9 0 0 1 18 0Z"/><path d="M8 11h.01M12 11h.01M16 11h.01"/>',
    message: '<path d="M21 14a3 3 0 0 1-3 3H9l-6 4V6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v8Z"/>',
    rocket: '<path d="M12 14 9 11s2-7 11-8c-1 9-8 11-8 11Zm-3-3H4l-2 5 7-2m3 0v6l5-2v-6M7 17l-3 3"/><circle cx="16" cy="7" r="1"/>',
    gamepad: '<path d="M6 7h12a3 3 0 0 1 2.9 2.2l1 7a2.5 2.5 0 0 1-4.1 2.2L15 16H9l-2.8 2.4A2.5 2.5 0 0 1 2.1 16l1-6.8A3 3 0 0 1 6 7Z"/><path d="M7 10v5m-2.5-2.5h5M16 11h.01M19 14h.01"/>',
    lightbulb: '<path d="M9 18h6m-5 3h4m-6-6a7 7 0 1 1 8 0c-.8.5-1 1.3-1 3H9c0-1.7-.2-2.5-1-3Z"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    pin: '<path d="m16 3 5 5-4 1-3 5-4-4 5-3 1-4Zm-6 7-4 4 4 4 4-4M8 16l-6 6"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4m-4 5v2"/>',
    unlock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 7.5-2m-3.5 11v2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    fire: '<path d="M12 2s1 5-3 9c-1-2-2-3-2-3s-3 3-3 7a8 8 0 0 0 16 0c0-6-8-13-8-13Zm0 11c2 2 3 3 3 5a3 3 0 0 1-6 0c0-2 3-5 3-5Z"/>',
    send: '<path d="m22 2-7 20-4-9-9-4L22 2ZM11 13 22 2"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    'check-circle': '<circle cx="12" cy="12" r="9"/><path d="m7 12 3 3 7-7"/>',
    alert: '<path d="m12 3 10 18H2L12 3Zm0 6v5m0 3v.01"/>',
    settings: '<path d="m10 3-.6 2.4-2 .9L5 5.5 3 9l1.8 1.6v2.8L3 15l2 3.5 2.4-.8 2 .9L10 21h4l.6-2.4 2-.9 2.4.8 2-3.5-1.8-1.6v-2.8L21 9l-2-3.5-2.4.8-2-.9L14 3h-4Z"/><circle cx="12" cy="12" r="3"/>',
    shield: '<path d="m12 3 9 4v6c0 5-9 9-9 9s-9-4-9-9V7l9-4Z"/><path d="m8 12 3 3 5-6"/>',
    puzzle: '<path d="M9 3h5v4a2 2 0 1 0 4 0V3h3v7h-3a2 2 0 1 0 0 4h3v7h-7v-3a2 2 0 1 0-4 0v3H3v-7h3a2 2 0 1 0 0-4H3V3h6Z"/>',
    upload: '<path d="M12 16V3m-5 5 5-5 5 5M3 16v5h18v-5"/>',
    download: '<path d="M12 3v13m-5-5 5 5 5-5M3 17v4h18v-4"/>',
    database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v7c0 4 18 4 18 0V5M3 12v7c0 4 18 4 18 0v-7"/>',
    user: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/>',
    logout: '<path d="M9 21H4V3h5m0 9h13m-5-5 5 5-5 5"/>',
    edit: '<path d="m16 3 5 5-12 12-6 1 1-6L16 3Zm-2 2 5 5"/>',
    trash: '<path d="M3 6h18M8 6V3h8v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
    link: '<path d="m10 13 4-4m-6 7-2 2a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0m2 1 2-2a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0" transform="translate(1 0)"/>',
    paperclip: '<path d="m21 11-9 9a6 6 0 0 1-8.5-8.5L14 1a4 4 0 0 1 5.6 5.6L9 17a2 2 0 0 1-2.8-2.8L16 5"/>',
    quote: '<path d="M3 12h6v7H3v-7Zm0 0c0-5 2-7 6-7m6 7h6v7h-6v-7Zm0 0c0-5 2-7 6-7"/>',
    list: '<path d="M8 5h13M8 12h13M8 19h13M3 5h.01M3 12h.01M3 19h.01"/>',
    globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 10v7m0-10v.01"/>',
    refresh: '<path d="M21 4v6h-6M3 20v-6h6M4 9a8 8 0 0 1 13-5l4 6M3 14l4 6a8 8 0 0 0 13-5"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c2 0 3-1 2-3s1-3 3-3h2c2 0 2-2 2-3a9 9 0 0 0-9-9Z"/><path d="M7 9h.01M10 6h.01M15 6h.01M18 10h.01"/>',
    'book-open': '<path d="M12 5c-3-2-7-2-10-1v15c3-1 7-1 10 1 3-2 7-2 10-1V4c-3-1-7-1-10 1Zm0 0v15"/>',
    folder: '<path d="M3 5h6l2 3h10v12H3V5Z"/>',
    activity: '<path d="M2 12h4l3-8 6 16 3-8h4"/>',
};
function icon(name, extra = '') { name=({game:'gamepad',book:'book-open',help:'info',star:'spark'})[name]||name; return `<svg class="icon ${e(extra)}" viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.message}</svg>`; }
function paintIcons(scope = document) { $$('[data-icon]', scope).forEach(el => { el.innerHTML = icon(el.dataset.icon); }); }
const colors = {violet:'#ad93ff',purple:'#ad93ff',cyan:'#68cfd1',teal:'#68cfd1',blue:'#83b1ec',green:'#7acfaa',amber:'#dfb578',orange:'#dfa178',rose:'#d790b6',pink:'#d790b6',red:'#e0939d',slate:'#9ba9c7'};
function tone(value) { return colors[value] || (/^#[\da-f]{3}([\da-f]{3})?$/i.test(value || '') ? value : colors.violet); }
function avatar(user, size = '') { const name = user?.name || tr('ui.user.fallback'); const initials = user?.initials || name.split(/\s+/).slice(0,2).map(x => x[0] || '').join('').toUpperCase(); return `<span class="avatar ${size ? 'avatar-'+e(size) : ''}" style="--tone:${tone(user?.color)}" aria-hidden="true">${e(initials)}</span>`; }
function count(value) { return new Intl.NumberFormat(activeLocale()).format(Number(value) || 0); }
function noun(value,unit) { const form=new Intl.PluralRules(activeLocale()).select(Number(value)||0);return tr(`ui.count.${unit}.${form}`,{},tr(`ui.count.${unit}.other`)); }
function counted(value,unit) { return `${count(value)} ${noun(value,unit)}`; }
function compact(value) { return new Intl.NumberFormat(activeLocale(),{notation:'compact',maximumFractionDigits:1}).format(Number(value) || 0); }
function parseDate(value) { if (!value) return null; const s = String(value); const d = new Date(/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(s) ? s.replace(' ','T')+'Z' : s); return Number.isNaN(+d) ? null : d; }
function relative(value) { const date=parseDate(value);if(!date)return '';const diff=Math.min(0,(date.getTime()-Date.now())/1000);if(diff>-60)return tr('ui.common.now');const format=new Intl.RelativeTimeFormat(activeLocale(),{numeric:'auto'});if(diff>-3600)return format.format(Math.ceil(diff/60),'minute');if(diff>-86400)return format.format(Math.ceil(diff/3600),'hour');if(diff>-604800)return format.format(Math.ceil(diff/86400),'day');return new Intl.DateTimeFormat(activeLocale(),{day:'numeric',month:'short'}).format(date); }
function dateTitle(value) { const d=parseDate(value);return d?new Intl.DateTimeFormat(activeLocale(),{dateStyle:'long',timeStyle:'short'}).format(d):''; }
function role(user) { return user?.role === 'admin' ? `<span class="role-badge">${tx('ui.common.admin')}</span>` : user?.role === 'moderator' ? `<span class="role-badge moderator">${tx('ui.common.moderator')}</span>` : ''; }
function isMod() { return ['admin','moderator'].includes(state.user?.role); }
function pluginEnabled(key) { return !!state.bootstrap?.plugins?.find(p => (p.id || p.key) === key)?.enabled; }
function empty(title, description, iconName = 'message', action = '') { return `<div class="empty-state"><div class="empty-icon">${icon(iconName)}</div><h3>${e(title)}</h3><p>${e(description)}</p>${action}</div>`; }
function loading() { return `<div class="panel loading-panel"><div class="skeleton skeleton-line"></div><div class="skeleton skeleton-line"></div><div class="skeleton skeleton-line"></div><span class="loading-label">${tx('ui.common.loading_content')}</span></div>`; }
function toast(message, error = false) { const div = document.createElement('div');div.className='toast'+(error?' error':'');div.innerHTML=icon(error?'alert':'check-circle')+`<span>${e(message)}</span>`;$('#toast-region').append(div);setTimeout(()=>div.remove(),error?6500:4200); }

const state = {bootstrap:null,user:null,csrf:$('meta[name="csrf-token"]')?.content||'',viewToken:0,thread:null,threadPage:1,route:null,sort:'latest',page:1,shouts:[],lastShoutId:0,shoutsInFlight:false,rankings:[],admin:null,adminTab:'settings',adminUserSearch:null,groupData:null,groupUserMatches:null,groupUserTerm:'',languageData:null,reportData:null,reportStatus:'open',reportPage:1,importFile:null,importReport:null,importPreviewOK:false};


let summaryRequest;
let sidebarStarted = false;
let sidebarViewerGeneration = 0;
let mailboxSearch = null;
const privateMessageReplyDrafts = new Map();

async function request(url, options = {}, retried = false) {
    const init = {method:'GET',credentials:'same-origin',...options};
    init.headers = {Accept:'application/json',...(preferredLocale?{'X-WojteX-Locale':preferredLocale}:{}),...(options.headers||{})};
    if (init.body && !(init.body instanceof FormData) && typeof init.body !== 'string') { init.headers['Content-Type']='application/json'; init.body=JSON.stringify(init.body); }
    if(!['GET','HEAD'].includes(init.method.toUpperCase()))init.headers['X-CSRF-TOKEN']=state.csrf;
    const response = await fetch(url,init);
    let data;try {data=await response.json();}catch(_){data={message:response.ok?tr('ui.common.invalid_response'):tr('ui.common.request_failed',{status:response.status})};}
    if(response.status===419&&!retried){const boot=await fetch('/api/bootstrap',{credentials:'same-origin',headers:{Accept:'application/json',...(preferredLocale?{'X-WojteX-Locale':preferredLocale}:{})}});if(boot.ok){const b=await boot.json();state.csrf=b.csrf_token||state.csrf;return request(url,options,true);}}
    if(!response.ok){const validation=data.errors?Object.values(data.errors).flat().join('\n'):null;const err=new Error(validation||data.message||tr('ui.common.error'));err.status=response.status;throw err;}
    return data;
}
async function loadBootstrap({initial = false} = {}) {
    summaryRequest?.abort();
    const previousViewer = state.bootstrap?.user;
    const query = new URLSearchParams();
    if (initial) {
        query.set('stats', '0');
        if (Object.keys(i18n.messages).length) query.set('page_locale', i18n.locale);
    }
    const endpoint = '/api/bootstrap' + (query.size ? '?' + query : '');
    // Password changes can invalidate an existing session while this SPA is open.
    // The middleware clears that session and returns 401; one guest bootstrap
    // retry restores a usable login page rather than a permanent error screen.
    try { state.bootstrap=await request(endpoint); }
    catch (err) {
        if (err.status!==401) throw err;
        state.user=null;
        state.bootstrap=await request(endpoint);
    }
    acceptI18n(state.bootstrap.i18n);state.user=state.bootstrap.user;state.csrf=state.bootstrap.csrf_token||state.csrf;
    if (previousViewer?.id !== state.user?.id || previousViewer?.created_at !== state.user?.created_at) {
        mailboxSearch = null;
        clearPrivateMessageReplyDrafts();
        threadAttachmentFilters = null;
        setUnreadMessages(0, -Infinity);
    }
    if (previousViewer?.id !== state.user?.id || previousViewer?.role !== state.user?.role) {
        ++sidebarViewerGeneration;
        sidebarStarted = false;
        state.shouts = [];
        state.lastShoutId = 0;
        state.shoutsInFlight = false;
        state.rankings = [];
    }
    const settings=state.bootstrap.settings||{};WojtexAppearance.apply(settings);
    document.title=`${settings.site_name||'WojteX Forum'} — by Swir`;$('#version-label').textContent=state.bootstrap.version||'0.1.0-alpha.3-dev.3';
    renderAccount();renderCategoryNav();renderSidebarAdmin();renderAside();
    $$('[data-nav="messages"]').forEach(el=>el.hidden=!state.user);
    $$('[data-nav="chat"]').forEach(el=>el.hidden=!pluginEnabled('shoutbox'));$$('[data-nav="rankings"]').forEach(el=>el.hidden=!pluginEnabled('rankings'));
    paintIcons();
}
function renderAccount(){const el=$('#account-control');el.innerHTML=state.user?`<button class="user-menu-button" data-action="account" aria-label="${tx('ui.common.account_label',{name:state.user.name})}">${avatar(state.user,'small')}<span>${e(state.user.name)}</span>${icon('chevron-down')}</button>`:`<button class="button button-small button-ghost" data-action="login">${tx('ui.auth.sign_in')}</button>`;}
function renderCategoryNav() {
    const categories = state.bootstrap.categories || [];
    const nav = $('#category-nav');
    const focusedCategory = nav.contains(document.activeElement) ? document.activeElement.dataset.categoryNav : null;
    nav.innerHTML = categories.length ? categories.map(category => {
        const current = state.route?.name === 'category' && state.route.id === category.id;
        return `<a class="category-link ${current ? 'active' : ''}" data-category-nav="${Number(category.id)}" href="#/category/${Number(category.id)}"${current ? ' aria-current="page"' : ''}>
            <span class="category-dot" style="--tone:${tone(category.color)}"></span><span>${e(category.name)}</span>
            <span class="count">${category.is_private ? icon('lock') : compact(category.threads_count)}</span>
        </a>`;
    }).join('') : `<span class="muted" style="font-size:11px;padding:10px 13px">${tx('ui.nav.no_categories')}</span>`;
    if (focusedCategory) $(`[data-category-nav="${Number(focusedCategory)}"]`, nav)?.focus({preventScroll: true});
}
function renderSidebarAdmin(){$('#sidebar-admin').innerHTML=state.user?.role==='admin'?`<a href="#/admin" class="nav-item" data-nav="admin">${icon('settings')}<span>${tx('ui.nav.admin')}</span></a>`:'';}
function renderAside(){$('#right-column').innerHTML=`${pluginEnabled('shoutbox')?shoutPanel():''}${pluginEnabled('rankings')?`<section class="panel"><div class="panel-header"><h2>${icon('trophy')}${tx('ui.aside.helpful')}</h2><span class="minor-label">${tx('ui.aside.ranking')}</span></div><div id="sidebar-rankings" class="ranking-list"><div class="skeleton skeleton-line"></div></div><a href="#/rankings" class="ranking-footer">${tx('ui.aside.full_ranking')}&nbsp; →</a></section>`:''}<section id="forum-stats" class="panel stats-panel" aria-label="${tx('ui.aside.stats')}"></section><p class="right-note"><strong>${tx('ui.footer.rules')}</strong><br>WojteX Forum by <span class="credit-name">Swir</span> · ${tx('ui.common.development')}</p>`;renderAsideStats();paintShouts();renderSidebarRankings();}
function renderAsideStats() {
    const panel = $('#forum-stats');
    if (!panel) return;
    const stats = state.bootstrap.stats;
    panel.hidden = !stats;
    if (!stats) return;
    panel.innerHTML = `<div class="stats-item"><strong>${compact(stats.users)}</strong><small>${e(noun(stats.users,'people'))}</small></div><div class="stats-item"><strong>${compact(stats.threads)}</strong><small>${e(noun(stats.threads,'topics'))}</small></div><div class="stats-item"><strong>${compact(stats.posts)}</strong><small>${e(noun(stats.posts,'posts'))}</small></div>`;
}
function shoutPanel(large=false){return `<section class="panel ${large?'shout-panel-full':''}" id="${large?'main-':'side-'}shout-panel"><div class="panel-header"><h2>${icon('chat')}${tx('ui.shout.title')}</h2><span class="minor-label" title="${tx('ui.shout.refresh_title')}"><span class="status-dot"></span>${tx('ui.shout.chat')}</span></div><div class="shout-list" data-shout-list ${large?'style="max-height:570px;min-height:350px"':''} role="log" aria-label="${tx('ui.shout.messages_label')}">${state.shouts.length?'':`<div class="loading-label">${tx('ui.shout.loading')}</div>`}</div>${state.user?`<form class="shout-form" data-form="shout"><div class="shout-input-wrap"><input name="body" placeholder="${tx('ui.shout.placeholder')}" maxlength="1000" required autocomplete="off" aria-label="${tx('ui.shout.message_label')}"><button class="shout-send" type="submit" aria-label="${tx('ui.shout.send')}">${icon('send')}</button></div><div class="shout-hint"><span>${tx('ui.shout.enter')}</span><span>${tx('ui.shout.refresh')}</span></div></form>`:`<div class="shout-login"><p>${tx('ui.shout.join')}</p><button class="button button-small button-secondary" data-action="login">${tx('ui.shout.sign_in')}</button></div>`}</section>`;}
function shoutRow(s){return `<article class="shout-message" data-shout-id="${Number(s.id)}">${avatar(s.author,'small')}<div class="shout-main"><div class="shout-meta"><strong>${e(s.author?.name||tr('ui.user.fallback'))}</strong><time title="${e(dateTitle(s.created_at))}">${e(relative(s.created_at))}</time></div><p>${e(s.body)}</p>${state.user&&(state.user.id===s.author?.id||isMod())?`<button class="shout-delete" data-action="delete-shout" data-id="${Number(s.id)}">${tx('ui.common.delete')}</button>`:''}</div></article>`;}
function paintShouts(){ $$('[data-shout-list]').forEach(list=>{const nearBottom=list.scrollHeight-list.scrollTop-list.clientHeight<70;list.innerHTML=state.shouts.length?state.shouts.map(shoutRow).join(''):'<div class="empty-state compact"><div class="empty-icon">'+icon('chat')+`</div><h3>${tx('ui.shout.start')}</h3><p>${tx('ui.shout.first_message')}</p></div>`;if(nearBottom||!list.dataset.loaded){list.scrollTop=list.scrollHeight;list.dataset.loaded='true';}});}
async function refreshShouts(reset = false) {
    if (!pluginEnabled('shoutbox') || state.shoutsInFlight) return;
    const viewer = sidebarViewerGeneration;
    state.shoutsInFlight = true;
    try {
        const after = !reset && state.lastShoutId ? '?after=' + state.lastShoutId : '';
        const result = await request('/api/shouts' + after);
        if (viewer !== sidebarViewerGeneration || result.enabled === false) return;
        const incoming = result.data || [];
        if (reset) state.shouts = incoming;
        else {
            const seen = new Set(state.shouts.map(shout => shout.id));
            state.shouts.push(...incoming.filter(shout => !seen.has(shout.id)));
        }
        state.shouts = state.shouts.slice(-100);
        state.lastShoutId = Math.max(0, ...state.shouts.map(shout => Number(shout.id)));
        if (reset || incoming.length || !state.shouts.length) paintShouts();
    } catch (err) {
        if (viewer === sidebarViewerGeneration && reset) {
            $$('[data-shout-list]').forEach(list => {
                list.innerHTML = `<div class="empty-state compact"><p>${e(err.message)}</p><button class="text-button" data-action="refresh-shouts">${tx('ui.common.retry')}</button></div>`;
            });
        }
    } finally {
        if (viewer === sidebarViewerGeneration) state.shoutsInFlight = false;
    }
}

async function refreshRankings() {
    if (!pluginEnabled('rankings')) return;
    const viewer = sidebarViewerGeneration;
    try {
        const result = await request('/api/rankings');
        if (viewer !== sidebarViewerGeneration) return;
        state.rankings = result.data || [];
        renderSidebarRankings();
    } catch (_) {
        const ranking = $('#sidebar-rankings');
        if (viewer === sidebarViewerGeneration && ranking) ranking.innerHTML = `<p class="right-note">${tx('ui.rankings.unavailable')}</p>`;
    }
}
function renderSidebarRankings(){const el=$('#sidebar-rankings');if(!el)return;el.innerHTML=state.rankings.length?state.rankings.slice(0,5).map((u,i)=>`<div class="ranking-row"><span class="rank-position ${i===0?'first':''}">${String(i+1).padStart(2,'0')}</span>${avatar(u,'small')}<div class="ranking-info"><strong>${e(u.name)}</strong><small>${e(u.badge||tr('ui.rankings.member'))}</small></div><div class="ranking-score">${count(u.score)}<small>${e(noun(u.score,'points').toUpperCase())}</small></div></div>`).join(''):`<div class="empty-state compact"><p>${tx('ui.rankings.empty_sidebar')}</p></div>`;}

function routeInfo(){const h=location.hash.replace(/^#\/?/,'');const [path,qs]=h.split('?');const parts=(path||'').split('/');return {name:parts[0]||'home',id:Number(parts[1])||null,query:new URLSearchParams(qs||'')};}
function setHeader(title,subtitle,eyebrow=tr('ui.nav.community')){ $('#page-title').innerHTML=title.endsWith('.')?e(title.slice(0,-1))+'<span>.</span>':e(title);$('#page-subtitle').textContent=subtitle;$('#page-eyebrow').textContent=eyebrow;$('#topbar-label').textContent=title; }
function updateNav(route) {
    $$('[data-nav], [data-category-nav]').forEach(link => {
        const current = link.dataset.categoryNav
            ? route.name === 'category' && Number(link.dataset.categoryNav) === route.id
            : link.dataset.nav === route.name;
        link.classList.toggle('active', current);
        if (current) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
    });
    closeSidebar();
}
async function navigate() {
    if (!state.bootstrap) return;
    flushDrafts();
    const pendingRead = finishReadTracking();
    const token = ++state.viewToken;
    const route = routeInfo();
    const unreadJump = route.name === 'thread' && route.id === state.thread?.thread.id && route.query.get('unread') === '1';
    const focused = document.activeElement;
    const followingFocus = route.name === 'following' && focused?.closest('.wx-follow-filters')
        ? (focused.id ? '#' + focused.id : '.wx-follow-filters nav [aria-current="page"]')
        : null;
    const feedFilterFocus = ['saved', 'search'].includes(route.name) && focused?.id && focused.closest('.wx-feed-filters')
        ? '#' + focused.id
        : null;
    const searchShortcutUsed = route.name === 'search' && focused?.matches('[data-search-shortcut]') && focused.hash === location.hash;
    const topicSortFocused = focused?.closest('.wx-topic-sort');
    const mailboxNav = route.name === 'messages' ? focused?.closest('.wx-mailbox-nav, .private-message-pager') : null;
    const mailboxConversationFocused = route.name === 'messages' && focused?.dataset.action === 'mailbox-conversation';
    const mailboxSearchFocused = route.name === 'messages' && ['mailbox-query', 'mailbox-partner'].includes(focused?.id)
        ? focused.id : null;
    if (route.name !== 'messages' || mailboxSearch?.account !== state.user?.id) mailboxSearch = null;
    if (route.name !== 'messages') clearPrivateMessageReplyDrafts();
    if (route.name !== 'thread' || threadPostSearchFilters?.thread !== route.id
        || threadPostSearchFilters.account !== state.user?.id) threadPostSearchFilters = null;
    if (route.name !== 'thread' || threadAttachmentFilters?.thread !== route.id) threadAttachmentFilters = null;
    state.route = route;
    state.thread = null;
    state.page = state.threadPage = Number(route.query.get('page')) || 1;
    const sort = route.query.get('sort');
    state.sort = sort && (sort !== 'recently_saved' || route.name === 'saved') ? sort : 'latest';
    updateNav(route);
    $('#main-content').classList.remove('wx-thread-page');
    $('#main-content').classList.toggle('wx-home', route.name === 'home');
    const view = $('#view');
    const content = (route.name === 'messages' && mailboxContent(view)) || view;
    view.setAttribute('aria-busy', 'true');
    content.innerHTML = loading();
    if (quickSearchDialog.open) quickSearchDialog.close();
    if (dialog.open && $('[data-form="thread-post-search"], [data-form="thread-attachments"], [data-form="post-jump"], [data-attachment-gallery]', dialog)) closeDialog();
    $('#workspace-grid').classList.toggle('chat-view', route.name === 'chat');
    try {
        if ((route.name === 'following' || unreadJump) && pendingRead) {
            await pendingRead;
            if (token !== state.viewToken) return;
        }
        if(['home','latest','category','search','saved','following'].includes(route.name)){await renderFeed(route,token);}
        else if(route.name==='categories'){renderDirectory(route);}
        else if(route.name==='thread'&&route.id){await renderThread(route.id,token);}
        else if(route.name==='rankings'){await renderRankings(token);}
        else if(route.name==='messages'){await renderPrivateMessages(route, token);}
        else if(route.name==='chat'){setHeader(tr('ui.shout.header'),tr('ui.shout.subtitle'),tr('ui.shout.eyebrow'));view.innerHTML=pluginEnabled('shoutbox')?`<div class="notice" style="margin-top:0">${tx('ui.shout.notice')}</div>${shoutPanel(true)}`:`<div class="panel">${empty(tr('ui.shout.disabled'),tr('ui.shout.disabled_help'),'chat')}</div>`;paintShouts();await refreshShouts(true);}
        else if(route.name==='login'){setHeader(tr('ui.page.login_title'),tr('ui.page.login_subtitle'));view.innerHTML='<div class="panel">'+empty(tr('ui.page.join'),tr('ui.page.join_help'),'users',`<button class="button button-primary" data-action="login">${tx('ui.auth.sign_in')}</button>`)+'</div>';authModal('login');}
        else if(route.name==='reset-password'){setHeader(tr('ui.auth.reset_title'),tr('ui.auth.reset_subtitle'));view.innerHTML=`<div class="panel">${empty(tr('ui.auth.reset_title'),tr('ui.auth.reset_subtitle'),'lock')}</div>`;resetPasswordModal(route);}
        else if(route.name==='profile'){renderProfile();}
        else if(route.name==='admin'){await renderAdmin(token);}
        else {setHeader(tr('ui.page.not_found_title'),tr('ui.page.not_found_subtitle'));view.innerHTML=`<div class="panel">${empty(tr('ui.page.space_missing'),tr('ui.page.space_missing_help'),'search',`<a class="button button-primary" href="#/">${tx('ui.page.back_to_forum')}</a>`)}</div>`;}
    } catch (err) {
        if (token !== state.viewToken) return;
        const title = err.status === 404 ? tr('ui.page.content_missing')
            : err.status === 403 ? tr('ui.page.private') : tr('ui.page.load_failed');
        const denied = err.status === 401 || err.status === 403;
        const retry = `<button class="button button-secondary" data-action="retry-view">${tx('ui.common.retry')}</button>`;
        const clearSearch = route.name === 'messages' && mailboxSearch && !denied
            ? `<button type="button" class="button button-ghost" data-action="clear-mailbox-search">${tx(mailboxSearch.conversation ? 'ui.messages.close_conversation' : 'ui.messages.search_clear')}</button>`
            : '';
        const target = denied ? view : content;
        if (route.name === 'messages' && denied) {
            mailboxSearch = null;
            clearPrivateMessageReplyDrafts();
            setUnreadMessages(0);
        }
        target.innerHTML = `<div class="panel">${empty(title, err.message, err.status === 403 ? 'lock' : 'alert', retry + clearSearch)}</div>`;
    } finally {
        if (token === state.viewToken) {
            view.setAttribute('aria-busy', 'false');
            paintIcons(view);
            startVisibleSidebar();
            void refreshUnreadMessages();
            if (followingFocus) $(followingFocus, view)?.focus({preventScroll: true});
            if (feedFilterFocus) ($(feedFilterFocus, view) || $(`#${route.name}-query`, view))?.focus({preventScroll: true});
            if (searchShortcutUsed && document.activeElement === document.body) $('#search-query', view)?.focus();
            if (topicSortFocused) $('.wx-topic-sort [aria-pressed="true"]', view)?.focus({preventScroll: true});
            if (mailboxSearchFocused) $(`#${mailboxSearchFocused}`, view)?.focus({preventScroll: true});
            if (mailboxConversationFocused) $('.wx-mailbox-heading h2', view)?.focus();
            if (mailboxNav) {
                const activeFolder = $('.wx-mailbox-nav [aria-current="page"]', view);
                if (mailboxNav.classList.contains('wx-mailbox-nav')) activeFolder?.focus();
                else ($('.private-message-pager [aria-current="page"]', view) || activeFolder)?.focus({preventScroll: true});
            }
        }
    }
}
function welcomePanel() {
    if (!pluginEnabled('welcome')) return '';
    const settings = state.bootstrap.settings || {};
    const action = state.user ? 'new-topic' : settings.registration_open ? 'register' : 'login';
    const actionLabel = state.user ? tr('ui.welcome.start')
        : settings.registration_open ? tr('ui.welcome.join') : tr('ui.auth.sign_in');
    return `<section class="wx-welcome" aria-labelledby="welcome-title">
        <div class="wx-welcome-copy">
            <h2 id="welcome-title">${e(settings.welcome_title || tr('ui.footer.slogan'))}</h2>
            <p>${e(settings.welcome_text || tr('ui.welcome.default_text'))}</p>
            <div class="wx-welcome-actions">
                <button type="button" class="button button-primary" data-action="${action}">${e(actionLabel)}${icon('arrow-right')}</button>
                <button type="button" class="button button-ghost" data-action="quick-search">${icon('search')}${tx('ui.quick_search.open')}</button>
            </div>
        </div>
    </section>`;
}

function categoryCards(categories, allCategories) {
    const categoriesById = new Map(allCategories.map(category => [category.id, category]));
    return `<div class="wx-category-grid">${categories.map(category => {
        const parent = categoriesById.get(category.parent_id);
        return `<a href="#/category/${Number(category.id)}" class="wx-category-card" style="--tone:${tone(category.color)}">
            <span class="space-icon">${icon(category.icon || 'layers')}</span>
            ${icon('arrow-up-right', 'wx-category-arrow')}
            <div class="wx-category-copy">
                ${parent ? `<small>${e(parent.name)}</small>` : ''}
                <h3>${e(category.name)}</h3>
                ${category.description ? `<p>${e(category.description)}</p>` : ''}
                <span class="wx-category-meta">${e(counted(category.threads_count, 'topics'))}${category.is_private ? e(tr('ui.common.private_suffix')) : ''}</span>
            </div>
        </a>`;
    }).join('')}</div>`;
}

function feedCategories(route) {
    const categories = state.bootstrap.categories || [];
    const home = route.name === 'home';
    const list = home ? categories.filter(category => !category.parent_id).slice(0, 3)
        : categories.filter(category => category.parent_id === route.id);
    if (!list.length && (!home || !categories.length)) return '';
    return `<section class="wx-category-section" aria-labelledby="feed-categories-title">
        <div class="section-heading">
            <h2 id="feed-categories-title">${home ? tx('ui.directory.title') : tx('ui.directory.subcategories')}</h2>
            ${home ? `<a class="wx-directory-link" href="#/categories">${tx('ui.directory.view_all')}${icon('arrow-right')}</a>` : ''}
        </div>
        ${list.length ? categoryCards(list, categories) : ''}
    </section>`;
}

function categorySearchText(value) {
    return value.toLocaleLowerCase(activeLocale()).normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ł', 'l');
}

function renderDirectory(route) {
    const categories = state.bootstrap.categories || [];
    const view = $('#view');
    setHeader(tr('ui.directory.title'), tr('ui.directory.subtitle'));
    if (!categories.length) {
        view.innerHTML = `<div class="panel">${empty(tr('ui.nav.no_categories'), tr('ui.directory.empty'), 'layers')}</div>`;
        return;
    }
    const term = (route.query.get('q') || '').slice(0, 150);
    view.innerHTML = `<section aria-label="${tx('ui.directory.title')}">
        <div class="panel wx-directory-search" role="search" aria-label="${tx('ui.directory.search')}">
            <label class="field" for="directory-query"><span>${tx('ui.directory.search')}</span><input id="directory-query" type="search" maxlength="150" value="${e(term)}" autocomplete="off" aria-controls="directory-results"></label>
            <button type="button" class="button button-secondary wx-directory-clear" hidden>${tx('ui.directory.clear_search')}</button>
            <p id="directory-count" role="status"></p>
        </div>
        <div id="directory-results" class="wx-directory-results">
            ${categoryCards(categories, categories)}
            <div class="panel wx-directory-no-match" hidden>${empty(tr('ui.directory.no_matches'), tr('ui.feed.search_empty_help'), 'search')}</div>
        </div>
    </section>`;

    const input = $('#directory-query', view);
    const clear = $('.wx-directory-clear', view);
    const status = $('#directory-count', view);
    const emptyResults = $('.wx-directory-no-match', view);
    const names = new Map(categories.map(category => [category.id, category.name]));
    const entries = $$('.wx-category-card', view).map((card, index) => {
        const category = categories[index];
        const metadata = [category.name, category.description, names.get(category.parent_id)].filter(Boolean);
        return {card, text: categorySearchText(metadata.join(' '))};
    });

    function applySearch(keepInAddress = true) {
        const query = input.value.trim();
        const words = categorySearchText(query).split(/\s+/u).filter(Boolean);
        let total = 0;
        for (const {card, text} of entries) {
            card.hidden = !words.every(word => text.includes(word));
            if (!card.hidden) total++;
        }
        const label = counted(total, 'categories');
        if (status.textContent !== label) status.textContent = label;
        emptyResults.hidden = total > 0;
        clear.hidden = !input.value;
        if (keepInAddress) {
            const address = '#/categories' + (query ? '?' + new URLSearchParams({q: query}) : '');
            if (address !== location.hash) history.replaceState(history.state, '', address);
        }
    }

    input.addEventListener('input', event => {
        if (!event.isComposing) applySearch();
    });
    input.addEventListener('compositionend', () => applySearch());
    clear.addEventListener('click', () => {
        input.value = '';
        applySearch();
        input.focus();
    });
    applySearch(false);
}
function categoryTag(category){return category?`<a class="tag" href="#/category/${Number(category.id)}" style="--tone:${tone(category.color)}">${e(category.name)}</a>`:'';}

function categoryPath(category, categoriesById) {
    const path = [];
    const seen = new Set();
    for (let current = category; current && !seen.has(current.id); current = categoriesById.get(current.parent_id)) {
        seen.add(current.id);
        path.push(current);
    }
    return path.reverse();
}

function categoryBreadcrumbs(category, inThread = false) {
    const categoriesById = new Map((state.bootstrap.categories || []).map(item => [item.id, item]));
    const items = [
        {name: tr('ui.common.forum'), href: '#/'},
        {name: tr('ui.directory.title'), href: '#/categories'},
        ...categoryPath(category, categoriesById).map(item => ({name: item.name, href: `#/category/${Number(item.id)}`})),
    ];
    if (inThread) items.push({name: tr('ui.topic.topic')});
    return `<nav class="breadcrumb" aria-label="${tx('ui.directory.breadcrumb')}"><ol>${items.map((item, index) => `<li>
        ${index ? icon('chevron-right') : ''}
        ${index === items.length - 1 ? `<span aria-current="page">${e(item.name)}</span>` : `<a href="${item.href}">${e(item.name)}</a>`}
    </li>`).join('')}</ol></nav>`;
}

function categoryNavigation(category, categories) {
    const query = new URLSearchParams({category: String(category.id)});
    if (categories.some(item => item.parent_id === category.id)) query.set('include_subcategories', '1');
    return `<div class="wx-category-navigation">
        ${categoryBreadcrumbs(category)}
        <a class="button button-ghost wx-category-search" href="#/search?${e(query.toString())}" data-search-shortcut>${icon('search')}${tx('ui.feed.search_this_category')}</a>
    </div>`;
}

function bookmarkAction(bookmarked) {
    return bookmarked ? tr('ui.topic.remove_bookmark') : tr('ui.topic.save');
}

async function changeBookmark(button, id) {
    if (!ensureAuth()) return;
    const account = state.user.id;
    const hash = location.hash;
    const rowIndex = $$('#forum-list .wx-topic-bookmark').indexOf(button);
    const method = button.getAttribute('aria-pressed') === 'true' ? 'DELETE' : 'PUT';
    const {bookmarked} = await request(`/api/threads/${id}/bookmark`, {method});
    if (state.user?.id !== account) return;

    if (state.thread?.thread.id === id) state.thread.thread.bookmarked = bookmarked;
    toast(bookmarked ? tr('ui.topic.saved_to_collection') : tr('ui.topic.removed_from_saved'));
    if (routeInfo().name === 'saved') {
        const listVersion = state.viewToken + 1;
        await navigate();
        if (hash === location.hash && rowIndex >= 0 && state.viewToken === listVersion) {
            const buttons = $$('#forum-list .wx-topic-bookmark');
            (buttons[rowIndex] || buttons.at(-1) || $('#saved-query') || $('#main-content')).focus({preventScroll: true});
        }
        return;
    }

    for (const control of $$(`[data-action="bookmark"][data-id="${id}"]`)) {
        control.setAttribute('aria-pressed', String(bookmarked));
        control.title = bookmarkAction(bookmarked);
        const label = $('[data-bookmark-label]', control);
        if (label) {
            control.classList.toggle('button-primary', bookmarked);
            control.classList.toggle('button-secondary', !bookmarked);
            label.textContent = bookmarked ? tr('ui.topic.saved') : tr('ui.topic.save');
        }
    }
}

function topicRow(topic, term = '') {
    const url = `#/thread/${Number(topic.id)}`;
    const match = topic.matching_post;
    const excerpt = match?.excerpt ?? topic.excerpt;
    const timestamp = topic.updated_at || topic.created_at;
    const relativeActivity = relative(timestamp);
    const activity = `<time title="${e(dateTitle(timestamp))}">${e(relativeActivity)}</time>`;
    return `<article class="topic-row${state.user ? ' wx-topic-row-personal' : ''}">
        ${avatar(topic.author)}
        <div class="topic-row-content">
            <div class="topic-tags">
                ${categoryTag(topic.category)}
                ${topic.is_pinned ? `<span class="tag tag-pinned">${icon('pin')}${tx('ui.topic.pinned')}</span>` : ''}
                ${topic.is_locked ? `<span class="tag tag-neutral">${icon('lock')}${tx('ui.topic.closed')}</span>` : ''}
                ${topic.first_unread_post_id ? `<a class="tag wx-unread-link" href="${url}?unread=1">${icon('spark')}${tx('ui.follow.new_replies')}</a>` : ''}
                ${topic.category?.is_private ? `<span class="tag tag-private">${icon('lock')}${tx('ui.topic.private')}</span>` : ''}
            </div>
            <a href="${url}" class="topic-title">${highlightSearchText(topic.title, term)}</a>
            ${excerpt ? `<p class="topic-excerpt">${highlightSearchText(excerpt, term.replace(/\s+/gu, ' '))}</p>` : ''}
            <div class="topic-meta">
                <span class="author-name">${e(topic.author?.name || tr('ui.user.fallback'))}</span><span class="meta-dot">·</span>
                ${topic.replies_count > 0 ? `<a class="wx-latest-activity" href="${url}?latest=1" aria-label="${tx('ui.topic.latest_activity', {title: topic.title, time: relativeActivity})}">${activity}${icon('arrow-up-right')}</a>` : activity}
                ${match ? `<span class="meta-dot">·</span><a class="wx-thread-match" href="${url}?post=${Number(match.id)}">${tx('ui.feed.matching_post')}${icon('arrow-up-right')}</a>` : ''}
            </div>
            ${topic.first_unread_post_id ? `<button type="button" class="text-button wx-mark-thread-read" data-action="mark-thread-read" data-id="${Number(topic.id)}" aria-label="${tx('ui.follow.mark_read_label', {title: topic.title})}">${icon('check-circle')}${tx('ui.follow.mark_read')}</button>` : ''}
        </div>
        <div class="wx-topic-row-actions">
            ${state.user ? `<button type="button" class="icon-button wx-topic-bookmark" data-action="bookmark" data-id="${Number(topic.id)}" aria-pressed="${Boolean(topic.bookmarked)}" aria-label="${tx('ui.topic.bookmark_label', {title: topic.title})}" title="${e(bookmarkAction(topic.bookmarked))}">${icon('bookmark')}</button>` : ''}
            <a href="${url}" class="topic-stats" aria-label="${e(counted(topic.replies_count, 'replies'))}, ${e(counted(topic.views, 'views'))}">
                <span>${icon('message')}${compact(topic.replies_count)}</span><span class="stat-views">${icon('eye')}${compact(topic.views)}</span>
            </a>
        </div>
    </article>`;
}

function feedCategoryOptions(categories, categoryId) {
    const names = new Map(categories.map(category => [category.id, category.name]));
    const unavailable = categoryId && !names.has(categoryId);
    return `<option value="">${tx('ui.follow.all_categories')}</option>
        ${unavailable ? `<option value="${categoryId}" disabled selected>${tx('ui.follow.category_unavailable')}</option>` : ''}
        ${categories.map(category => {
            const parent = names.get(category.parent_id);
            const name = parent ? `${parent} / ${category.name}` : category.name;
            return `<option value="${Number(category.id)}"${category.id === categoryId ? ' selected' : ''}>${e(name)}</option>`;
        }).join('')}`;
}

function followingFilters(categories, categoryId, unread, term) {
    const url = (onlyUnread) => {
        const params = new URLSearchParams();
        if (categoryId) params.set('category', String(categoryId));
        if (term) params.set('q', term);
        if (onlyUnread) params.set('unread', '1');
        return '#/following' + (params.size ? '?' + params : '');
    };
    return `<div class="wx-follow-filters">
        ${feedFilters('following', categories, categoryId, term)}
        <nav class="topic-tabs" aria-label="${tx('ui.follow.filter')}">
            <a href="${e(url(false))}" class="topic-tab${unread ? '' : ' active'}"${unread ? '' : ' aria-current="page"'}>${icon('bell')}${tx('ui.follow.all')}</a>
            <a href="${e(url(true))}" class="topic-tab${unread ? ' active' : ''}"${unread ? ' aria-current="page"' : ''}>${icon('spark')}${tx('ui.follow.unread')}</a>
        </nav>
    </div>`;
}

function feedFilters(collection, categories, categoryId, term, {titlesOnly = false, includeSubcategories = false} = {}) {
    const labels = {following: 'ui.follow.search', saved: 'ui.feed.saved_search', search: 'ui.feed.search_query'};
    const searchLabel = tx(labels[collection]);
    return `<form class="wx-feed-filters" data-form="${collection}-filters" role="search" aria-label="${searchLabel}">
        <label class="field" for="${collection}-query">
            <span>${searchLabel}</span>
            <input id="${collection}-query" name="q" type="search" value="${e(term)}" maxlength="150" autocomplete="off">
        </label>
        ${categories.length || categoryId ? `<label class="field" for="${collection}-category">
            <span>${tx('ui.topic.category')}</span>
            <select id="${collection}-category" name="category">${feedCategoryOptions(categories, categoryId)}</select>
        </label>` : ''}
        ${collection === 'search' ? `<label class="field" for="search-scope">
            <span>${tx('ui.feed.search_scope')}</span>
            <select id="search-scope" name="titles_only">
                <option value="">${tx('ui.feed.search_titles_and_posts')}</option>
                <option value="1"${titlesOnly ? ' selected' : ''}>${tx('ui.feed.search_titles_only')}</option>
            </select>
        </label>` : ''}
        ${collection === 'search' && (categories.length || categoryId) ? `<label class="checkbox-field wx-search-subcategories">
            <input type="checkbox" id="search-subcategories" name="include_subcategories" value="1"${includeSubcategories ? ' checked' : ''}${categoryId ? '' : ' disabled'}>
            <span>${tx('ui.feed.search_subcategories')}</span>
        </label>` : ''}
        <div class="wx-feed-filter-actions">
            <button type="submit" id="${collection}-filter-submit" class="button button-secondary">${icon('search')}${tx('ui.feed.saved_filter_apply')}</button>
            ${term || categoryId || titlesOnly ? `<button type="button" id="${collection}-filter-clear" class="button button-ghost" data-action="clear-${collection}-filters">${tx('ui.feed.saved_filter_clear')}</button>` : ''}
        </div>
    </form>`;
}

function searchEmptyState(route, category, hasTitleFilter) {
    const title = tr('ui.feed.search_empty');
    if (!category && !hasTitleFilter) return [title, tr('ui.feed.search_empty_help'), 'search'];

    const query = new URLSearchParams(route.query);
    query.delete('page');
    if (hasTitleFilter) {
        query.delete('titles_only');
    } else {
        query.delete('category');
        query.delete('include_subcategories');
    }
    const url = '#/search' + (query.size ? '?' + query : '');
    const label = hasTitleFilter ? 'ui.feed.search_include_posts' : 'ui.feed.search_all_categories';
    const hint = hasTitleFilter ? 'ui.feed.search_titles_empty_help' : 'ui.feed.search_category_empty_help';
    return [title, tr(hint), 'search',
        `<a class="button button-secondary" href="${e(url)}" data-search-shortcut>${icon('search')}${tx(label)}</a>`];
}

async function renderFeed(route, token) {
    const view = $('#view');
    const categories = state.bootstrap.categories || [];
    const category = categories.find(item => item.id === route.id);
    const term = route.query.get('q') || '';
    const following = route.name === 'following';
    const saved = route.name === 'saved';
    const search = route.name === 'search';
    const titlesOnly = search && route.query.get('titles_only') === '1';
    const hasFilters = saved || following || search;
    const filterTerm = hasFilters ? Array.from(term.trim()).slice(0, 150).join('') : '';
    const unread = following && route.query.get('unread') === '1';
    const categoryParam = Number(route.query.get('category'));
    const filterCategory = hasFilters && Number.isSafeInteger(categoryParam) && categoryParam > 0 ? categoryParam : null;
    const includeSubcategories = search && filterCategory !== null && route.query.get('include_subcategories') === '1';
    const shareResults = search && (filterTerm || filterCategory);
    const headings = {
        home: [state.bootstrap.settings?.site_name || 'WojteX Forum', state.bootstrap.settings?.tagline || tr('ui.feed.home_subtitle')],
        latest: [tr('ui.feed.latest_title'), tr('ui.feed.latest_subtitle')],
        category: [category?.name || tr('ui.feed.category_title'), category?.description || tr('ui.feed.category_subtitle')],
        search: [tr('ui.feed.search_title'), filterTerm ? tr('ui.feed.search_subtitle', {query: filterTerm}) : ''],
        saved: [tr('ui.feed.saved_title'), tr('ui.feed.saved_subtitle')],
        following: [tr('ui.follow.title'), tr('ui.follow.subtitle')]
    };
    const eyebrow = {home: '', following: '', category: tr('ui.feed.eyebrow_category')};
    setHeader(...headings[route.name], eyebrow[route.name] ?? tr('ui.feed.eyebrow'));
    if ((saved || following) && !state.user) {
        const help = following
            ? [tr('ui.follow.title'), tr('ui.follow.login_help'), 'bell']
            : [tr('ui.feed.saved_empty_title'), tr('ui.feed.saved_login_help'), 'bookmark'];
        view.innerHTML = `<div class="panel">${empty(...help, `<button class="button button-primary" data-action="login">${tx('ui.auth.sign_in')}</button>`)}</div>`;
        return;
    }

    const query = new URLSearchParams({sort: state.sort, page: String(state.page)});
    if (route.name === 'category') query.set('category', String(route.id));
    if (filterTerm) query.set('q', filterTerm);
    if (titlesOnly) query.set('titles_only', '1');
    if (saved) query.set('bookmarked', '1');
    if (following) query.set('following', '1');
    if (filterCategory) query.set('category', String(filterCategory));
    if (includeSubcategories) query.set('include_subcategories', '1');
    if (unread) query.set('unread', '1');
    const results = await request('/api/threads?' + query);
    if (token !== state.viewToken) return;
    if (hasFilters && results.current_page > results.last_page) {
        $('#main-content').focus({preventScroll: true});
        updateRouteQuery({page: results.last_page > 1 ? results.last_page : null});
        return;
    }

    const headingsByFeed = {
        search: tr('ui.feed.search_results'),
        saved: tr('ui.feed.saved_discussions'),
        following: tr('ui.follow.list_title')
    };
    const noResults = {
        search: searchEmptyState(route, filterCategory, titlesOnly && Boolean(filterTerm)),
        saved: filterTerm || filterCategory
            ? [tr('ui.feed.saved_filter_empty'), tr('ui.feed.saved_filter_empty_help'), 'search']
            : [tr('ui.feed.collection_empty'), tr('ui.feed.collection_empty_help'), 'bookmark'],
        following: filterTerm ? [tr('ui.follow.search_empty'), tr('ui.follow.search_empty_help'), 'search'] : filterCategory ? [
            unread ? tr('ui.follow.caught_up') : tr('ui.follow.category_empty'),
            unread ? tr('ui.follow.category_caught_up') : tr('ui.follow.category_empty_help'),
            unread ? 'check-circle' : 'bell',
            `<a class="button button-secondary" href="#/following${unread ? '?unread=1' : ''}">${tx('ui.follow.all_categories')}</a>`
        ] : unread ? [tr('ui.follow.caught_up'), tr('ui.follow.caught_up_help'), 'check-circle']
            : [tr('ui.follow.empty'), tr('ui.follow.empty_help'), 'bell', `<a class="button button-secondary" href="#/latest">${tx('ui.nav.latest')}</a>`]
    };
    const firstTopic = [tr('ui.feed.first_discussion'), tr('ui.feed.first_help'), 'message', `<button class="button button-secondary" data-action="new-topic">${icon('plus')}${tx('ui.topic.create')}</button>`];
    const sorting = [
        ['latest', 'clock', tx(saved ? 'ui.feed.saved_latest_activity' : 'ui.feed.latest')],
        ['newest', 'spark', tx('ui.feed.newest')],
        ['popular', 'fire', tx('ui.feed.popular')],
        ['unanswered', 'message', tx('ui.feed.unanswered')]
    ];
    if (saved) sorting.unshift(['recently_saved', 'bookmark', tx('ui.feed.recently_saved')]);
    const controls = following
        ? followingFilters(categories, filterCategory, unread, filterTerm)
        : `<div class="topic-tabs wx-topic-sort" role="group" aria-label="${tx('ui.feed.sort_label')}">
            ${sorting.map(([value, symbol, label]) => `<button type="button" class="topic-tab ${state.sort === value ? 'active' : ''}" aria-pressed="${state.sort === value}" data-action="sort" data-sort="${value}">${icon(symbol)}${label}</button>`).join('')}
        </div>`;
    view.innerHTML = `
        ${route.name === 'home' ? welcomePanel() : ''}
        ${route.name === 'category' && category ? categoryNavigation(category, categories) : ''}
        ${category?.is_private ? `<div class="private-category-banner">${icon('lock')} ${tx('ui.feed.private_notice')}</div>` : ''}
        ${['home', 'category'].includes(route.name) ? feedCategories(route) : ''}
        <section class="panel threads-panel" id="forum-list" aria-labelledby="discussion-heading">
            <div class="discussion-toolbar${shareResults ? ' wx-search-results-toolbar' : ''}">
                <h2 id="discussion-heading">${e(headingsByFeed[route.name] || tr('ui.feed.discussions_title'))}</h2>
                <small>${e(counted(results.total, 'topics'))}</small>
                ${shareResults ? `<button type="button" class="button button-ghost" data-action="copy-search-link">${icon('link')}${tx('ui.feed.copy_search_link')}</button>` : ''}
            </div>
            ${saved || search ? feedFilters(route.name, categories, filterCategory, filterTerm, {titlesOnly, includeSubcategories}) : ''}
            ${controls}
            <div>${results.data?.length ? results.data.map(topic => topicRow(topic, filterTerm)).join('') : empty(...(noResults[route.name] || firstTopic))}</div>
            ${pagination(results.current_page || 1, results.last_page || 1, results.total || 0)}
        </section>`;
}
function pagination(current, last, total, label = 'topics') {
    if (last <= 1) return '';
    return `<nav class="pagination" aria-label="${tx('ui.pagination.navigation')}">
        <span>${tx('ui.pagination.summary', {current: count(current), last: count(last), total: counted(total, label)})}</span>
        <div class="pagination-actions">
            <button type="button" class="button button-ghost" data-action="page" data-page="${current - 1}" ${current <= 1 ? 'disabled' : ''} aria-label="${tx('ui.pagination.previous')}">${icon('arrow-left')}</button>
            ${pageJumpForm(current, last)}
            <button type="button" class="button button-ghost" data-action="page" data-page="${current + 1}" ${current >= last ? 'disabled' : ''} aria-label="${tx('ui.pagination.next')}">${icon('arrow-right')}</button>
        </div>
    </nav>`;
}

function pageJumpForm(current, last) {
    return `<form data-form="page-jump" class="wx-page-jump">
        <input type="number" name="page" min="1" max="${last}" step="1" value="${current}" inputmode="numeric" required aria-label="${tx('ui.pagination.page_number')}">
        <button type="submit" class="button button-secondary">${tx('ui.pagination.jump')}</button>
    </form>`;
}

function goToPage(page) {
    if (state.route?.name === 'messages') {
        $('.private-message-pager [aria-current="page"]')?.focus({preventScroll: true});
        updateRouteQuery({page: page === 1 ? null : page});
        return;
    }
    const next = {page};
    if (state.route?.name === 'thread') Object.assign(next, {post: null, section: null, number: null, unread: null, latest: null});
    $('#main-content').focus({preventScroll: true});
    updateRouteQuery(next);
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    window.scrollTo({top: 0, behavior});
}
async function renderThread(id,token){
    const query = new URLSearchParams();
    const targetPost = state.route.query.get('post');
    const targetNumber = state.route.query.get('number');
    const unread = state.route.query.get('unread') === '1';
    const latest = state.route.query.get('latest') === '1';
    if (targetPost) query.set('post', targetPost);
    if (targetNumber) query.set('number', targetNumber);
    if (unread) query.set('unread', '1');
    if (latest) query.set('latest', '1');
    if ((!targetPost && !targetNumber && !unread && !latest) || state.route.query.has('page')) query.set('page', state.threadPage);
    const r=await request(`/api/threads/${id}?${query}`);
    if(token!==state.viewToken)return;
    state.thread=r;
    state.threadPage = r.page;
    const t=r.thread;
    const canReply=isMod()||(!t.is_locked&&(!state.user||r.can_reply!==false));
    setHeader(t.title,'',t.category?.name||tr('ui.topic.discussion'));
    $('#main-content').classList.add('wx-thread-page');
    $('#view').innerHTML=`
        ${categoryBreadcrumbs(t.category, true)}
        <section class="panel thread-head" aria-labelledby="thread-title">
            <div class="topic-tags">${categoryTag(t.category)}${t.is_pinned?`<span class="tag tag-pinned">${icon('pin')}${tx('ui.topic.pinned')}</span>`:''}${t.is_locked?`<span class="tag tag-neutral">${icon('lock')}${tx('ui.topic.closed')}</span>`:''}</div>
            <h1 id="thread-title">${e(t.title)}</h1>
            <div class="topic-meta">${avatar(t.author,'small')}<span class="author-name">${e(t.author?.name||tr('ui.user.fallback'))}</span><span class="meta-dot">·</span><time title="${e(dateTitle(t.created_at))}">${e(relative(t.created_at))}</time><span class="meta-dot">·</span><span>${e(counted(t.views,'views'))}</span></div>
            <div class="thread-head-actions">
                ${canReply?`<button class="button button-primary" data-action="focus-reply">${icon('message')}${tx('ui.topic.reply')}</button>`:''}
                <a class="button button-secondary" href="#/thread/${id}?unread=1" data-action="thread-first-unread"${r.follow?.first_unread_post_id ? '' : ' hidden'}>${icon('spark')}${tx('ui.follow.jump_unread')}</a>
                ${r.page > 1 ? `<button type="button" class="button button-secondary" data-action="page" data-page="1">${icon('arrow-left')}${tx('ui.topic.first_page')}</button>` : ''}
                ${r.total_posts > 1 ? `<a class="button button-secondary" href="#/thread/${id}?latest=1">${icon('chevron-down')}${tx('ui.topic.latest_post')}</a>` : ''}
                ${r.total_posts > 1 ? `<button type="button" class="button button-secondary" data-action="post-jump">${icon('list')}${tx('ui.topic.jump_to_post')}</button>` : ''}
                <button type="button" class="button button-secondary" data-action="thread-post-search">${icon('search')}${tx('ui.thread_search.open')}</button>
                <button type="button" class="button button-secondary" data-action="thread-attachments">${icon('paperclip')}${tx('ui.attachment.thread_title')}</button>
                <button type="button" class="button ${t.bookmarked ? 'button-primary' : 'button-secondary'}" data-action="bookmark" data-id="${id}" aria-pressed="${!!t.bookmarked}" aria-label="${tx('ui.topic.save')}" title="${e(bookmarkAction(t.bookmarked))}">${icon('bookmark')}<span data-bookmark-label>${t.bookmarked ? tx('ui.topic.saved') : tx('ui.topic.save')}</span></button>
                <button type="button" class="button button-secondary wx-follow-button" data-action="follow-thread" data-id="${id}" aria-label="${tx('ui.follow.follow')}" aria-pressed="${!!r.follow}">${followButtonContent(r.follow)}</button>
                <button class="button button-ghost" data-action="copy-thread">${icon('link')}${tx('ui.topic.copy')}</button>
            </div>
            ${isMod()?`<details class="thread-moderation"><summary>${icon('shield')}${tx('ui.topic.moderation')}</summary><div class="thread-head-actions">
                ${r.can_review_with_assistant ? `<a class="button button-small button-ghost" href="#/admin?assistant_topic=${id}">${icon('spark')}${tx('ui.assistant.tab')}</a>` : ''}
                <button class="button button-small button-ghost" data-action="toggle-lock" data-id="${id}">${icon(t.is_locked?'unlock':'lock')}${e(t.is_locked?tr('ui.common.open'):tr('ui.common.close'))}</button>
                <button class="button button-small button-ghost" data-action="toggle-pin" data-id="${id}">${icon('pin')}${e(t.is_pinned?tr('ui.topic.unpin'):tr('ui.topic.pin'))}</button>
                <button class="button button-small button-danger" data-action="delete-thread" data-id="${id}">${icon('trash')}${tx('ui.topic.delete')}</button>
            </div></details>`:''}
        </section>
        <div class="posts-list">${r.posts.map((post, index) => {
            const startsUnread = post.id === r.follow?.first_unread_post_id;
            const separator = startsUnread ? `<div class="wx-unread-divider" role="separator" aria-label="${tx('ui.follow.new_replies')}"><span aria-hidden="true">${tx('ui.follow.new_replies')}</span></div>` : '';
            return separator + postCard(post, (r.page - 1) * 40 + index + 1);
        }).join('')}</div>
        ${pagination(r.page||1,r.last_page||1,r.total_posts||r.posts?.length||0,'posts')}${replyForm(t)}`;

    const view = $('#view');
    addPostContents(view, id);
    collapseLongQuotes(view);
    addCodeControls(view);
    const reply = $('#reply-panel form[data-form="reply"]');
    if (reply) bindDraft(reply, id);

    const target = document.getElementById('post-' + Number(r.target_post_id ?? targetPost));
    if (target) {
        if (!targetPost && (targetNumber || (latest && !unread))) {
            history.replaceState(history.state, '', `#/thread/${id}?post=${Number(r.target_post_id)}`);
            state.route = routeInfo();
        }
        focusPostDestination(target);
    }
    trackThreadReads(r);
}

function focusThreadTarget(target) {
    target.tabIndex = -1;
    target.focus({preventScroll: true});
    target.scrollIntoView({block: 'start'});
}

function focusPostDestination(post) {
    const section = state.route.query.get('section');
    const heading = section && $$('[data-post-section]', post).find(item => item.dataset.postSection === section);
    focusThreadTarget(heading || post);
}

function focusReplyEditor(field) {
    if (!field) return;
    setEditorPreview(field.closest('.editor'), false);
    field.focus({preventScroll: true});
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    field.scrollIntoView({behavior, block: 'center'});
}

function followButtonContent(follow) {
    return icon('bell') + (follow ? tx('ui.follow.following') : tx('ui.follow.follow'));
}

function updateThreadUnreadJump(follow) {
    const link = $('.thread-head [data-action="thread-first-unread"]');
    if (link) link.hidden = !follow?.first_unread_post_id;
}

let readTracker = null;

function finishReadTracking() {
    if (!readTracker) return;
    const tracker = readTracker;
    readTracker = null;
    tracker.observer.disconnect();
    return tracker.flush();
}

function trackThreadReads(detail) {
    const firstUnread = detail.follow?.first_unread_post_id;
    if (!firstUnread || !state.user || !window.IntersectionObserver) return;
    const viewerId = state.user.id;
    const csrf = state.csrf;
    const posts = detail.posts.filter(post => post.id >= firstUnread && post.user_id !== viewerId);
    if (posts[0]?.id !== firstUnread) return;

    const cards = posts.map(post => document.getElementById(`post-${post.id}`));
    const seen = new Set();
    let cursor = 0;
    let lastSent = 0;
    let timer;
    let pending;

    function flush() {
        clearTimeout(timer);
        timer = null;
        const through = posts[cursor - 1]?.id;
        if (!through || through === lastSent) return pending;
        lastSent = through;
        pending = Promise.resolve(pending).then(async () => {
            if (state.user?.id !== viewerId || state.csrf !== csrf) return;
            // Background acknowledgments must not retry with another session's CSRF token.
            const {follow} = await request(`/api/threads/${detail.thread.id}/follow/read`, {
                method: 'PUT', body: {post_id: through}, keepalive: true, signal: AbortSignal.timeout(4500)
            }, true);
            if (state.thread === detail && state.user?.id === viewerId && readTracker?.observer === observer) {
                updateThreadUnreadJump(follow);
            }
        }).catch(() => {
            if (lastSent === through) lastSent = 0;
        });
        return pending;
    }

    const observer = new IntersectionObserver(entries => {
        if (document.visibilityState !== 'visible' || readTracker?.observer !== observer) return;
        for (const entry of entries) {
            if (!entry.isIntersecting || entry.intersectionRect.height <= 0) continue;
            seen.add(entry.target);
            observer.unobserve(entry.target);
        }
        const previous = cursor;
        while (cursor < cards.length && seen.has(cards[cursor])) ++cursor;
        if (cursor > previous) {
            clearTimeout(timer);
            timer = setTimeout(flush, 450);
        }
    }, {rootMargin: '-64px 0px -22% 0px'});

    readTracker = {observer, flush, refresh() {
        for (const card of cards) {
            if (!card || seen.has(card)) continue;
            observer.unobserve(card);
            observer.observe(card);
        }
    }};
    readTracker.refresh();
}

function postCard(p, number) {
    const canEdit = state.user && (state.user.id === p.author?.id || isMod())
        && (!state.thread?.thread?.is_locked || isMod()) && (state.thread?.can_reply !== false || isMod());
    const id = Number(p.id);
    return `<article class="panel post-card" id="post-${id}">
        <div class="post-top">
            ${avatar(p.author)}
            <div class="post-author"><strong>${e(p.author?.name || tr('ui.user.fallback'))}</strong>${role(p.author)}
                <small><time title="${e(dateTitle(p.created_at))}">${e(relative(p.created_at))}</time>${e(p.updated_at && p.updated_at !== p.created_at ? tr('ui.common.edited_suffix') : '')}</small>
            </div>
            <a class="post-number" href="#/thread/${Number(state.thread.thread.id)}?post=${id}" data-action="post-permalink"
                aria-label="${tx('ui.post.permalink_label', {number})}">#${number}</a>
        </div>
        <div class="post-body">${p.body_html || e(p.body).replace(/\n/g, '<br>')}</div>
        ${postAttachments(p.attachments)}
        <div class="post-actions">
            <div class="post-actions-group">
                <button type="button" class="subtle-button wx-copy-post" data-action="copy-post" data-id="${id}" aria-label="${tx('ui.post.copy_link_label', {number})}">${icon('link')}${tx('ui.post.copy_link')}</button>
                <button class="reaction-button ${p.reacted ? 'active' : ''}" data-action="react" data-id="${id}" aria-pressed="${!!p.reacted}" ${state.thread?.can_reply === false ? 'disabled' : state.user?.id === p.author?.id ? `disabled title="${tx('ui.post.own_reaction')}"` : ''}>${icon('heart')}<span>${count(p.reactions_count)}</span></button>
                ${state.thread?.can_reply === false ? '' : `<button class="subtle-button" data-action="quote" data-id="${id}">${tx('ui.post.quote')}</button>`}
            </div>
            ${canEdit ? `<div class="post-actions-group">
                ${state.thread?.can_review_with_assistant ? `<a class="subtle-button" data-assistant-post-link
                    href="#/admin?assistant_topic=${Number(state.thread.thread.id)}&amp;assistant_post=${id}"
                    aria-label="${tx('ui.assistant.review_post_label', {number: count(number)})}">${tx('ui.assistant.review_post')}</a>` : ''}
                <button class="subtle-button" data-action="edit-post" data-id="${id}">${tx('ui.common.edit')}</button>
                <button class="subtle-button" data-action="attach-post" data-id="${id}">${tx('ui.post.add_file')}</button>
                ${number !== 1 ? `<button class="subtle-button" data-action="delete-post" data-id="${id}">${tx('ui.common.delete')}</button>` : ''}
            </div>` : ''}
        </div>
    </article>`;
}
function formatAttachmentSize(bytes) {
    const [unit, divisor] = bytes >= 1024 ** 3 ? ['GiB', 1024 ** 3]
        : bytes >= 1024 ** 2 ? ['MiB', 1024 ** 2]
        : bytes >= 1024 ? ['KiB', 1024] : ['B', 1];
    const amount = new Intl.NumberFormat(activeLocale(), {maximumFractionDigits: 1}).format(bytes / divisor);
    return `${amount} ${unit}`;
}

function postAttachments(attachments) {
    if (!attachments?.length) return '';
    return `<div class="attachments">${attachments.map(file => {
        const id = Number(file.id);
        const name = file.name || file.original_name || tr('ui.post.attachment');
        return `<div class="wx-attachment-actions" data-attachment-link-row>
            <a class="attachment" href="/attachments/${id}" target="_blank" rel="noopener noreferrer">${icon('paperclip')}${e(name)}${file.size ? `<span class="muted">(${e(formatAttachmentSize(file.size))})</span>` : ''}</a>
            ${file.preview_url ? `<button type="button" class="button button-small button-secondary" data-action="preview-attachment" data-id="${id}" data-name="${e(name)}" aria-label="${tx('ui.attachment.preview_label', {name})}">${icon('eye')}${tx('ui.attachment.preview')}</button>` : ''}
            ${attachmentCopyButton(name)}
            <p class="wx-attachment-copy-status" data-attachment-copy-status role="status"></p>
        </div>`;
    }).join('')}</div>`;
}

function attachmentCopyButton(name) {
    return `<button type="button" class="button button-small button-ghost" data-action="copy-attachment" aria-label="${tx('ui.attachment.copy_link_label', {name})}">
        ${icon('link')}${tx('ui.topic.copy')}
    </button>`;
}

async function copyAttachmentLink(button) {
    const row = button.closest('[data-attachment-link-row]');
    const url = $('a.attachment', row).href;
    const status = $('[data-attachment-copy-status]', row);
    status.textContent = '';
    const copied = await writeClipboardText(url);
    if (!button.isConnected || button.closest('dialog:not([open])')) return;
    let label = $('[data-attachment-copy-field]', row);
    if (copied) {
        label?.remove();
        status.textContent = tr('ui.attachment.link_copied');
        return;
    }
    if (!label) {
        label = document.createElement('label');
        label.className = 'field wx-attachment-copy-field';
        label.dataset.attachmentCopyField = '';
        label.innerHTML = `<span>${tx('ui.attachment.link_address')}</span><input type="text" readonly>`;
        row.append(label);
    }
    const field = $('input', label);
    field.value = url;
    field.focus();
    field.select();
}
const quotePointerText = new WeakMap();
let quoteSelectionButton;

function quoteableSelection() {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) return null;
    const anchor = selection.anchorNode;
    const origin = anchor?.nodeType === Node.ELEMENT_NODE ? anchor : anchor?.parentElement;
    const body = origin?.closest('.post-card .post-body');
    if (!body?.contains(selection.focusNode)) return null;
    const button = $('[data-action="quote"]', body.closest('.post-card'));
    const text = selection.toString().trim();
    return button && text ? {button, text} : null;
}

function escapeMarkdownText(value) {
    return value.replace(/[\\\u0060*_{}\[\]()<>#+.!|~\-]/g, character => '\\' + character);
}

function quotePost(button, id, fromPointer) {
    const pointerText = fromPointer ? quotePointerText.get(button) : '';
    quotePointerText.delete(button);
    if (!ensureAuth()) return;
    const post = state.thread?.posts?.find(item => item.id === id);
    if (!post) return;
    const input = $('#reply-panel textarea');
    if (!input) {
        toast(tr('ui.topic.closed_error'), true);
        return;
    }

    const selection = quoteableSelection();
    const excerpt = pointerText || (selection?.button === button ? selection.text : '');
    const text = excerpt ? escapeMarkdownText(excerpt) : post.body;
    const author = post.author?.name || tr('ui.user.fallback');
    const source = escapeMarkdownText(tr('ui.post.quote_source', {name: author}).replace(/\s+/g, ' '));
    const url = `#/thread/${Number(state.thread.thread.id)}?post=${id}`;
    const lines = text.replace(/\r\n?/g, '\n').split('\n').map(line => line ? `> ${line}` : '>');
    const separator = input.value && !input.value.endsWith('\n\n') ? (input.value.endsWith('\n') ? '\n' : '\n\n') : '';
    const quote = `${separator}> [${source}](${url})\n>\n${lines.join('\n')}\n\n`;
    const end = input.value.length;
    if (end + quote.length > input.maxLength) {
        toast(tr('ui.post.quote_too_long'), true);
        return;
    }

    setEditorPreview(input.closest('.editor'), false);
    input.setRangeText(quote, end, end, 'end');
    input.dispatchEvent(new Event('input', {bubbles: true}));
    input.focus({preventScroll: true});
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    $('#reply-panel').scrollIntoView({behavior, block: 'center'});
}

let nextEditorId = 0;
const editorBodyLimit = 50000;
const editorPreviews = new WeakMap();
const renderedEditorPreviews = new WeakMap();

function editorShortcut(key, label) {
    return `data-editor-shortcut="${key.toLowerCase()}" aria-keyshortcuts="Control+${key} Meta+${key}" title="${tx('ui.editor.shortcut_hint', {action: tr(label), key})}"`;
}

function editorSubmitShortcut(label) {
    return `data-editor-submit aria-keyshortcuts="Control+Enter Meta+Enter" title="${tx('ui.editor.shortcut_hint', {action: tr(label), key: 'Enter'})}"`;
}

function editor(name = 'body', value = '', placeholder = tr('ui.editor.placeholder'), syntax = 'markdown') {
    const previewId = 'editor-preview-' + ++nextEditorId;
    const countId = 'editor-count-' + nextEditorId;
    const body = value.replace(/\r\n?/g, '\n');
    const format = syntax === 'bbcode' ? 'bbcode' : 'markdown';
    return `<div class="editor" data-syntax="${format}">
        <div class="editor-toolbar">
            <button type="button" data-action="format" data-format="bold" aria-label="${tx('ui.editor.bold')}" ${editorShortcut('B', 'ui.editor.bold')}><strong>B</strong></button>
            <button type="button" data-action="format" data-format="italic" aria-label="${tx('ui.editor.italic')}" ${editorShortcut('I', 'ui.editor.italic')}><em>I</em></button>
            <button type="button" data-action="format" data-format="strike" aria-label="${tx('ui.editor.strikethrough')}" title="${tx('ui.editor.strikethrough')}"><s aria-hidden="true">S</s></button>
            <button type="button" data-action="format" data-format="link" aria-label="${tx('ui.editor.link')}" ${editorShortcut('K', 'ui.editor.link')}>${icon('link')}</button>
            <button type="button" data-action="format" data-format="code" aria-label="${tx('ui.editor.code')}">${icon('code')}</button>
            <button type="button" data-action="format" data-format="quote" aria-label="${tx('ui.editor.quote')}">${icon('quote')}</button>
            <button type="button" data-action="format" data-format="list" aria-label="${tx('ui.editor.list')}">${icon('list')}</button>
            ${format === 'markdown' ? `
                <button type="button" data-action="format" data-format="section-heading" aria-label="${tx('ui.editor.section_heading')}" title="${tx('ui.editor.section_heading')}"><strong aria-hidden="true">H2</strong></button>
                <button type="button" data-action="format" data-format="numbered-list" aria-label="${tx('ui.editor.numbered_list')}" title="${tx('ui.editor.numbered_list')}"><span aria-hidden="true">1.</span></button>
                <button type="button" data-action="format" data-format="task-list" aria-label="${tx('ui.editor.task_list')}" title="${tx('ui.editor.task_list')}">${icon('check-circle')}</button>` : ''}
            <small>${format.toUpperCase()}</small>
            <button type="button" class="wx-editor-preview-toggle" data-action="editor-preview" aria-controls="${previewId}" aria-expanded="false"
                aria-keyshortcuts="Control+Shift+Enter Meta+Shift+Enter" title="${tx('ui.editor.shortcut_hint', {action: tr('ui.editor.preview'), key: 'Shift + Enter'})}">
                ${icon('eye')}<span>${tx('ui.editor.preview')}</span>
            </button>
        </div>
        <textarea name="${e(name)}" placeholder="${e(placeholder)}" required maxlength="${editorBodyLimit}" aria-label="${tx('ui.editor.body_label')}" aria-describedby="${countId}">
${e(body)}</textarea>
        <p class="wx-editor-count" id="${countId}"${editorBodyLimit - body.length <= 1000 ? ' data-near-limit' : ''}>${e(editorCount(body.length))}</p>
        <div class="wx-editor-preview" id="${previewId}" data-editor-preview hidden>
            <p class="wx-editor-preview-status" data-preview-status role="status"></p>
            <button type="button" class="button button-secondary" data-action="editor-preview-retry" hidden>${tx('ui.common.retry')}</button>
            <div class="post-body" data-preview-content></div>
        </div>
    </div>`;
}

function editorCount(length, limit = editorBodyLimit) {
    return tr('ui.editor.characters', {used: count(length), limit: count(limit)});
}

function updateEditorCounter(area) {
    const counter = document.getElementById(area.getAttribute('aria-describedby'));
    const length = area.value.length;
    counter.textContent = editorCount(length);
    counter.toggleAttribute('data-near-limit', area.maxLength - length <= 1000);
}

function setEditorPreview(editor, open) {
    const button = $('[data-action="editor-preview"]', editor);
    const label = tr(open ? 'ui.editor.back_to_edit' : 'ui.editor.preview');
    button.setAttribute('aria-expanded', String(open));
    $('span', button).textContent = label;
    button.title = tr('ui.editor.shortcut_hint', {action: label, key: 'Shift + Enter'});
    $('textarea', editor).hidden = open;
    $('[data-editor-preview]', editor).hidden = !open;
    $$('[data-format]', editor).forEach(control => { control.disabled = open; });
    if (!open) {
        editorPreviews.get(editor)?.abort();
        editorPreviews.delete(editor);
    }
}

async function toggleEditorPreview(button) {
    const editor = button.closest('.editor');
    if (button.getAttribute('aria-expanded') === 'true') {
        setEditorPreview(editor, false);
        $('textarea', editor).focus();
        return;
    }
    setEditorPreview(editor, true);
    await loadEditorPreview(editor);
}

async function loadEditorPreview(editor) {
    const body = $('textarea', editor).value;
    const format = editor.dataset.syntax;
    const rendered = renderedEditorPreviews.get(editor);
    if (rendered?.body === body && rendered.format === format) return;
    renderedEditorPreviews.delete(editor);
    const status = $('[data-preview-status]', editor);
    const output = $('[data-preview-content]', editor);
    const retry = $('[data-action="editor-preview-retry"]', editor);
    retry.hidden = true;
    status.classList.remove('sr-only');
    output.replaceChildren();
    if (!body.trim()) {
        status.textContent = tr('ui.editor.preview_empty');
        return;
    }

    const controller = new AbortController();
    editorPreviews.set(editor, controller);
    status.textContent = tr('ui.editor.preview_loading');
    try {
        const {html} = await request('/api/posts/preview', {
            method: 'POST', body: {body, format}, signal: controller.signal
        });
        if (typeof html !== 'string') throw new Error('Invalid preview response');
        if (!editor.isConnected || editorPreviews.get(editor) !== controller) return;
        output.innerHTML = html;
        addCodeControls(output);
        for (const link of $$('a[href]', output)) {
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
        }
        const headings = postSectionHeadings(output);
        if (headings.length >= postContentsMinHeadings) {
            output.prepend(postContents(headings.map((heading, index) =>
                `<li><button type="button" class="text-button" data-action="editor-preview-section" data-id="${index}">${e(heading.textContent.trim())}</button></li>`
            )));
        }
        status.textContent = tr('ui.editor.preview_ready');
        status.classList.add('sr-only');
        renderedEditorPreviews.set(editor, {body, format});
    } catch (err) {
        if (editor.isConnected && editorPreviews.get(editor) === controller) {
            status.textContent = err.status === 429 ? err.message : tr('ui.editor.preview_failed');
            retry.hidden = false;
        }
    } finally {
        if (editorPreviews.get(editor) === controller) editorPreviews.delete(editor);
    }
}

function replyForm(thread) {
    if (state.thread?.can_reply === false && state.user && !isMod()) {
        return `<section class="panel reply-panel">${empty(tr('ui.groups.read_only'), tr('ui.groups.read_only_help'), 'lock')}</section>`;
    }
    if (thread.is_locked && !isMod()) {
        return `<section class="panel reply-panel">${empty(tr('ui.post.closed_title'), tr('ui.post.closed_help'), 'lock')}</section>`;
    }
    if (!state.user) {
        const signIn = `<button class="button button-primary" data-action="login">${tx('ui.post.sign_in_reply')}</button>`;
        return `<section class="panel reply-panel">${empty(tr('ui.post.perspective_title'), tr('ui.post.sign_in_help'), 'message', signIn)}</section>`;
    }
    return `<section class="panel reply-panel" id="reply-panel">
        <div class="reply-header">${avatar(state.user)}<div><h3>${tx('ui.post.reply_title')}</h3><small>${tx('ui.post.reply_subtitle')}</small></div></div>
        <form data-form="reply" data-thread="${Number(thread.id)}">
            <div class="form-error" role="alert"></div>
            ${editor()}${draftControls()}${composerAttachments()}
            <div class="reply-bottom">
                <small>${tx('ui.post.markdown_help')}<br>${tx('ui.post.be_helpful')}</small>
                <button class="button button-primary" type="submit" ${editorSubmitShortcut('ui.post.publish_reply')}>${tx('ui.post.publish_reply')}${icon('arrow-right')}</button>
            </div>
        </form>
    </section>`;
}
async function renderRankings(token){setHeader(tr('ui.rankings.header'),tr('ui.rankings.subtitle'),tr('ui.rankings.eyebrow'));if(!pluginEnabled('rankings')){$('#view').innerHTML=`<div class="panel">${empty(tr('ui.rankings.disabled'),tr('ui.rankings.disabled_help'),'trophy')}</div>`;return;}const r=await request('/api/rankings');if(token!==state.viewToken)return;state.rankings=r.data||[];renderSidebarRankings();$('#view').innerHTML=`<section class="panel ranking-hero"><div class="empty-icon">${icon('trophy')}</div><div><h2>${tx('ui.rankings.hero')}</h2><p>${tx('ui.rankings.explanation')}</p></div></section><section class="panel"><div class="panel-header"><h2>${tx('ui.rankings.overall')}</h2><span class="minor-label">${e(counted(state.rankings.length,'people').toUpperCase())}</span></div>${state.rankings.length?state.rankings.map((u,i)=>`<div class="full-rank-row"><span class="rank-position ${i<3?'first':''}">${String(i+1).padStart(2,'0')}</span>${avatar(u)}<div class="rank-user"><strong>${e(u.name)}${role(u)}</strong><small>${e(u.badge||tr('ui.rankings.member'))}</small></div><div class="rank-metric posts">${count(u.posts_count)}<small>${e(noun(u.posts_count,'posts'))}</small></div><div class="rank-metric score">${count(u.score)}<small>${e(noun(u.score,'points'))}</small></div></div>`).join(''):empty(tr('ui.rankings.first'),tr('ui.rankings.first_help'),'trophy')}</section>`;}
let unreadMessagesRequest;
let unreadMessagesCheckedAt = -Infinity;

function paintUnreadMessages(value) {
    const unread = Number.isSafeInteger(value) && value > 0 ? value : 0;
    const nav = $('[data-nav="messages"]');
    const menu = $('.mobile-menu');
    const badge = $('[data-unread-message-count]', nav);
    badge.hidden = !unread;
    badge.textContent = unread > 99 ? count(99) + '+' : count(unread);
    $('[data-unread-message-dot]', menu).hidden = !unread;

    const detail = unread ? '. ' + tr('ui.messages.unread_count', {count: count(unread)}) : '';
    if (unread) nav.setAttribute('aria-label', tr('ui.messages.title') + detail);
    else nav.removeAttribute('aria-label');
    menu.setAttribute('aria-label', tr('ui.nav.menu_open') + detail);
}

function setUnreadMessages(value, checkedAt = Date.now()) {
    unreadMessagesRequest?.abort();
    unreadMessagesRequest = null;
    unreadMessagesCheckedAt = checkedAt;
    paintUnreadMessages(value);
}

async function refreshUnreadMessages() {
    if (!state.user || !state.route || state.route.name === 'messages' || document.visibilityState !== 'visible'
        || unreadMessagesRequest || Date.now() - unreadMessagesCheckedAt < 60000) return;

    const controller = new AbortController();
    unreadMessagesRequest = controller;
    unreadMessagesCheckedAt = Date.now();
    try {
        const {unread} = await request('/api/messages/unread-count', {signal: controller.signal});
        if (unreadMessagesRequest === controller && state.route.name !== 'messages') paintUnreadMessages(unread);
    } catch (err) {
        if (unreadMessagesRequest === controller && (err.status === 401 || err.status === 403)) paintUnreadMessages(0);
    } finally {
        if (unreadMessagesRequest === controller) unreadMessagesRequest = null;
    }
}

function mailboxContent(view) {
    const composer = $('[data-mailbox-owner]', view);
    if (!state.user || composer?.dataset.mailboxOwner !== String(state.user.id) || composer.dataset.mailboxLanguage !== activeLocale()) return null;
    return $('[data-mailbox-content]', view);
}

function mailboxUrl(folder, page = 1) {
    const params = new URLSearchParams();
    if (folder !== 'all') params.set('folder', folder);
    if (page > 1) params.set('page', String(page));
    return '#/messages' + (params.size ? '?' + params : '');
}

function updateMailboxSearch({term = '', partner = '', conversation = null, targetHash = null} = {}) {
    mailboxSearch = term || partner || conversation ? {account: state.user?.id, term, partner, conversation} : null;
    const field = document.activeElement?.id === 'mailbox-partner' ? '#mailbox-partner' : '#mailbox-query';
    if (!conversation || targetHash === null) $(field)?.focus({preventScroll: true});
    if (targetHash !== null && targetHash !== location.hash) history.replaceState(history.state, '', targetHash);
    if (targetHash === null && routeInfo().query.has('page')) {
        updateRouteQuery({page: null});
        return;
    }
    return navigate();
}

function mailboxSearchForm(term, partner, conversation) {
    return `<form class="wx-feed-filters" data-form="mailbox-search" role="search" aria-label="${tx('ui.messages.search_title')}">
        <label class="field" for="mailbox-query">
            <span>${tx('ui.messages.search_label')}</span>
            <input id="mailbox-query" name="q" type="search" value="${e(term)}" maxlength="150" autocomplete="off">
        </label>
        ${conversation ? '' : `<label class="field" for="mailbox-partner">
            <span>${tx('ui.messages.search_partner')}</span>
            <input id="mailbox-partner" name="partner" type="search" value="${e(partner)}" maxlength="50" autocomplete="off">
        </label>`}
        <div class="wx-feed-filter-actions">
            <button type="submit" class="button button-secondary">${icon('search')}${tx('ui.messages.search_submit')}</button>
            ${conversation && term ? `<button type="button" class="button button-ghost" data-action="clear-conversation-phrase">${tx('ui.messages.clear_phrase')}</button>` : ''}
            ${term || partner || conversation ? `<button type="button" class="button button-ghost" data-action="clear-mailbox-search">${tx(conversation ? 'ui.messages.close_conversation' : 'ui.messages.search_clear')}</button>` : ''}
        </div>
    </form>`;
}

function privateMessageBodyField() {
    return `<label class="field"><span>${tx('ui.messages.body')}</span><textarea name="body" minlength="1" maxlength="4000" required placeholder="${tx('ui.messages.body_placeholder')}"></textarea></label>`;
}

/** Personal inbox: message bodies are escaped as text. */
async function renderPrivateMessages(route, token) {
    const view=$('#view');
    setHeader(tr('ui.messages.title'),tr('ui.messages.subtitle'),tr('ui.messages.eyebrow'));
    if (!state.user) {
        view.innerHTML=`<section class="panel">${empty(tr('ui.messages.login_title'),tr('ui.messages.login_help'),'lock',`<button class="button button-primary" data-action="login">${tx('ui.auth.sign_in')}</button>`)}</section>`;
        return;
    }
    const folders = [
        ['all', 'message', tx('ui.messages.folder_all')],
        ['unread', 'spark', tx('ui.messages.folder_unread')],
        ['received', 'arrow-left', tx('ui.messages.folder_received')],
        ['sent', 'send', tx('ui.messages.folder_sent')],
    ];
    const folder = folders.find(([value]) => value === route.query.get('folder'))?.[0] || 'all';
    const term = mailboxSearch?.term || '';
    const partnerFilter = mailboxSearch?.partner || '';
    const conversation = mailboxSearch?.conversation;
    const searching = Boolean(term || partnerFilter || conversation);
    const page = Number.isSafeInteger(state.page) && state.page > 0 ? Math.min(state.page, 100000) : 1;
    const inbox = searching
        ? request('/api/messages/search', {method: 'POST', body: {
            folder, page, q: term || null, partner: partnerFilter || null, participant_id: conversation?.id ?? null,
        }})
        : request('/api/messages?' + new URLSearchParams({folder, page: String(state.page)}));
    const [result, blockResponse]=await Promise.all([
        inbox,
        request('/api/messages/blocks'),
    ]);
    if(token!==state.viewToken)return;
    if (result.current_page > result.last_page) {
        location.replace(mailboxUrl(folder, result.last_page));
        return;
    }
    const blockedUsers=blockResponse.data||[];
    const blockedIds=new Set(blockedUsers.map(u=>Number(u.id)));
    const entries=(result.data||[]).map(m=>{
        const partner=m.outgoing?m.recipient:m.sender;
        const incoming=!m.outgoing;
        const canContact = partner && !blockedIds.has(Number(partner.id));
        const partnerName = highlightSearchText(partner?.name || tr('ui.user.fallback'), partnerFilter);
        const conversationLabel = partner && !conversation
            ? `<button type="button" class="text-button wx-mailbox-conversation" data-action="mailbox-conversation" data-id="${Number(partner.id)}" data-name="${e(partner.name)}" aria-label="${tx('ui.messages.open_conversation', {name: partner.name})}">${partnerName}</button>`
            : partnerName;
        return `<article class="private-message-row ${incoming&&!m.read_at?'unread':''}">
            <div class="private-message-heading">${avatar(partner,'small')}<div><strong>${conversationLabel}</strong><small>${incoming?tx('ui.messages.received'):tx('ui.messages.sent_to')} · ${e(relative(m.created_at))}</small></div></div>
            <p class="private-message-body">${highlightSearchText(m.body, term)}</p>
            <div class="wx-message-actions">
                ${canContact ? `<button type="button" class="button button-small button-secondary" data-action="message-reply" data-id="${Number(m.id)}" data-recipient="${Number(partner.id)}" data-name="${e(partner.name)}" data-outgoing="${m.outgoing}">${icon('message')}${incoming ? tx('ui.messages.reply') : tx('ui.messages.write_again')}</button>` : ''}
                ${incoming&&!m.read_at?`<button type="button" class="button button-small button-secondary" data-action="message-read" data-id="${Number(m.id)}">${icon('check')}${tx('ui.messages.mark_read')}</button>`:''}
                ${incoming?`<button type="button" class="button button-small button-secondary" data-action="message-report" data-id="${Number(m.id)}">${icon('alert')}${tx('ui.reports.report')}</button>`:''}
                <button type="button" class="button button-small button-secondary" data-action="message-hide" data-id="${Number(m.id)}">${icon('trash')}${tx('ui.messages.hide')}</button>
                ${canContact ? `<button type="button" class="button button-small button-secondary" data-action="message-block" data-id="${Number(partner.id)}" data-name="${e(partner.name)}">${icon('shield')}${tx('ui.messages.block')}</button>` : ''}
            </div>
        </article>`;
    }).join('');
    const currentPage = result.current_page;
    const lastPage = result.last_page;
    const pager = lastPage > 1 ? `<nav class="private-message-pager" aria-label="${tx('ui.messages.pages')}">
        <span>${tx('ui.messages.page_position', {current: count(currentPage), last: count(lastPage)})}</span>
        ${Array.from({length: Math.min(7, lastPage)}, (_, i) => i + Math.max(1, Math.min(currentPage - 3, lastPage - 6))).map(page => `<a class="button button-small ${page === currentPage ? 'button-primary' : 'button-secondary'}" href="${e(mailboxUrl(folder, page))}"${page === currentPage ? ' aria-current="page"' : ''}>${count(page)}</a>`).join('')}
        ${pageJumpForm(currentPage, lastPage)}
    </nav>` : '';
    if (!mailboxContent(view)) {
        view.innerHTML=`<section class="panel private-message-compose" data-mailbox-owner="${Number(state.user.id)}" data-mailbox-language="${e(activeLocale())}"><div class="discussion-toolbar"><h2>${tx('ui.messages.compose')}</h2><small data-mailbox-unread role="status"></small></div>
        <form data-form="private-message"><div class="form-error" role="alert"></div>
        <label class="field"><span>${tx('ui.messages.recipient')}</span><input name="recipient_query" minlength="2" maxlength="50" autocomplete="off" placeholder="${tx('ui.messages.recipient_placeholder')}"><small>${tx('ui.messages.recipient_help')}</small></label>
        <button type="button" class="button button-small button-secondary" data-action="message-find">${icon('search')}${tx('ui.messages.recipient_search')}</button>
        <label class="field"><span>${tx('ui.messages.recipient_select')}</span><select name="recipient_id" required><option value="">${tx('ui.messages.recipient_choose')}</option></select></label>
        <p class="form-note" data-recipient-status aria-live="polite"></p>
        <button type="button" class="button button-small button-secondary" data-action="message-block-selected">${icon('shield')}${tx('ui.messages.block_selected')}</button>
        ${privateMessageBodyField()}
        <div class="form-footer"><button type="submit" class="button button-primary">${icon('send')}${tx('ui.messages.send')}</button></div></form></section>
        <div data-mailbox-content></div>`;
    }
    const unreadStatus = $('[data-mailbox-unread]', view);
    const unreadLabel = tr('ui.messages.unread_count', {count: count(Number(result.unread) || 0)});
    if (unreadStatus.textContent !== unreadLabel) unreadStatus.textContent = unreadLabel;
    setUnreadMessages(result.unread);
    const folderEmpty = {
        unread: tr('ui.messages.unread_empty'),
        received: tr('ui.messages.received_empty'),
        sent: tr('ui.messages.sent_empty'),
    };
    const throughId = Number(conversation ? result.conversation_unread_through_id : result.unread_through_id);
    const markAll = !term && !partnerFilter && (folder === 'all' || folder === 'unread') && Number.isSafeInteger(throughId) && throughId > 0;
    const canWriteInConversation = conversation && !blockedIds.has(conversation.id);
    const noMessages = searching
        ? empty(tr('ui.messages.search_empty'), tr(conversation ? 'ui.messages.conversation_empty_help' : 'ui.messages.search_empty_help'), 'search')
        : folder === 'all' ? empty(tr('ui.messages.empty'), tr('ui.messages.empty_help')) : empty(folderEmpty[folder], '');
    $('[data-mailbox-content]', view).innerHTML = `
        <section class="panel private-message-inbox">
            <div class="discussion-toolbar wx-mailbox-heading">
                <h2${conversation ? ' tabindex="-1"' : ''}>${conversation ? tx('ui.messages.conversation_with', {name: conversation.name}) : tx('ui.messages.mailbox')}</h2>
                ${canWriteInConversation ? `<button type="button" class="button button-primary" data-action="message-reply" data-recipient="${Number(conversation.id)}" data-name="${e(conversation.name)}">${icon('message')}${tx('ui.messages.compose')}</button>` : ''}
                ${markAll ? `<button type="button" class="button button-secondary" data-action="${conversation ? 'message-read-conversation' : 'message-read-all'}" data-through-id="${throughId}"${conversation ? ` data-id="${Number(conversation.id)}"` : ''}>${icon('check-circle')}${tx(conversation ? 'ui.messages.mark_conversation_read' : 'ui.messages.mark_all_read')}</button>` : ''}
            </div>
            <nav class="wx-mailbox-nav topic-tabs" aria-label="${tx('ui.messages.folders')}">
                ${folders.map(([value, symbol, label]) => `<a class="topic-tab${value === folder ? ' active' : ''}" href="${mailboxUrl(value)}"${value === folder ? ' aria-current="page"' : ''}>${icon(symbol)}${label}</a>`).join('')}
            </nav>
            ${mailboxSearchForm(term, partnerFilter, conversation)}
            ${entries || noMessages}${pager}</section>
        <section class="panel private-message-inbox"><div class="discussion-toolbar"><h2>${tx('ui.messages.blocks_title')}</h2></div>
            <p class="form-note">${tx('ui.messages.blocks_help')}</p>
            ${blockedUsers.length?blockedUsers.map(u=>`<article class="private-message-row"><div class="private-message-heading"><strong>${e(u.name)} (#${Number(u.id)})</strong></div><button type="button" class="button button-small button-secondary" data-action="message-unblock" data-id="${Number(u.id)}">${icon('unlock')}${tx('ui.messages.unblock')}</button></article>`).join(''):`<p class="form-note">${tx('ui.messages.blocks_empty')}</p>`}
        </section>`;
}

function renderProfile(){setHeader(tr('ui.profile.title'),tr('ui.profile.subtitle'),tr('ui.profile.eyebrow'));if(!state.user){$('#view').innerHTML=`<div class="panel">${empty(tr('ui.profile.login'),tr('ui.profile.login_help'),'user',`<button class="button button-primary" data-action="login">${tx('ui.auth.sign_in')}</button>`)}</div>`;return;}const u=state.user;$('#view').innerHTML=`<section class="panel profile-card"><div class="profile-overview">${avatar(u,'xl')}<div><h2>${e(u.name)}${role(u)}</h2><p>${e(u.email||'')}</p><p>${parseDate(u.created_at)?tx('ui.profile.member_since',{date:new Intl.DateTimeFormat(activeLocale(),{month:'long',year:'numeric'}).format(parseDate(u.created_at))}):tx('ui.profile.new_member')}</p></div></div><form data-form="profile"><div class="form-error" role="alert"></div><label class="field"><span>${tx('ui.auth.display_name')}</span><input name="name" value="${e(u.name)}" required minlength="2" maxlength="50" autocomplete="nickname"></label><label class="field"><span>${tx('ui.profile.bio')}</span><textarea name="bio" maxlength="500" placeholder="${tx('ui.profile.bio_placeholder')}">${e(u.bio||'')}</textarea><small>${tx('ui.profile.bio_help')}</small></label><label class="checkbox-field"><input type="checkbox" name="allow_private_messages" ${u.allow_private_messages!==false?'checked':''}><span>${tx('ui.profile.allow_private_messages')}</span></label><p class="form-note">${tx('ui.profile.allow_private_messages_help')}</p><div class="form-footer"><button type="button" class="button button-secondary" data-action="change-password">${icon('lock')}${tx('ui.auth.change_password')}</button><button class="button button-primary" type="submit">${icon('check')}${tx('ui.profile.save')}</button></div></form></section>`;}

async function renderAdmin(token) {
    setHeader(tr('ui.admin.title'), tr('ui.admin.subtitle'), tr('ui.admin.eyebrow'));
    if (state.user?.role !== 'admin') {
        const action = !state.user
            ? `<button class="button button-primary" data-action="login">${tx('ui.auth.sign_in')}</button>`
            : `<a class="button button-secondary" href="#/">${tx('ui.page.back_to_forum')}</a>`;
        $('#view').innerHTML = `<div class="panel">${empty(tr('ui.admin.access'), tr('ui.admin.access_help'), 'shield', action)}</div>`;
        return;
    }
    const data = await request('/api/admin');
    if (token !== state.viewToken) return;
    state.admin = data;
    if (state.route.query.has('assistant_topic') || state.route.query.has('assistant_category')) state.adminTab = 'assistant';
    if (state.adminTab === 'languages') await refreshLanguages();
    if (state.adminTab === 'groups') await refreshGroups();
    if (state.adminTab === 'message-reports') await refreshReports();
    if (token === state.viewToken) renderAdminView();
}
function adminTabButton(id, label, symbol) {
    const active = state.adminTab === id;
    return `<button type="button" id="admin-tab-${id}" class="admin-tab${active ? ' active' : ''}"
        data-action="admin-tab" data-tab="${id}" role="tab" aria-controls="admin-tab-panel"
        aria-selected="${active}" tabindex="${active ? 0 : -1}">${icon(symbol)}${e(label)}</button>`;
}

function focusAdminTab(tab) {
    const bar = tab.closest('.admin-tabs');
    const previous = $('[role="tab"][tabindex="0"]', bar);
    if (previous) previous.tabIndex = -1;
    tab.tabIndex = 0;
    tab.focus();
}

function handleAdminTabKeys(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return false;
    const tab = event.target.closest('.admin-tabs [role="tab"]');
    if (!tab) return false;
    const tabs = $$('[role="tab"]', tab.closest('.admin-tabs'));
    const current = tabs.indexOf(tab);
    const next = {
        ArrowLeft: (current + tabs.length - 1) % tabs.length,
        ArrowRight: (current + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
    };
    if (!Object.hasOwn(next, event.key)) return false;
    event.preventDefault();
    focusAdminTab(tabs[next[event.key]]);
    return true;
}

function renderAdminView() {
    if (!state.admin) return;
    const view = $('#view');
    const focusedTab = document.activeElement?.closest('.admin-tabs [role="tab"]')?.id;
    const categories = state.admin.categories || state.bootstrap.categories || [];
    const categoryQuery = $('#admin-category-query', view)?.value || '';
    const categoryAccess = $('#admin-category-access', view)?.value || '';
    view.innerHTML = `<div class="admin-tabs" role="tablist" aria-label="${tx('ui.nav.admin')}">${adminTabButton('settings',tr('ui.admin.settings'),'settings')}${adminTabButton('assistant',tr('ui.assistant.tab'),'spark')}${adminTabButton('categories',tr('ui.admin.categories'),'layers')}${adminTabButton('plugins',tr('ui.admin.plugins'),'puzzle')}${adminTabButton('languages',tr('ui.languages.tab'),'globe')}${adminTabButton('users',tr('ui.admin.users'),'users')}${adminTabButton('groups',tr('ui.groups.tab'),'shield')}${adminTabButton('message-reports',tr('ui.reports.tab'),'alert')}${adminTabButton('import',tr('ui.admin.import'),'database')}</div>
        <section class="panel admin-panel" id="admin-tab-panel" role="tabpanel" aria-labelledby="admin-tab-${state.adminTab}" tabindex="0">${state.adminTab==='assistant'?adminAssistant():state.adminTab==='settings'?adminSettings():state.adminTab==='categories'?adminCategories(categories, categoryQuery, categoryAccess):state.adminTab==='plugins'?adminPlugins():state.adminTab==='users'?adminUsers():state.adminTab==='languages'?adminLanguages():state.adminTab==='groups'?adminGroups():state.adminTab==='message-reports'?adminReports():adminImport()}</section>`;
    const tabs = $('.admin-tabs', view);
    tabs.addEventListener('focusout', event => {
        if (tabs.contains(event.relatedTarget) || event.target.getAttribute('aria-selected') !== 'false') return;
        event.target.tabIndex = -1;
        $('[aria-selected="true"]', tabs).tabIndex = 0;
    });
    if (focusedTab) focusAdminTab(document.getElementById(focusedTab));
    if (state.adminTab === 'assistant') void loadAdminAssistant($('[data-assistant-overview]', view));
    if (state.adminTab === 'categories') bindAdminCategoryFilters(view, categories);
    if (state.adminTab === 'import' && state.importReport) renderImportReport();
}

const assistantReviews = new WeakMap();
const assistantBriefings = new WeakMap();
const assistantAnswers = new WeakMap();
const assistantQuestionDrafts = new WeakMap();
const assistantQuestionLimit = 500;
const assistantDraftPreferences = new Map();
const assistantMetricLabels = {
    new_topics_7d: 'ui.assistant.new_topics',
    new_topics_previous_7d: 'ui.assistant.previous_topics',
    replies_7d: 'ui.assistant.replies',
    replies_previous_7d: 'ui.assistant.previous_replies',
    open_unanswered: 'ui.assistant.open_unanswered',
};
const assistantActions = {pin: {field: 'is_pinned', label: 'ui.assistant.pin'}, lock: {field: 'is_locked', label: 'ui.assistant.lock'}};

function adminAssistant() {
    return `<div class="admin-intro"><h2>${tx('ui.assistant.title')}</h2><p>${tx('ui.assistant.subtitle')}</p></div>
        <div data-assistant-overview></div>`;
}

function assistantTopicRow(topic, field, model) {
    return `<li class="wx-assistant-topic-row" data-topic-id="${Number(topic.id)}">
        <div>
            <a href="#/thread/${Number(topic.id)}">${e(topic.title)}</a>
            <small>${e(topic.category)} · ${e(relative(topic[field]))}</small>
        </div>
        ${model ? `<button type="button" class="button button-small button-ghost" data-action="assistant-topic-select"
            data-id="${Number(topic.id)}" data-name="${e(topic.title)}"
            aria-label="${tx('ui.assistant.choose_review_label', {name: topic.title})}">${tx('ui.assistant.choose_review')}</button>` : ''}
    </li>`;
}

function assistantTopicList(title, topics, field, model, next = null) {
    return `<section class="wx-assistant-list">
        <h3>${tx(title)}</h3>
        ${topics.length ? `<ul>${topics.map(topic => assistantTopicRow(topic, field, model)).join('')}</ul>` : `<p>${tx('ui.assistant.empty')}</p>`}
        ${next ? `<button type="button" class="button button-secondary wx-assistant-more" data-action="assistant-unanswered-more"
            data-after-id="${Number(next.id)}" data-after-at="${e(next.created_at ?? '')}">${tx('ui.thread_search.more')}</button>
            <p class="wx-assistant-help" data-assistant-unanswered-status role="status" tabindex="-1"></p>` : ''}
    </section>`;
}

async function loadMoreUnanswered(button) {
    const section = button.closest('.wx-assistant-list');
    const overview = button.closest('[data-assistant-overview]');
    const list = $('ul', section);
    const status = $('[data-assistant-unanswered-status]', section);
    const query = new URLSearchParams({after_id: button.dataset.afterId});
    if (button.dataset.afterAt) query.set('after_at', button.dataset.afterAt);
    if (overview.dataset.assistantCategory) query.set('category_id', overview.dataset.assistantCategory);
    status.textContent = tr('ui.common.loading_content');
    try {
        const {data, next} = await request('/api/admin/assistant/unanswered?' + query);
        if (!button.isConnected) return;
        const existing = new Set(Array.from(list.children, row => Number(row.dataset.topicId)));
        const model = Boolean($('[data-form="assistant-review"]', overview));
        const last = list.lastElementChild;
        list.insertAdjacentHTML('beforeend', data.filter(topic => !existing.has(topic.id))
            .map(topic => assistantTopicRow(topic, 'created_at', model)).join(''));
        if (next) {
            button.dataset.afterId = next.id;
            button.dataset.afterAt = next.created_at ?? '';
        }
        button.hidden = !next;
        const firstAdded = last?.nextElementSibling;
        status.textContent = next ? '' : tr('ui.assistant.queue_end');
        const focus = $('a', firstAdded || last) || status;
        focus.focus();
    } catch (error) {
        status.textContent = '';
        if (button.isConnected) throw error;
    }
}

async function loadAdminAssistant(overview, focusCategory = false) {
    const question = $('textarea[name="question"]', overview);
    if (question) assistantQuestionDrafts.set(overview, question.value);
    overview.innerHTML = `<p role="status">${tx('ui.common.loading_content')}</p>`;
    const candidate = Number(state.route.query.get('assistant_topic'));
    const topicId = Number.isSafeInteger(candidate) && candidate > 0 ? candidate : null;
    const postCandidate = Number(state.route.query.get('assistant_post'));
    const postId = topicId && Number.isSafeInteger(postCandidate) && postCandidate > 0 ? postCandidate : null;
    const categoryCandidate = Number(state.route.query.get('assistant_category'));
    const categoryId = Number.isSafeInteger(categoryCandidate) && categoryCandidate > 0 ? categoryCandidate : null;
    const query = new URLSearchParams();
    if (topicId) query.set('topic', String(topicId));
    if (postId) query.set('post', String(postId));
    if (categoryId) query.set('category_id', String(categoryId));
    try {
        const data = await request('/api/admin/assistant' + (query.size ? '?' + query : ''));
        if (!overview.isConnected) return;
        const categories = new Map(data.categories.map(category => [category.id, category]));
        const activeCategory = categories.get(categoryId);
        overview.dataset.assistantCategory = categoryId ?? '';
        overview.dataset.assistantCategoryName = categoryPath(activeCategory, categories).map(category => category.name).join(' / ');
        const topics = new Map([...data.unanswered, ...data.recent].map(topic => [topic.id, topic]));
        if (data.selected) topics.set(data.selected.id, data.selected);
        overview.innerHTML = `
            <p class="wx-assistant-help">${data.model ? tx('ui.assistant.model', {model: data.model}) : tx('ui.assistant.setup')}</p>
            ${data.model ? `<div class="wx-assistant-connection">
                <button class="button button-secondary" type="button" data-action="assistant-model-check">${tx('ui.assistant.check')}</button>
                <p class="wx-assistant-help" data-assistant-model-status role="status"></p>
            </div>` : ''}
            ${categories.size ? `<form class="wx-assistant-form" data-form="assistant-category">
                <label class="field"><span>${tx('ui.assistant.category')}</span>
                    <select id="assistant-category" name="category_id">
                        ${feedCategoryOptions(data.categories, categoryId)}
                    </select>
                </label>
                <button type="submit" class="button button-secondary">${tx('ui.assistant.apply_category')}</button>
            </form>` : ''}
            ${assistantBriefing(data.metrics, data.model, overview.dataset.assistantCategoryName)}
            ${data.model ? assistantQuestions() : ''}
            ${topicId && !data.selected ? `<p class="wx-assistant-help" role="status">${tx('ui.assistant.public_only')}</p>` : ''}
            ${postId && data.selected && !data.selected_post_id ? `<p class="wx-assistant-help" role="status">${tx('ui.assistant.linked_post_unavailable')}</p>` : ''}
            ${data.model && topics.size ? `<details class="wx-assistant-topic-search">
                <summary>${tx('ui.assistant.search_topic')}</summary>
                <form data-form="assistant-topic-search" class="wx-assistant-form">
                    <label class="field"><span>${tx('ui.assistant.title_or_link')}</span>
                        <input type="search" name="q" minlength="2" maxlength="2048" required autocomplete="off">
                    </label>
                    <button type="submit" class="button button-secondary">${icon('search')}${tx('ui.thread_search.submit')}</button>
                    <div class="form-error" role="alert"></div>
                </form>
                <p class="wx-assistant-help" data-assistant-topic-search-status role="status"></p>
                <ul class="wx-thread-search-results" data-assistant-topic-search-results></ul>
            </details>
            <form data-form="assistant-review" class="wx-assistant-form">
                <label class="field"><span>${tx('ui.assistant.topic')}</span>
                    <select name="topic">${[...topics.values()].map(topic => `<option value="${Number(topic.id)}"${topic.id === data.selected?.id ? ' selected' : ''}>${e(topic.title)}</option>`).join('')}</select>
                </label>
                <button class="button button-primary" type="submit">${icon('spark')}${tx('ui.assistant.analyze')}</button>
                <button type="button" class="button button-ghost" data-action="assistant-clear-review-post" hidden>${tx('ui.assistant.choose_whole_topic')}</button>
                <label class="checkbox-field"><input type="checkbox" name="include_draft" checked><span>${tx('ui.assistant.include_draft')}</span></label>
                <div class="form-error" role="alert"></div>
            </form>
            <p class="wx-assistant-help" data-assistant-review-target role="status"></p>
            <p class="wx-assistant-help" data-assistant-status role="status"></p>
            <section class="wx-assistant-review" data-assistant-result hidden></section>` : ''}
            <div class="wx-assistant-queues">
                ${assistantTopicList('ui.assistant.unanswered', data.unanswered, 'created_at', data.model, data.next_unanswered)}
                ${assistantTopicList('ui.assistant.recent', data.recent, 'updated_at', data.model)}
            </div>`;
        prepareAssistantQuestion(overview);
        const reviewForm = $('[data-form="assistant-review"]', overview);
        if (reviewForm && data.selected_post_id) setAssistantReviewPost(reviewForm, String(data.selected_post_id));
        reviewForm?.elements.topic.addEventListener('change', () => changeAssistantReviewTarget(reviewForm));
        if (reviewForm) bindAssistantDraftPreference(reviewForm.elements.include_draft);
        if (focusCategory) $('#assistant-category', overview)?.focus({preventScroll: true});
    } catch (error) {
        if (error.status === 401 || error.status === 403) assistantQuestionDrafts.delete(overview);
        if (overview.isConnected) overview.innerHTML = `<p role="alert">${e(error.message)}</p>
            <button class="button button-secondary" type="button" data-action="assistant-retry">${tx('ui.common.retry')}</button>
            ${categoryId ? `<button class="button button-ghost" type="button" data-action="assistant-category-clear">${tx('ui.follow.all_categories')}</button>` : ''}`;
    }
}

function bindAssistantDraftPreference(option) {
    const account = state.user?.id;
    if (!account) return;
    const key = `wojtex.assistant.include-draft.v1.${account}`;
    let includeDraft = assistantDraftPreferences.get(account);
    if (includeDraft === undefined) {
        try {
            includeDraft = sessionStorage.getItem(key) !== '0';
        } catch (_) {
            includeDraft = true;
        }
    }
    option.checked = includeDraft;
    option.addEventListener('change', () => {
        assistantDraftPreferences.set(account, option.checked);
        try {
            if (option.checked) sessionStorage.removeItem(key);
            else sessionStorage.setItem(key, '0');
        } catch (_) {
            // Keep the setting in memory when browser storage is unavailable.
        }
    });
}

function changeAssistantCategory(overview, category) {
    const {query} = state.route;
    query.delete('assistant_topic');
    query.delete('assistant_post');
    if (category) query.set('assistant_category', category);
    else query.delete('assistant_category');
    history.replaceState(null, '', '#/admin' + (query.size ? '?' + query : ''));
    return loadAdminAssistant(overview, true);
}

function assistantBriefing(metrics, model, categoryName) {
    return `<section class="wx-assistant-briefing" aria-labelledby="assistant-briefing-title">
        <h3 id="assistant-briefing-title">${categoryName ? tx('ui.assistant.category_scope', {name: categoryName}) : tx('ui.assistant.briefing')}</h3>
        <dl class="wx-assistant-metrics">
            ${Object.entries(assistantMetricLabels).map(([key, label]) =>
                `<div><dt>${tx(label)}</dt><dd data-assistant-metric="${key}">${e(count(metrics[key]))}</dd></div>`
            ).join('')}
        </dl>
        ${model ? `<button type="button" class="button button-secondary" data-action="assistant-briefing">${icon('spark')}${tx('ui.assistant.generate_briefing')}</button>
        <p class="wx-assistant-help" data-assistant-briefing-status role="status"></p>
        <section class="wx-assistant-review" data-assistant-briefing-result hidden></section>` : ''}
    </section>`;
}

function assistantQuestions() {
    return `<section class="wx-assistant-briefing" aria-labelledby="assistant-question-title">
        <h3 id="assistant-question-title">${tx('ui.assistant.ask_title')}</h3>
        <p class="wx-assistant-help" id="assistant-question-help">${tx('ui.assistant.ask_help')}</p>
        <form data-form="assistant-question" class="wx-assistant-form">
            <label class="field"><span>${tx('ui.assistant.question')}</span>
                <textarea name="question" rows="2" maxlength="${assistantQuestionLimit}" required aria-describedby="assistant-question-help assistant-question-count"></textarea>
                <small id="assistant-question-count">${e(editorCount(0, assistantQuestionLimit))}</small>
            </label>
            <button type="submit" class="button button-primary" ${editorSubmitShortcut('ui.assistant.ask')}>${icon('spark')}${tx('ui.assistant.ask')}</button>
            <div class="wx-assistant-question-examples" data-assistant-question-examples role="group" aria-label="${tx('ui.assistant.question_examples')}">
                <button type="button" class="button button-ghost">${tx('ui.assistant.question_activity')}</button>
                <button type="button" class="button button-ghost">${tx('ui.assistant.question_unanswered')}</button>
            </div>
            <div class="form-error" role="alert"></div>
        </form>
        <p class="wx-assistant-help" role="status" data-assistant-question-status></p>
        <section class="wx-assistant-review" data-assistant-answer hidden></section>
    </section>`;
}

function prepareAssistantQuestion(overview) {
    const field = $('textarea[name="question"]', overview);
    if (!field) return;
    field.value = assistantQuestionDrafts.get(overview) ?? '';
    assistantQuestionDrafts.delete(overview);
    const examples = $('[data-assistant-question-examples]', overview);
    const counter = $('#assistant-question-count', overview);
    const updateQuestion = () => {
        examples.hidden = Boolean(field.value.trim());
        counter.textContent = editorCount(field.value.length, field.maxLength);
    };
    field.addEventListener('input', updateQuestion);
    examples.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button || field.readOnly || field.value.trim()) return;
        field.value = button.textContent.trim();
        field.focus();
        updateQuestion();
    });
    updateQuestion();
}

function clearInaccessibleAssistantResult(result, entries, error) {
    if (![401, 403, 404].includes(error.status)) return;
    entries.delete(result);
    result.replaceChildren();
    result.hidden = true;
}

async function askAssistant(form, question) {
    const {assistantCategory, assistantCategoryName} = form.closest('[data-assistant-overview]').dataset;
    const panel = form.closest('.wx-assistant-briefing');
    const status = $('[data-assistant-question-status]', panel);
    const result = $('[data-assistant-answer]', panel);
    form.elements.question.readOnly = true;
    status.textContent = tr('ui.assistant.answering');
    try {
        const {answer, sources} = await request('/api/admin/assistant/ask', {
            method: 'POST', body: {question, category_id: Number(assistantCategory) || null},
        });
        if (!form.isConnected) return;
        result.innerHTML = `<h3 tabindex="-1">${e(question)}</h3>
            <p class="wx-assistant-text">${e(answer)}</p>
            ${sources.length ? `<h4>${tx('ui.assistant.answer_sources')}</h4>
                <ul class="wx-assistant-priorities">${sources.map(topic => `<li>
                    <button type="button" class="button button-ghost" data-action="assistant-topic-select" data-id="${Number(topic.id)}"><strong>${e(topic.title)}</strong></button>
                    <a class="button button-ghost" href="#/thread/${Number(topic.id)}">${tx('ui.assistant.open_topic')}${icon('arrow-up-right')}</a>
                </li>`).join('')}</ul>` : ''}
            <button type="button" class="button button-secondary" data-action="assistant-copy-answer">${tx('ui.assistant.copy_answer')}</button>
            <button type="button" class="button button-secondary" data-action="assistant-download-answer">${icon('download')}${tx('ui.assistant.download_answer')}</button>`;
        assistantAnswers.set(result, {question, answer, sources, category: assistantCategoryName});
        result.hidden = false;
        $('h3', result).focus();
    } catch (error) {
        if (!form.isConnected) return;
        clearInaccessibleAssistantResult(result, assistantAnswers, error);
        throw error;
    } finally {
        status.textContent = '';
        form.elements.question.readOnly = false;
    }
}

async function generateAssistantBriefing(button) {
    const {assistantCategory, assistantCategoryName} = button.closest('[data-assistant-overview]').dataset;
    const panel = button.closest('.wx-assistant-briefing');
    const status = $('[data-assistant-briefing-status]', panel);
    const result = $('[data-assistant-briefing-result]', panel);
    status.textContent = tr('ui.assistant.generating_briefing');
    try {
        const {metrics, briefing} = await request('/api/admin/assistant/briefing', {
            method: 'POST', body: {category_id: Number(assistantCategory) || null},
        });
        if (!button.isConnected) return;
        const content = `<h4 tabindex="-1">${tx('ui.assistant.briefing_summary')}</h4>
            <p class="wx-assistant-text">${e(briefing.summary)}</p>
            ${briefing.priorities.length ? `<h4>${tx('ui.assistant.briefing_priorities')}</h4>
                <ol class="wx-assistant-priorities">${briefing.priorities.map(priority => `<li>
                    <button type="button" class="button button-ghost" data-action="assistant-topic-select" data-id="${Number(priority.topic_id)}"><strong>${e(priority.title)}</strong></button>
                    <p class="wx-assistant-text">${e(priority.reason)}</p>
                </li>`).join('')}</ol>` : ''}
            <button type="button" class="button button-secondary" data-action="assistant-copy-briefing">${tx('ui.assistant.copy_briefing')}</button>
            <button type="button" class="button button-secondary" data-action="assistant-download-briefing">${icon('download')}${tx('ui.assistant.download_briefing')}</button>`;
        $$('[data-assistant-metric]', panel).forEach(metric => {
            metric.textContent = count(metrics[metric.dataset.assistantMetric]);
        });
        result.innerHTML = content;
        assistantBriefings.set(result, {metrics, briefing, category: assistantCategoryName});
        result.hidden = false;
        $('h4', result).focus();
    } catch (error) {
        if (!button.isConnected) return;
        clearInaccessibleAssistantResult(result, assistantBriefings, error);
        throw error;
    } finally {
        status.textContent = '';
    }
}

function assistantAnswerText({question, answer, sources, category}) {
    const sections = [question, answer];
    if (category) sections.unshift(tr('ui.assistant.category_scope', {name: category}));
    if (sources.length) {
        const topics = sources.map((topic, index) =>
            `${count(index + 1)}. ${topic.title}\n${assistantTopicUrl(topic.id)}`
        );
        sections.push(tr('ui.assistant.answer_sources') + '\n\n' + topics.join('\n\n'));
    }
    return sections.join('\n\n');
}

async function copyAssistantAnswer(button) {
    const result = button.closest('[data-assistant-answer]');
    const data = assistantAnswers.get(result);
    if (!data) return;
    await copyAssistantText(button, result, assistantAnswerText(data), {
        title: 'ui.assistant.copy_answer', label: 'ui.assistant.answer', copied: 'ui.assistant.answer_copied',
    });
}

function downloadAssistantAnswer(button) {
    const result = button.closest('[data-assistant-answer]');
    const data = assistantAnswers.get(result);
    if (data && !result.hidden) downloadAssistantText(assistantAnswerText(data), 'wojtex-answer');
}

function assistantTopicUrl(id) {
    return location.origin + location.pathname + '#/thread/' + Number(id);
}

function assistantBriefingText({metrics, briefing, category}) {
    const sections = [
        tr('ui.assistant.briefing'),
        Object.entries(assistantMetricLabels).map(([key, label]) => `${tr(label)} · ${count(metrics[key])}`).join('\n'),
        tr('ui.assistant.briefing_summary') + '\n' + briefing.summary,
    ];
    if (category) sections.splice(1, 0, tr('ui.assistant.category_scope', {name: category}));
    if (briefing.priorities.length) {
        const priorities = briefing.priorities.map((priority, index) =>
            `${count(index + 1)}. ${priority.title}\n${priority.reason}\n${assistantTopicUrl(priority.topic_id)}`
        );
        sections.push(tr('ui.assistant.briefing_priorities') + '\n\n' + priorities.join('\n\n'));
    }
    return sections.join('\n\n');
}

async function copyAssistantBriefing(button) {
    const result = button.closest('[data-assistant-briefing-result]');
    const data = assistantBriefings.get(result);
    if (!data) return;
    await copyAssistantText(button, result, assistantBriefingText(data), {
        title: 'ui.assistant.copy_briefing', label: 'ui.assistant.briefing', copied: 'ui.assistant.briefing_copied',
    });
}

function downloadAssistantText(text, filename) {
    const file = new Blob([text], {type: 'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}-${new Date().toISOString().slice(0, 10)}.txt`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadAssistantBriefing(button) {
    const data = assistantBriefings.get(button.closest('[data-assistant-briefing-result]'));
    if (data) downloadAssistantText(assistantBriefingText(data), 'wojtex-briefing');
}

function assistantReviewText({data, recommendation}) {
    const {review, thread} = data;
    const url = assistantTopicUrl(thread.id);
    const sections = [
        tr('ui.assistant.topic_review') + '\n' + thread.title + '\n' + url,
        tr('ui.assistant.sample', {sample: count(data.sampled_posts), total: count(data.total_posts)}),
        tr('ui.assistant.summary') + '\n' + review.summary,
        tr('ui.assistant.recommendation') + '\n' + tr(recommendation) + '\n' + review.reason,
    ];
    if (data.sources?.length) {
        const sources = data.sources.map((source, index) => {
            const link = url + '?post=' + Number(source.id);
            const label = source.id === data.focused_post_id ? tr('ui.assistant.linked_post') + ' · ' : '';
            return `${count(index + 1)}. ${label}${link}`;
        });
        sections.push(tr('ui.assistant.source_links') + '\n' + sources.join('\n'));
    }
    return sections.join('\n\n');
}

async function copyAssistantReview(button) {
    const result = button.closest('[data-assistant-result]');
    const entry = assistantReviews.get(result);
    if (!entry) return;
    await copyAssistantText(button, result, assistantReviewText(entry), {
        title: 'ui.assistant.copy_review', label: 'ui.assistant.topic_review', copied: 'ui.assistant.review_copied',
    });
}

function downloadAssistantReview(button) {
    const entry = assistantReviews.get(button.closest('[data-assistant-result]'));
    if (!entry) return;
    downloadAssistantText(assistantReviewText(entry), `wojtex-review-${Number(entry.data.thread.id)}`);
}

async function copyAssistantText(button, result, text, {title, label, copied}) {
    const written = await writeClipboardText(text);
    if (!button.isConnected || result.hidden) return;
    if (written) {
        toast(tr(copied));
        return;
    }
    modal(tr(title), tr('ui.assistant.copy_selected'),
        `<label class="field"><span>${tx(label)}</span><textarea rows="8" readonly>\n${e(text)}</textarea></label>`);
    const field = $('textarea', dialog);
    field.focus();
    field.select();
}

async function checkAssistantModel(button) {
    const status = $('[data-assistant-model-status]', button.closest('.wx-assistant-connection'));
    status.textContent = tr('ui.assistant.checking');
    try {
        const result = await request('/api/admin/assistant/model');
        const outcomes = {
            ready: 'ui.assistant.check_ready', missing: 'ui.assistant.check_missing',
            unreachable: 'ui.assistant.check_unreachable', invalid_port: 'ui.assistant.check_invalid_port',
            unconfigured: 'ui.assistant.setup',
        };
        status.textContent = tr(outcomes[result.status] || outcomes.unreachable);
    } catch (error) {
        status.textContent = '';
        if (button.isConnected) throw error;
    }
}

function assistantTargetFromLink(text) {
    try {
        const url = new URL(text, location.href);
        if (url.origin !== location.origin || url.pathname !== location.pathname) return null;
        const match = /^#\/?thread\/([1-9]\d*)(?:\?(.*))?$/.exec(url.hash);
        const topicId = Number(match?.[1]);
        if (!Number.isSafeInteger(topicId) || topicId < 1) return null;
        const post = Number(new URLSearchParams(match[2]).get('post'));
        const postId = Number.isSafeInteger(post) && post > 0 ? post : null;
        return {topicId, postId};
    } catch (_) {
        return null;
    }
}

async function searchAssistantTopics(form, term) {
    if (Array.from(term).length < 2) throw new Error(tr('ui.thread_search.minimum'));
    const panel = form.closest('.wx-assistant-topic-search');
    const status = $('[data-assistant-topic-search-status]', panel);
    const rows = $('[data-assistant-topic-search-results]', panel);
    rows.replaceChildren();
    status.textContent = tr('ui.quick_search.loading');
    const {topicId, postId} = assistantTargetFromLink(term) ?? {};
    const query = new URLSearchParams(topicId ? {topic_id: String(topicId)} : {q: term});
    const category = form.closest('[data-assistant-overview]').dataset.assistantCategory;
    if (category) query.set('category_id', category);
    try {
        const {data} = await request('/api/admin/assistant/topics?' + query);
        if (!form.isConnected) return;
        rows.innerHTML = data.map(topic => `<li>
            <button type="button" class="wx-search-result wx-assistant-topic-choice" data-action="assistant-topic-select" data-id="${Number(topic.id)}"${postId ? ` data-post-id="${postId}"` : ''}>
                ${icon('message')}<span><strong>${e(topic.title)}</strong><small>${e(topic.category)}</small></span>${icon('arrow-right')}
            </button>
        </li>`).join('');
        status.textContent = data.length ? tr('ui.assistant.search_results', {count: counted(data.length, 'topics')})
            : tr(topicId ? 'ui.assistant.link_unavailable' : 'ui.assistant.search_empty');
    } catch (error) {
        status.textContent = '';
        if (form.isConnected) throw error;
    }
}

function selectAssistantTopic(button) {
    const overview = button.closest('[data-assistant-overview]');
    const select = $('[data-form="assistant-review"] select', overview);
    if (!select || select.disabled) return;
    const title = button.dataset.name ?? $('strong', button).textContent;
    const id = button.dataset.id;
    const postId = button.dataset.postId || '';
    const changed = select.value !== id || (select.form.dataset.postId || '') !== postId;
    const current = Array.from(select.options).find(option => option.value === id);
    if (current) current.textContent = title;
    else select.add(new Option(title, id));
    select.value = id;
    if (changed) changeAssistantReviewTarget(select.form, postId);
    else rememberAssistantReviewTarget(select.form);
    const search = button.closest('.wx-assistant-topic-search');
    if (search) search.open = false;
    select.focus();
}

function setAssistantReviewPost(form, postId = '') {
    form.dataset.postId = postId;
    $('[data-action="assistant-clear-review-post"]', form).hidden = !postId;
    $('[data-assistant-review-target]', form.closest('[data-assistant-overview]')).textContent =
        postId ? tr('ui.assistant.include_linked_post') : '';
}

function rememberAssistantReviewTarget(form) {
    const {query} = state.route;
    query.set('assistant_topic', form.elements.topic.value);
    if (form.dataset.postId) query.set('assistant_post', form.dataset.postId);
    else query.delete('assistant_post');
    const hash = '#/admin?' + query;
    if (location.hash !== hash) history.replaceState(history.state, '', hash);
}

function changeAssistantReviewTarget(form, postId = '') {
    clearAssistantReview(form.closest('[data-assistant-overview]'));
    setAssistantReviewPost(form, postId);
    $('.form-error', form).textContent = '';
    rememberAssistantReviewTarget(form);
}

function clearAssistantReview(overview) {
    const result = $('[data-assistant-result]', overview);
    result.hidden = true;
    result.replaceChildren();
    assistantReviews.delete(result);
    return result;
}

async function reviewAssistantTopic(form, id) {
    const overview = form.closest('[data-assistant-overview]');
    const status = $('[data-assistant-status]', overview);
    rememberAssistantReviewTarget(form);
    const result = clearAssistantReview(overview);
    const select = form.elements.topic;
    const draftOption = form.elements.include_draft;
    const includeDraft = draftOption.checked;
    const wholeTopic = $('[data-action="assistant-clear-review-post"]', form);
    const postId = Number(form.dataset.postId) || null;
    select.disabled = true;
    draftOption.disabled = true;
    wholeTopic.disabled = true;
    status.textContent = tr('ui.assistant.analyzing');
    try {
        const data = await request(`/api/admin/assistant/topics/${id}/review`, {
            method: 'POST', body: {post_id: postId, include_draft: includeDraft},
        });
        if (!form.isConnected || Number(select.value) !== id) return;
        const {thread, review} = data;
        const action = Object.hasOwn(assistantActions, review.action) ? assistantActions[review.action] : null;
        const recommendation = action?.label ?? 'ui.assistant.no_action';
        assistantReviews.set(result, {data, action, recommendation});
        result.innerHTML = `
            <h3 tabindex="-1">${e(thread.title)}</h3>
            <p class="wx-assistant-help">${tx('ui.assistant.sample', {sample: count(data.sampled_posts), total: count(data.total_posts)})}</p>
            ${data.sources?.length ? `<details class="wx-assistant-review-sources wx-assistant-list">
                <summary>${tx('ui.assistant.sources')}</summary>
                <ul>${data.sources.map(source => `<li>
                    ${source.id === data.focused_post_id ? `<small>${tx('ui.assistant.linked_post')}</small>` : ''}
                    <p class="wx-assistant-text">${e(source.excerpt)}</p>
                    <a class="button button-small button-ghost" href="#/thread/${Number(thread.id)}?post=${Number(source.id)}">${tx('ui.assistant.open_source')}${icon('arrow-up-right')}</a>
                </li>`).join('')}</ul>
            </details>` : ''}
            <h4>${tx('ui.assistant.summary')}</h4><p class="wx-assistant-text">${e(review.summary)}</p>
            <h4>${tx(recommendation)}</h4>
            <p class="wx-assistant-text">${e(review.reason)}</p>
            ${action ? `<button type="button" class="button button-secondary" data-action="assistant-apply">${tx('ui.assistant.review_action')}</button>` : ''}
            <a class="button button-ghost" href="#/thread/${Number(thread.id)}">${tx('ui.assistant.open_topic')}</a>
            <button type="button" class="button button-secondary" data-action="assistant-copy-review">${tx('ui.assistant.copy_review')}</button>
            <button type="button" class="button button-secondary" data-action="assistant-download-review">${icon('download')}${tx('ui.assistant.download_review')}</button>
            ${review.draft?.trim() ? `<label class="field wx-assistant-draft"><span>${tx('ui.assistant.draft')}</span>
                <textarea rows="5" maxlength="${editorBodyLimit}" data-assistant-draft>\n${e(review.draft)}</textarea></label>
                <div data-assistant-draft-controls>
                    <button type="button" class="button button-primary" data-action="assistant-use-draft">${tx('ui.assistant.use_draft')}</button>
                    ${data.focused_post_id ? `<button type="button" class="button button-secondary" data-action="assistant-use-draft" data-include-post>${tx('ui.assistant.use_draft_with_post')}</button>` : ''}
                    <button type="button" class="button button-secondary" data-action="assistant-copy">${tx('ui.assistant.copy')}</button>
                    <button type="button" class="button button-ghost" data-action="assistant-reset-draft" disabled>${tx('ui.assistant.reset_draft')}</button>
                </div>` : ''}`;
        result.hidden = false;
        $('h3', result).focus();
    } catch (error) {
        if (form.isConnected) throw error;
    } finally {
        select.disabled = false;
        draftOption.disabled = false;
        wholeTopic.disabled = false;
        status.textContent = '';
    }
}

function updateAssistantDraftActions(field) {
    const result = field.closest('[data-assistant-result]');
    const empty = !field.value.trim();
    for (const button of $$('[data-assistant-draft-controls] button', result)) {
        const unavailable = button.dataset.action === 'assistant-reset-draft' ? field.value === field.defaultValue : empty;
        button.disabled = unavailable || button.dataset.busy === '1';
    }
}

async function useAssistantDraft(button) {
    const result = button.closest('[data-assistant-result]');
    const entry = assistantReviews.get(result);
    if (!entry) return;
    let text = $('[data-assistant-draft]', result).value;
    if (!text.trim()) return;
    const id = Number(entry.data.thread.id);
    const postId = Number(entry.data.focused_post_id);
    const storage = window.WojtexDrafts;
    const key = storage?.keyFor(state.user, id);
    if (!key) throw new Error(tr('ui.drafts.unavailable'));
    if (button.hasAttribute('data-include-post') && postId) {
        const label = escapeMarkdownText(tr('ui.assistant.reply_source'));
        text += `\n\n[${label}](#/thread/${id}?post=${postId})`;
    }
    const {raw, draft} = storage.read(key);
    const body = draft?.body ? draft.body + '\n\n' + text : text;
    if (body.length > editorBodyLimit) throw new Error(tr('ui.assistant.draft_too_long'));
    const saved = storage.write(key, {body}, raw);
    if (saved.status !== 'saved') {
        throw new Error(tr(saved.status === 'conflict' ? 'ui.assistant.draft_conflict' : 'ui.drafts.unavailable'));
    }

    history.pushState(null, '', `#/thread/${id}`);
    const viewToken = state.viewToken + 1;
    await navigate();
    if (state.viewToken !== viewToken) return;
    const field = $('#reply-panel textarea');
    if (field) {
        field.setSelectionRange(field.value.length, field.value.length);
        focusReplyEditor(field);
    }
}

function confirmAssistantReview(button) {
    const result = button.closest('[data-assistant-result]');
    const entry = assistantReviews.get(result);
    if (!entry?.action) return;
    const {data, action: {field, label}} = entry;
    const action = tr(label);
    confirmModal(action, tr('ui.assistant.confirm', {action, title: data.thread.title}), action, async () => {
        if (assistantReviews.get(result) !== entry || !entry.action) {
            closeDialog();
            return;
        }
        const confirmation = $('[data-form="confirm"]', dialog);
        await request(`/api/threads/${Number(data.thread.id)}`, {method: 'PATCH', body: {[field]: true}});
        const returnFocus = dialog.open && confirmation?.isConnected;
        if (returnFocus) closeDialog();
        if (assistantReviews.get(result) === entry) {
            entry.action = null;
            button.remove();
            if (returnFocus && result.isConnected) $('h3', result).focus({preventScroll: true});
        }
        toast(tr('ui.assistant.applied'));
    }, data.review.action === 'lock');
}
function adminSettings(){const s=state.admin.settings||state.bootstrap.settings;const stats=state.admin.stats||state.bootstrap.stats;return `<div class="admin-intro"><h2>${tx('ui.admin.settings_title')}</h2><p>${tx('ui.admin.settings_subtitle')}</p></div><div class="admin-metrics"><div class="admin-metric"><strong>${count(stats.users)}</strong><span>${e(noun(stats.users,'people'))}</span></div><div class="admin-metric"><strong>${count(stats.threads)}</strong><span>${e(noun(stats.threads,'topics'))}</span></div><div class="admin-metric"><strong>${count(stats.posts)}</strong><span>${e(noun(stats.posts,'posts'))}</span></div></div><form data-form="settings"><div class="form-error" role="alert"></div><label class="field"><span>${tx('ui.admin.site_name')}</span><input name="site_name" value="${e(s.site_name)}" required minlength="2" maxlength="80"></label><label class="field"><span>${tx('ui.admin.tagline')}</span><input name="tagline" value="${e(s.tagline)}" required maxlength="160"></label><label class="field"><span>${tx('ui.admin.welcome_title')}</span><input name="welcome_title" value="${e(s.welcome_title)}" required maxlength="180"></label><label class="field"><span>${tx('ui.admin.welcome_text')}</span><textarea name="welcome_text" required maxlength="500" style="min-height:90px">${e(s.welcome_text)}</textarea></label><div class="form-row"><label class="field"><span>${tx('ui.admin.theme')}</span><select name="theme">${['dark','midnight','light','system'].map(mode=>`<option value="${mode}" ${s.theme===mode?'selected':''}>${tx('ui.appearance.'+mode)}</option>`).join('')}</select></label><label class="field"><span>${tx('ui.admin.accent')}</span><select name="accent">${['blue','violet','cyan','green','amber','rose'].map(accent=>`<option value="${accent}" ${s.accent===accent?'selected':''}>${tx('ui.appearance.'+accent)}</option>`).join('')}</select></label></div><label class="checkbox-field"><input type="checkbox" name="registration_open" ${s.registration_open?'checked':''}><span>${tx('ui.admin.registration')}</span></label><div class="form-footer"><button class="button button-primary" type="submit">${icon('check')}${tx('ui.admin.save_settings')}</button></div></form>${state.admin.recent_actions?.length?`<h3 class="admin-section-heading">${tx('ui.admin.recent_actions')}</h3>${state.admin.recent_actions.slice(0,8).map(a=>`<div class="audit-row">${tx('ui.audit.'+a.action,{},a.action)}<time>${e(dateTitle(a.created_at))}</time></div>`).join('')}`:''}`;}
function adminCategories(categories, query, access) {
    const categoriesById = new Map(categories.map(category => [category.id, category]));
    const rows = categories.map(category => {
        const path = categoryPath(category, categoriesById);
        const ancestors = path.slice(0, -1);
        const parentPath = ancestors.map(item => item.name).join(' / ');
        const inherited = ancestors.some(item => item.is_private);
        const restricted = category.is_private || inherited || path[0]?.parent_id !== null;
        const privacy = category.is_private ? tx('ui.topic.private')
            : inherited ? tx('ui.category.parent_private') : '';
        const color = tone(category.color);
        return `<div class="plugin-card wx-admin-category" data-category-access="${restricted ? 'restricted' : 'public'}">
            <span class="plugin-icon" style="color:${color};background:color-mix(in srgb,${color} 12%,transparent)">${icon(category.icon)}</span>
            <div class="plugin-copy">
                ${parentPath ? `<small class="wx-admin-category-path">${e(parentPath)}</small>` : ''}
                <h3>${e(category.name)}${privacy ? ` <span class="tag tag-private">${privacy}</span>` : ''}</h3>
                <p>${e(category.description || tr('ui.common.no_description'))}</p>
                <small>${e(counted(category.threads_count, 'topics'))}</small>
            </div>
            <button type="button" class="icon-button" data-action="edit-category" data-id="${Number(category.id)}" aria-label="${tx('ui.admin.edit_category', {name: category.name})}">${icon('edit')}</button>
            <button type="button" class="switch" role="switch" aria-label="${tx('ui.admin.public_access', {name: category.name})}" aria-checked="${!category.is_private}" data-action="category-visibility" data-id="${Number(category.id)}" title="${tx(category.is_private ? 'ui.admin.make_public' : 'ui.admin.make_private')}"></button>
        </div>`;
    }).join('');
    return `<div class="admin-intro"><h2>${tx('ui.admin.categories_title')}</h2><p>${tx('ui.admin.categories_subtitle')}</p></div>
        <button type="button" class="button button-secondary button-small" data-action="new-category">${icon('plus')}${tx('ui.category.create')}</button>
        ${rows ? `<div class="wx-feed-filters wx-admin-category-filters" role="search" aria-label="${tx('ui.directory.search')}">
            <label class="field" for="admin-category-query"><span>${tx('ui.directory.search')}</span><input id="admin-category-query" type="search" maxlength="150" value="${e(query)}" autocomplete="off" aria-controls="admin-category-results"></label>
            <label class="field" for="admin-category-access"><span>${tx('ui.admin.category_access')}</span><select id="admin-category-access" aria-controls="admin-category-results">
                <option value="">${tx('ui.admin.categories_all')}</option>
                <option value="public"${access === 'public' ? ' selected' : ''}>${tx('ui.admin.categories_public')}</option>
                <option value="restricted"${access === 'restricted' ? ' selected' : ''}>${tx('ui.admin.categories_restricted')}</option>
            </select></label>
            <div class="wx-feed-filter-actions"><button type="button" class="button button-ghost" data-clear-category-filters hidden>${tx('ui.feed.saved_filter_clear')}</button></div>
            <p role="status"></p>
        </div>
        <div id="admin-category-results">
            ${rows}
            <div data-category-filter-empty hidden>${empty(tr('ui.directory.no_matches'), tr('ui.admin.category_filter_empty_help'), 'search')}</div>
        </div>` : empty(tr('ui.admin.first_category'), tr('ui.admin.first_category_help'), 'layers')}
        <div class="notice warning"><strong>${tx('ui.admin.import_private')}</strong><p>${tx('ui.admin.import_private_help')}</p></div>`;
}

function bindAdminCategoryFilters(view, categories) {
    const filters = $('.wx-admin-category-filters', view);
    if (!filters) return;
    const query = $('#admin-category-query', filters);
    const access = $('#admin-category-access', filters);
    const clear = $('[data-clear-category-filters]', filters);
    const status = $('[role="status"]', filters);
    const entries = $$('#admin-category-results .wx-admin-category', view).map((row, index) => {
        const category = categories[index];
        const path = $('.wx-admin-category-path', row)?.textContent;
        const text = categorySearchText([category.name, category.description, category.slug, path].filter(Boolean).join(' '));
        return {row, text};
    });
    const emptyResults = $('[data-category-filter-empty]', view);

    function applyFilters() {
        const words = categorySearchText(query.value).split(/\s+/u).filter(Boolean);
        const visibility = access.value;
        let total = 0;
        for (const {row, text} of entries) {
            const matchesAccess = !visibility || row.dataset.categoryAccess === visibility;
            row.hidden = !matchesAccess || !words.every(word => text.includes(word));
            if (!row.hidden) total++;
        }
        const label = counted(total, 'categories');
        if (status.textContent !== label) status.textContent = label;
        emptyResults.hidden = total > 0;
        clear.hidden = !query.value && !visibility;
    }

    query.addEventListener('input', event => {
        if (!event.isComposing) applyFilters();
    });
    query.addEventListener('compositionend', applyFilters);
    access.addEventListener('change', applyFilters);
    clear.addEventListener('click', () => {
        query.value = '';
        access.value = '';
        applyFilters();
        query.focus();
    });
    applyFilters();
}

function focusAdminCategoryAction(action, id) {
    const control = $(`[data-action="${action}"][data-id="${Number(id)}"]`);
    (control && !control.closest('[hidden]') ? control : $('#admin-category-query'))?.focus();
}
function adminPlugins(){return `<div class="admin-intro"><h2>${tx('ui.admin.plugins_title')}</h2><p>${tx('ui.admin.plugins_subtitle')}</p></div>${(state.admin.plugins||[]).map(p=>{const id=p.id||p.key;return `<div class="plugin-card"><span class="plugin-icon">${icon(id==='shoutbox'?'chat':id==='rankings'?'trophy':id==='welcome'?'spark':'puzzle')}</span><div class="plugin-copy"><h3>${e(p.name)}</h3><p>${e(p.description)}</p><small>${e(p.version||'0.1.0')}${p.author?' · '+e(p.author):''}</small></div><button class="switch" role="switch" aria-checked="${!!p.enabled}" aria-label="${tx('ui.admin.module_label',{name:p.name})}" data-action="toggle-plugin" data-id="${e(id)}" data-enabled="${p.enabled?'1':'0'}"></button></div>`;}).join('')}<div class="notice"><strong>${tx('ui.admin.extensions_title')}</strong><p>${tx('ui.admin.extensions_help')}</p></div>`;}
function adminUsers() {
    const search = state.adminUserSearch;
    const status = search?.filters.status || '';
    return `<div class="admin-intro"><h2>${tx('ui.admin.users_title')}</h2><p>${tx('ui.admin.users_subtitle')}</p></div>
        <form data-form="admin-user-search" class="wx-feed-filters">
            <label class="field"><span>${tx('ui.admin.search_users_label')}</span>
                <input type="search" id="admin-user-query" name="q" value="${e(search?.filters.q)}" minlength="2" maxlength="80" placeholder="${tx('ui.admin.search_users_hint')}">
            </label>
            <label class="field"><span>${tx('ui.admin.user_status')}</span>
                <select name="status">
                    <option value="">${tx('ui.admin.users_all')}</option>
                    <option value="active"${status === 'active' ? ' selected' : ''}>${tx('ui.admin.users_active')}</option>
                    <option value="blocked"${status === 'blocked' ? ' selected' : ''}>${tx('ui.admin.users_blocked')}</option>
                </select>
            </label>
            <div class="wx-feed-filter-actions">
                <button type="submit" class="button button-secondary">${icon('search')}${tx('ui.admin.search_users_button')}</button>
                ${search ? `<button type="button" class="button button-ghost" data-action="admin-users-reset">${tx('ui.admin.search_users_reset')}</button>` : ''}
            </div>
            <div class="form-error" role="alert"></div>
        </form>
        <div data-admin-user-results>${adminUserResults()}</div>`;
}

function adminUserResults() {
    const search = state.adminUserSearch;
    const users = search?.matches ?? state.admin.users ?? [];
    return `<p class="form-note">${search
            ? users.length ? tx('ui.admin.search_users_count', {count: count(users.length)}) : tx('ui.admin.search_users_none')
            : tx('ui.admin.search_users_help')}</p>
        ${users.map(user => `<div class="admin-user">${avatar(user)}
            <div class="admin-user-info"><strong>${e(user.name)} <small>(#${Number(user.id)})</small>${role(user)}
                ${user.is_banned ? `<span class="tag tag-private">${tx('ui.admin.blocked')}</span>` : ''}</strong>
                <small>${e(user.email || tr('ui.admin.joined', {date: relative(user.created_at)}))}</small>
            </div>
            ${user.role !== 'admin' && user.id !== state.user?.id ? `<button type="button" class="button button-small ${user.is_banned ? 'button-secondary' : 'button-danger'}" data-action="ban-user" data-id="${Number(user.id)}" data-banned="${user.is_banned ? '1' : '0'}">
                ${tx(user.is_banned ? 'ui.common.unblock' : 'ui.common.block')}</button>` : ''}
        </div>`).join('')}
        ${!search && !users.length ? empty(tr('ui.admin.no_users'), tr('ui.admin.no_users_help'), 'users') : ''}`;
}

function repaintAdminUserResults() {
    const region = $('[data-admin-user-results]');
    if (!region) return;
    const active = document.activeElement;
    const focusedId = region.contains(active) ? active.dataset.id : null;
    region.innerHTML = adminUserResults();
    if (focusedId) {
        const control = $(`[data-action="ban-user"][data-id="${Number(focusedId)}"]`, region);
        (control || $('#admin-user-query')).focus({preventScroll: true});
    }
}

async function lookupAdminUsers(filters) {
    const {data} = await request('/api/admin/users/search?' + new URLSearchParams(filters));
    return data;
}

function confirmAdminUserBan(button, id) {
    const banned = button.dataset.banned === '1';
    const user = (state.adminUserSearch?.matches ?? state.admin.users).find(account => account.id === id);
    confirmModal(tr(banned ? 'ui.admin.unblock_title' : 'ui.admin.block_title'),
        tr(banned ? 'ui.admin.unblock_body' : 'ui.admin.block_body', {name: user?.name || tr('ui.user.fallback')}),
        tr(banned ? 'ui.common.unblock' : 'ui.common.block'), async () => {
            const {user: updated} = await request(`/api/admin/users/${id}`, {method: 'PATCH', body: {is_banned: !banned}});
            closeDialog();
            const updateStatus = account => account.id === id ? {...account, ...updated} : account;
            const overview = {...state.admin, users: (state.admin.users || []).map(updateStatus)};
            state.admin = overview;
            const search = state.adminUserSearch ? {...state.adminUserSearch} : null;
            if (search) {
                const status = search.filters.status;
                search.matches = search.matches.map(updateStatus)
                    .filter(account => !status || account.is_banned === (status === 'blocked'));
                state.adminUserSearch = search;
            }
            repaintAdminUserResults();
            const fresh = await request('/api/admin');
            if (state.admin === overview) {
                state.admin = fresh;
                if (!state.adminUserSearch) repaintAdminUserResults();
            }
            if (search && state.adminUserSearch === search) {
                const matches = await lookupAdminUsers(search.filters);
                if (state.adminUserSearch === search) {
                    search.matches = matches;
                    repaintAdminUserResults();
                }
            }
            toast(tr(banned ? 'ui.admin.access_restored' : 'ui.admin.user_blocked'));
        }, !banned);
}
function adminGroups(){
    const groups=state.groupData?.groups||[];
    const users=state.admin?.users||[];
    const selectedUsers=state.groupUserMatches===null?users:state.groupUserMatches;
    const categories=(state.admin?.categories||[]).filter(c=>c.is_private);
    return `<div class="admin-intro"><h2>${tx('ui.groups.title')}</h2><p>${tx('ui.groups.subtitle')}</p></div>
    <div class="notice warning">${tx('ui.groups.scope')}</div>
    <form data-form="group-create" class="language-default-form"><div class="form-error" role="alert"></div><label class="field"><span>${tx('ui.groups.name')}</span><input name="name" minlength="2" maxlength="80" required placeholder="${tx('ui.groups.name_hint')}"></label><div class="form-footer"><button class="button button-primary" type="submit">${icon('plus')}${tx('ui.groups.create')}</button></div></form>
    <form data-form="group-user-search" class="form-row" style="margin-top:18px"><div class="form-error" role="alert"></div><label class="field"><span>${tx('ui.groups.search_label')}</span><input name="q" value="${e(state.groupUserTerm||'')}" minlength="2" maxlength="80" required placeholder="${tx('ui.groups.search_hint')}"></label><div class="field"><span>&nbsp;</span><button class="button button-secondary" type="submit">${icon('search')}${tx('ui.groups.search_button')}</button>${state.groupUserMatches!==null?`<button class="button button-small button-secondary" type="button" data-action="group-clear-search">${tx('ui.groups.clear_search')}</button>`:''}</div></form>
    <p class="form-note">${state.groupUserMatches===null?tx('ui.groups.search_help'):state.groupUserMatches.length?tx('ui.groups.search_results',{count:count(state.groupUserMatches.length)}):tx('ui.groups.search_empty')}</p>
    ${groups.length?groups.map(group=>{
       const members=users.filter(u=>group.member_ids?.includes(u.id));
       return `<article class="panel" style="padding:18px;margin-top:18px;background:var(--surface,#151827)">
         <div class="plugin-card"><span class="plugin-icon">${icon('users')}</span><div class="plugin-copy"><h3>${e(group.name)}</h3><small>${tx('ui.groups.members',{count:count(group.member_count??members.length)})}</small></div><button class="button button-small button-danger" type="button" data-action="group-delete" data-id="${Number(group.id)}">${tx('ui.common.delete')}</button></div>
         <form data-form="group-rename" data-id="${Number(group.id)}" class="form-row"><div class="form-error" role="alert"></div><label class="field"><span>${tx('ui.groups.rename')}</span><input name="name" value="${e(group.name)}" minlength="2" maxlength="80" required></label><div class="field"><span>&nbsp;</span><button type="submit" class="button button-small button-secondary">${tx('ui.common.save_changes')}</button></div></form>
         <h3 class="admin-section-heading">${tx('ui.groups.members_label')}</h3><p class="form-note">${members.length?members.map(u=>e(u.name)).join(' · '):tx('ui.groups.no_members')}</p>
         <form data-form="group-member" data-id="${Number(group.id)}"><div class="form-error" role="alert"></div><div class="form-row"><label class="field"><span>${tx('ui.groups.user')}</span><select name="user_id" required>${selectedUsers.length?selectedUsers.map(u=>`<option value="${Number(u.id)}">${e(u.name)} (#${Number(u.id)})${state.groupUserMatches!==null&&u.group_ids?.includes(group.id)?` · ${tx('ui.groups.already_member')}`:''}${u.is_banned?` · ${tx('ui.admin.blocked')}`:''}</option>`).join(''):`<option value="">${tx('ui.groups.search_empty')}</option>`}</select></label><label class="field"><span>${tx('ui.groups.action')}</span><select name="enabled"><option value="1">${tx('ui.groups.add')}</option><option value="0">${tx('ui.groups.remove')}</option></select></label></div><div class="form-footer"><button type="submit" class="button button-small button-primary" ${selectedUsers.length?'':'disabled'}>${tx('ui.groups.save_member')}</button></div></form>
         <h3 class="admin-section-heading">${tx('ui.groups.private_rooms')}</h3>
         ${categories.length?categories.map(category=>{const access=group.permissions?.find(p=>p.category_id===category.id)||{};return `<form data-form="group-permission" data-id="${Number(group.id)}" data-category="${Number(category.id)}" style="margin:12px 0;padding:12px;border:1px solid var(--border,#39394a);border-radius:12px"><div class="form-error" role="alert"></div><strong>${e(category.name)}</strong><div class="form-row"><label class="checkbox-field"><input type="checkbox" name="view" ${access.view?'checked':''}><span>${tx('ui.groups.view')}</span></label><label class="checkbox-field"><input type="checkbox" name="create" ${access.create?'checked':''}><span>${tx('ui.groups.create_topics')}</span></label><label class="checkbox-field"><input type="checkbox" name="reply" ${access.reply?'checked':''}><span>${tx('ui.groups.reply')}</span></label></div><button class="button button-small button-secondary" type="submit">${tx('ui.groups.save_rights')}</button></form>`;}).join(''):`<p class="form-note">${tx('ui.groups.no_private')}</p>`}
         </article>`;
    }).join(''):`<p class="form-note">${tx('ui.groups.no_groups')}</p>`}`;
}
function adminLanguages(){
    const languages=state.languageData?.languages||i18n.languages||[];
    const defaultLocale=state.languageData?.default_locale||state.admin.settings?.default_locale||state.bootstrap.settings?.default_locale||i18n.locale;
    const options=languages.map(language=>`<option value="${e(language.code)}" ${language.code===defaultLocale?'selected':''}>${e(language.native_name||language.name)} (${e(language.code)})</option>`).join('');
    return `<div class="admin-intro"><h2>${tx('ui.languages.title')}</h2><p>${tx('ui.languages.subtitle')}</p></div>
        <form data-form="language-default" class="language-default-form"><div class="form-error" role="alert"></div><label class="field"><span>${tx('ui.languages.default')}</span><select name="default_locale" required>${options}</select><small>${tx('ui.languages.default_help')}</small></label><div class="form-footer"><button class="button button-primary" type="submit">${icon('check')}${tx('ui.languages.save_default')}</button></div></form>
        <h3 class="admin-section-heading">${tx('ui.languages.catalog')}</h3><div class="language-catalog">${languages.map(language=>{const coverage=Math.max(0,Math.min(100,Number(language.coverage)||0));return `<article class="language-card"><div class="language-card-heading"><span class="plugin-icon">${icon('globe')}</span><div><h4>${e(language.native_name||language.name)} <span class="language-code">${e(language.code)}</span></h4><p>${e(language.name)} · ${tx('ui.languages.version',{version:language.version})}</p></div><span class="tag ${language.builtin?'tag-neutral':''}">${tx(language.builtin?'ui.languages.builtin':'ui.languages.custom')}</span></div><div class="language-progress-label"><span>${tx('ui.languages.coverage',{percent:count(coverage)})}</span><span>${tx(Number(language.missing_count)>0?'ui.languages.missing':'ui.languages.complete',{count:count(language.missing_count)})}</span></div><div class="language-progress" role="progressbar" aria-label="${e(language.native_name||language.name)}" aria-valuenow="${coverage}" aria-valuemin="0" aria-valuemax="100"><span style="width:${coverage}%"></span></div></article>`;}).join('')}</div>
        <h3 class="admin-section-heading">${tx('ui.languages.install_title')}</h3><p class="form-note">${tx('ui.languages.install_help')}</p><div class="language-templates"><a class="button button-secondary button-small" href="/api/admin/languages/template?locale=en" download>${icon('download')}${tx('ui.languages.template_en')}</a><a class="button button-secondary button-small" href="/api/admin/languages/template?locale=pl" download>${icon('download')}${tx('ui.languages.template_pl')}</a></div>
        <form data-form="language-upload"><div class="form-error" role="alert"></div><label class="field"><span>${tx('ui.languages.file')}</span><input type="file" name="file" accept="application/json,.json" required><small>${tx('ui.languages.file_help')}</small></label><label class="checkbox-field"><input type="checkbox" name="replace"><span>${tx('ui.languages.replace')}</span></label><p class="form-note">${tx('ui.languages.replace_help')}</p><div class="form-footer"><button class="button button-primary" type="submit">${icon('plus')}${tx('ui.languages.install')}</button></div></form>`;
}
function adminImport(){return `<div class="admin-intro"><h2>${tx('ui.import.title')}</h2><p>${tx('ui.import.subtitle')}</p></div><div class="import-steps"><div class="import-step"><span>01</span><h3>${tx('ui.import.export_title')}</h3><p>${tx('ui.import.export_help')}</p></div><div class="import-step"><span>02</span><h3>${tx('ui.import.analysis_title')}</h3><p>${tx('ui.import.analysis_help')}</p></div><div class="import-step"><span>03</span><h3>${tx('ui.import.review_title')}</h3><p>${tx('ui.import.review_help')}</p></div></div><div class="notice warning"><strong>${tx('ui.import.scope_title')}</strong><p>${tx('ui.import.scope_help')}</p></div><form data-form="import"><div class="form-error" role="alert"></div><label class="field"><span>${tx('ui.import.file_label')}</span><input type="file" name="file" accept="application/json,.json" ${state.importFile?'':'required'}><small>${tx('ui.import.file_help')}${state.importFile?' '+tx('ui.import.selected',{name:state.importFile.name}):''}</small></label><div class="form-footer"><button type="submit" class="button button-primary">${icon('search')}${tx('ui.import.analyze')}</button></div></form><div id="import-result"></div>`;}
function renderImportReport(){const el=$('#import-result');if(!el||!state.importReport)return;const r=state.importReport;const labels={users:tr('ui.import.accounts'),forums:tr('ui.admin.categories'),categories:tr('ui.admin.categories'),threads:tr('ui.import.topics'),posts:tr('ui.import.posts'),skipped:tr('ui.import.skipped')};const counts=r.counts||r.imported||{};let warnings=Array.isArray(r.warnings)?r.warnings:[];const imported=['completed','already_imported','imported','success'].includes(r.status)||r.imported===true;el.innerHTML=`<section class="import-result"><h3 class="${imported?'success-text':''}">${e(imported?tr('ui.import.completed'):tr('ui.import.analysis_result'))}</h3><div class="import-counts">${Object.entries(counts).map(([key,value])=>`<div class="import-count">${e(labels[key]||key)}<strong>${e(typeof value==='object'?JSON.stringify(value):count(value))}</strong></div>`).join('')}</div>${warnings.length?`<ul class="import-warnings">${warnings.map(w=>`<li>${e(typeof w==='object'?w.message||JSON.stringify(w):w)}</li>`).join('')}</ul>`:''}${r.source_id?`<p class="form-note section-spacer">${tx('ui.import.source',{source:r.source_id})}</p>`:''}<details><summary>${tx('ui.import.report')}</summary><pre>${e(JSON.stringify(r,null,2))}</pre></details>${state.importPreviewOK&&!imported?`<form data-form="import-execute"><div class="form-error" role="alert"></div><label class="checkbox-field"><input type="checkbox" name="confirm_private" required><span>${tx('ui.import.confirm_scope')}</span></label><div class="form-footer"><button class="button button-primary" type="submit">${icon('database')}${tx('ui.import.execute')}</button></div></form>`:''}${imported?`<div class="notice"><strong>${tx('ui.import.review_now')}</strong><p>${tx('ui.import.review_now_help')}</p></div>`:''}</section>`;}

const dialog=$('#app-dialog');
const quickSearchDialog = $('#quick-search-dialog');
const draftForms = new WeakMap();
const pendingDraftForms = new Set();

function draftControls() {
    return `<div class="wx-draft-bar" data-draft-bar hidden>
        <span data-draft-status role="status"></span>
        <button type="button" class="text-button" data-action="overwrite-draft" hidden>${tx('ui.drafts.overwrite')}</button>
        <button type="button" class="text-button" data-action="discard-draft" hidden>${tx('ui.drafts.discard')}</button>
    </div>`;
}

function draftSnapshot(form) {
    const {body, title, category_id: category} = form.elements;
    const entry = draftForms.get(form);
    if (entry?.published !== undefined) {
        return body.value === entry.published ? null : {body: body.value, baseline: entry.baseline};
    }
    if (!body.value.trim() && !title?.value.trim()) return null;
    return title ? {body: body.value, title: title.value, categoryId: category.value ? Number(category.value) : null} : {body: body.value};
}

function showDraftStatus(form, status) {
    const bar = $('[data-draft-bar]', form);
    const hasText = Boolean(draftSnapshot(form));
    if (hasText && form.elements.category_id?.value === '' && ['saved', 'restored'].includes(status)) {
        status = 'category';
    }
    const entry = draftForms.get(form);
    if (hasText && entry?.revision !== entry?.baseline && ['saved', 'restored'].includes(status)) status = 'changed';
    const message = {
        saved: tr('ui.drafts.saved'),
        restored: tr('ui.drafts.restored'),
        unavailable: tr('ui.drafts.unavailable'),
        conflict: tr('ui.drafts.conflict'),
        discarded: tr('ui.drafts.discarded'),
        category: tr('ui.drafts.category_unavailable'),
        changed: tr('ui.drafts.edit_changed'),
    }[status] || '';
    bar.hidden = !message && !hasText;
    const label = $('[data-draft-status]', bar);
    if (label.textContent !== message) label.textContent = message;
    $('[data-action="discard-draft"]', bar).hidden = !hasText;
    $('[data-action="overwrite-draft"]', bar).hidden = status !== 'conflict' || !hasText;
}

function bindDraft(form, targetId = null) {
    const editing = form.dataset.form === 'edit-post';
    const key = window.WojtexDrafts?.keyFor(state.user, targetId, editing ? 'edit' : 'reply');
    if (!key) return;
    const {raw, draft} = WojtexDrafts.read(key);
    const entry = {key, raw, timer: null};
    if (editing) {
        entry.published = form.elements.body.value;
        entry.revision = WojtexDrafts.revisionFor(entry.published);
        entry.baseline = draft?.baseline ?? entry.revision;
    }
    draftForms.set(form, entry);
    if (!draft) return;
    if (editing && draft.body === entry.published) {
        const result = WojtexDrafts.write(key, null, raw);
        if (result.status === 'saved') entry.raw = result.raw;
        entry.baseline = entry.revision;
        return;
    }

    form.elements.body.value = draft.body;
    updateEditorCounter(form.elements.body);
    if (form.elements.title) {
        form.elements.title.value = draft.title;
        const category = form.elements.category_id;
        if (Array.from(category.options).some(option => Number(option.value) === draft.categoryId)) {
            category.value = String(draft.categoryId);
        } else {
            const choice = new Option(tr('ui.drafts.choose_category'), '', true, true);
            choice.disabled = true;
            category.prepend(choice);
            category.value = '';
        }
    }
    if (draftSnapshot(form)) showDraftStatus(form, 'restored');
}

function saveDraft(form, overwrite = false) {
    const entry = draftForms.get(form);
    if (!entry || (!overwrite && !pendingDraftForms.has(form))) return;
    clearTimeout(entry.timer);
    pendingDraftForms.delete(form);
    const snapshot = draftSnapshot(form);
    const result = WojtexDrafts.write(entry.key, snapshot, entry.raw, overwrite);
    if (result.status === 'saved') {
        entry.raw = result.raw;
        if (!snapshot) entry.baseline = entry.revision;
    }
    showDraftStatus(form, result.status === 'saved' && !snapshot ? '' : result.status);
}

function queueDraft(event) {
    if (!event.target.matches('textarea[name="body"], input[name="title"], select[name="category_id"]')) return;
    const form = event.target.form;
    const entry = draftForms.get(form);
    if (!entry) return;
    clearTimeout(entry.timer);
    pendingDraftForms.add(form);
    entry.timer = setTimeout(() => saveDraft(form), 200);
}

function flushDrafts() {
    pendingDraftForms.forEach(form => saveDraft(form));
}

function discardDraft(form) {
    const entry = draftForms.get(form);
    if (!entry) return;
    const confirmation = entry.published === undefined ? tr('ui.drafts.discard_confirm') : tr('ui.drafts.edit_discard_confirm');
    if (!window.confirm(confirmation)) return;
    clearTimeout(entry.timer);
    pendingDraftForms.delete(form);
    const result = WojtexDrafts.write(entry.key, null, entry.raw);
    if (result.status !== 'saved') {
        showDraftStatus(form, result.status);
        return;
    }
    entry.raw = null;
    setEditorPreview(form.elements.body.closest('.editor'), false);
    form.elements.body.value = entry.published ?? '';
    updateEditorCounter(form.elements.body);
    entry.baseline = entry.revision;
    if (form.elements.title) form.elements.title.value = '';
    if (form.elements.attachment) clearPostAttachments(form.elements.attachment);
    showDraftStatus(form, 'discarded');
    form.elements.body.focus();
}

function clearPublishedDraft(form, submitted) {
    saveDraft(form);
    const entry = draftForms.get(form);
    if (!entry || JSON.stringify(draftSnapshot(form)) !== JSON.stringify(submitted)) return;
    // Preserve an edit made during publishing or in another tab.
    WojtexDrafts.write(entry.key, null, entry.raw);
    draftForms.delete(form);
}

let quickSearchTimer;
let quickSearchRequest;
const quickSearchHistoryLimit = 5;

function quickSearchHistoryKey() {
    const user = state.user;
    const account = user ? `${user.id}.${encodeURIComponent(user.created_at || '')}` : 'guest';
    return 'wojtex.search.history.v1.' + account;
}

function readQuickSearchHistory() {
    try {
        const terms = JSON.parse(localStorage.getItem(quickSearchHistoryKey()));
        return Array.isArray(terms) ? terms.filter(term => typeof term === 'string' && term.trim() && term.length <= 150)
            .slice(0, quickSearchHistoryLimit) : [];
    } catch (_) {
        return null;
    }
}

function rememberQuickSearch(term) {
    if (term.length > 150) return;
    const previous = (readQuickSearchHistory() ?? []).filter(value => value.toLowerCase() !== term.toLowerCase());
    try {
        localStorage.setItem(quickSearchHistoryKey(), JSON.stringify([term, ...previous].slice(0, quickSearchHistoryLimit)));
    } catch (_) {
        // Full search also works when browser storage is unavailable.
    }
}

function renderQuickSearchHistory() {
    const section = $('[data-quick-history]', quickSearchDialog);
    const terms = $('#quick-search-input', quickSearchDialog).value.trim() ? [] : (readQuickSearchHistory() ?? []);
    section.hidden = !terms.length;
    const list = $('ul', section);
    list.innerHTML = terms.map(term =>
        quickSearchLink('#/search?' + new URLSearchParams({q: term}), term, 'clock')
    ).join('');
    terms.forEach((term, index) => {
        list.children[index].insertAdjacentHTML('beforeend',
            `<button type="button" class="icon-button wx-search-history-remove" data-quick-remove-history="${e(JSON.stringify(term))}"
                aria-label="${tx('ui.quick_search.remove_history_term', {term})}" title="${tx('ui.quick_search.remove_history_term', {term})}">${icon('close')}</button>`);
    });
}

function removeQuickSearchHistoryTerm(term) {
    const status = $('[data-quick-history-status]', quickSearchDialog);
    const history = readQuickSearchHistory();
    if (!history) {
        status.textContent = tr('ui.quick_search.history_remove_failed');
        return;
    }
    const index = history.indexOf(term);
    if (index >= 0) {
        const remaining = history.filter(value => value !== term);
        try {
            if (remaining.length) localStorage.setItem(quickSearchHistoryKey(), JSON.stringify(remaining));
            else localStorage.removeItem(quickSearchHistoryKey());
        } catch (_) {
            status.textContent = tr('ui.quick_search.history_remove_failed');
            return;
        }
    }
    renderQuickSearchHistory();
    const controls = $$('[data-quick-remove-history]', quickSearchDialog);
    const next = controls[Math.min(Math.max(0, index), controls.length - 1)];
    (next || $('#quick-search-input', quickSearchDialog)).focus();
    status.textContent = tr('ui.quick_search.history_term_removed');
}

function clearQuickSearchHistory() {
    const status = $('[data-quick-history-status]', quickSearchDialog);
    try {
        localStorage.removeItem(quickSearchHistoryKey());
    } catch (_) {
        status.textContent = tr('ui.quick_search.history_clear_failed');
        return;
    }
    $('#quick-search-input', quickSearchDialog).focus();
    renderQuickSearchHistory();
    status.textContent = tr('ui.quick_search.history_cleared');
}

function stopQuickSearch() {
    clearTimeout(quickSearchTimer);
    quickSearchRequest?.abort();
    quickSearchRequest = null;
}

function quickSearchLink(href, label, symbol, detail = '', term = '') {
    return `<li><a class="wx-search-result" href="${e(href)}" data-quick-link>
        ${icon(symbol)}<span><strong>${highlightSearchText(label, term)}</strong>${detail ? `<small>${e(detail)}</small>` : ''}</span>${icon('arrow-up-right')}
    </a></li>`;
}

function openQuickSearch() {
    if (quickSearchDialog.open || dialog.open) return;
    closeSidebar();
    stopQuickSearch();
    quickSearchDialog.innerHTML = `
        <header class="wx-search-heading"><h2 id="quick-search-title">${tx('ui.quick_search.title')}</h2>
            <button type="button" class="icon-button" data-quick-close aria-label="${tx('ui.common.close')}">${icon('close')}</button>
        </header>
        <form class="wx-search-form" role="search">
            <label class="sr-only" for="quick-search-input">${tx('ui.quick_search.input')}</label>
            <div class="wx-search-field">${icon('search')}
                <input type="search" id="quick-search-input" placeholder="${tx('ui.quick_search.placeholder')}" maxlength="150" autocomplete="off" autofocus>
            </div>
            <p class="wx-search-status" data-quick-history-status role="status"></p>
            <div class="wx-search-groups">
                <section data-quick-history aria-labelledby="quick-history-title" hidden>
                    <div class="wx-search-history-heading">
                        <h3 id="quick-history-title">${tx('ui.quick_search.history')}</h3>
                        <button type="button" class="button button-ghost button-small" data-quick-clear-history>${tx('ui.quick_search.clear_history')}</button>
                    </div>
                    <ul></ul>
                </section>
                <section data-quick-destinations aria-labelledby="quick-destinations-title">
                    <h3 id="quick-destinations-title">${tx('ui.quick_search.destinations')}</h3><ul></ul>
                </section>
                <section data-quick-categories aria-labelledby="quick-categories-title" hidden>
                    <h3 id="quick-categories-title">${tx('ui.directory.title')}</h3><ul></ul>
                </section>
                <section data-quick-topics aria-labelledby="quick-topics-title" hidden>
                    <h3 id="quick-topics-title">${tx('ui.quick_search.topics')}</h3>
                    <p class="wx-search-status" role="status"></p><ul></ul>
                </section>
            </div>
            <button type="submit" class="button button-primary wx-search-submit">${icon('search')}${tx('ui.quick_search.full_search')}${icon('arrow-right')}</button>
        </form>`;

    const destinations = [
        quickSearchLink('#/latest', tr('ui.nav.latest'), 'clock'),
        quickSearchLink('#/categories', tr('ui.directory.title'), 'layers'),
        ...(state.user ? [quickSearchLink('#/saved', tr('ui.nav.saved'), 'bookmark'),
            quickSearchLink('#/following', tr('ui.follow.title'), 'bell'),
            quickSearchLink('#/messages', tr('ui.messages.title'), 'message')] : [])
    ];
    $('[data-quick-destinations] ul', quickSearchDialog).innerHTML = destinations.join('');
    const input = $('#quick-search-input', quickSearchDialog);
    input.value = state.route?.name === 'search' ? state.route.query.get('q') || '' : '';
    quickSearchDialog.showModal();
    input.focus();
    input.select();
    updateQuickSearch();
}

function updateQuickSearch() {
    stopQuickSearch();
    $('[data-quick-history-status]', quickSearchDialog).textContent = '';
    renderQuickSearchHistory();
    const term = $('#quick-search-input', quickSearchDialog).value.trim();
    const matching = term.toLocaleLowerCase(activeLocale());
    const categories = state.bootstrap?.categories || [];
    const groups = {
        destinations: $('[data-quick-destinations]', quickSearchDialog),
        categories: $('[data-quick-categories]', quickSearchDialog),
        topics: $('[data-quick-topics]', quickSearchDialog)
    };
    const matchingCategories = categories.filter(category => term
        ? category.name.toLocaleLowerCase(activeLocale()).includes(matching)
        : !category.parent_id).slice(0, 4);
    groups.destinations.hidden = Boolean(term);
    groups.categories.hidden = !matchingCategories.length;
    $('ul', groups.categories).innerHTML = matchingCategories.map(category => {
        const parent = categories.find(item => item.id === category.parent_id);
        return quickSearchLink(`#/category/${Number(category.id)}`, category.name, category.is_private ? 'lock' : 'layers', parent?.name, term);
    }).join('');
    $('.wx-search-submit', quickSearchDialog).disabled = !term;

    const resultList = $('ul', groups.topics);
    const status = $('.wx-search-status', groups.topics);
    resultList.replaceChildren();
    status.textContent = '';
    groups.topics.hidden = Array.from(term).length < 2;
    if (groups.topics.hidden) return;

    status.textContent = tr('ui.quick_search.loading');
    const controller = new AbortController();
    quickSearchRequest = controller;
    quickSearchTimer = setTimeout(async () => {
        try {
            const results = await request('/api/threads/quick-search?' + new URLSearchParams({q: term}), {signal: controller.signal});
            if (controller.signal.aborted || !quickSearchDialog.open) return;
            resultList.innerHTML = results.data.map(topic => {
                const category = categories.find(item => item.id === Number(topic.category_id));
                return quickSearchLink(`#/thread/${Number(topic.id)}`, topic.title, 'message', category?.name, term);
            }).join('');
            status.textContent = results.data.length
                ? counted(results.data.length, 'topics')
                : tr('ui.quick_search.no_titles');
        } catch (_) {
            if (!controller.signal.aborted && quickSearchDialog.open) status.textContent = tr('ui.quick_search.failed');
        }
    }, 300);
}

quickSearchDialog.addEventListener('input', event => {
    if (event.target.id === 'quick-search-input' && !event.isComposing) updateQuickSearch();
});
quickSearchDialog.addEventListener('compositionend', updateQuickSearch);
quickSearchDialog.addEventListener('submit', event => {
    event.preventDefault();
    const term = $('#quick-search-input', quickSearchDialog).value.trim();
    if (!term) return;
    rememberQuickSearch(term);
    quickSearchDialog.close();
    location.hash = '/search?' + new URLSearchParams({q: term});
    $('#main-content').focus();
});
quickSearchDialog.addEventListener('close', () => {
    if (!quickSearchDialog.open) stopQuickSearch();
});
quickSearchDialog.addEventListener('click', event => {
    if (event.target.closest('[data-quick-close]')) quickSearchDialog.close();
    if (event.target.closest('[data-quick-clear-history]')) clearQuickSearchHistory();
    const remove = event.target.closest('[data-quick-remove-history]');
    if (remove) removeQuickSearchHistoryTerm(JSON.parse(remove.dataset.quickRemoveHistory));
    const link = event.target.closest('[data-quick-link]');
    if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
        if (link.closest('[data-quick-history]')) rememberQuickSearch($('strong', link).textContent);
        quickSearchDialog.close();
        $('#main-content').focus();
    }
    if (event.target === quickSearchDialog) {
        const {left, right, top, bottom} = quickSearchDialog.getBoundingClientRect();
        if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) quickSearchDialog.close();
    }
});
quickSearchDialog.addEventListener('keydown', event => {
    if (!['ArrowDown', 'ArrowUp'].includes(event.key) || event.isComposing) return;
    const options = $$('#quick-search-input, section:not([hidden]) [data-quick-link], .wx-search-submit:not(:disabled)', quickSearchDialog);
    const current = options.indexOf(event.target);
    if (current < 0) return;
    const next = current + (event.key === 'ArrowDown' ? 1 : -1);
    if (!options[next]) return;
    event.preventDefault();
    options[next].focus();
});

function modal(title,subtitle,content,wide=false,ico=null){flushDrafts();dialog.classList.toggle('wide',wide);dialog.classList.toggle('wx-composer',/data-form="(?:new-topic|edit-post)"/.test(content));$('#dialog-content').innerHTML=`<div class="dialog-header"><div>${ico?`<div class="dialog-icon">${icon(ico)}</div>`:''}<h2 id="dialog-title">${e(title)}</h2>${subtitle?`<p>${e(subtitle)}</p>`:''}</div><button class="icon-button dialog-close" data-action="close-dialog" aria-label="${tx('ui.common.close')}">${icon('close')}</button></div><div class="dialog-content">${content}</div>`;if(!dialog.open)dialog.showModal();setTimeout(()=>{const focus=$('input:not([type=hidden]),textarea,select',dialog);if(focus)focus.focus();},50);}
function closeDialog(){if(dialog.open)dialog.close();}

let threadPostSearchRequest;
let threadPostSearchFilters = null;

function openPostJump() {
    const discussion = state.thread;
    if (dialog.open || !discussion || discussion.total_posts < 2) return;
    modal(tr('ui.topic.jump_to_post'), tr('ui.topic.jump_post_range', {last: count(discussion.total_posts)}),
        `<form data-form="post-jump">
            <label class="field"><span>${tx('ui.topic.post_number')}</span>
                <input type="number" name="number" min="1" max="${Number(discussion.total_posts)}" step="1" inputmode="numeric" required>
            </label>
            <div class="form-footer"><button type="submit" class="button button-primary">${tx('ui.pagination.jump')}${icon('arrow-right')}</button></div>
        </form>`, false, 'list');
}

function openThreadPostSearch() {
    const thread = state.thread?.thread;
    if (!thread || dialog.open) return;
    const remembered = threadPostSearchFilters?.thread === Number(thread.id) && threadPostSearchFilters.account === state.user?.id
        ? threadPostSearchFilters : null;
    modal(tr('ui.thread_search.open'), thread.title, `<form data-form="thread-post-search" data-thread="${Number(thread.id)}">
        <div class="form-error" role="alert"></div>
        <div class="wx-thread-search-controls">
            <label class="field"><span>${tx('ui.thread_search.query')}</span><input type="search" name="q" minlength="2" maxlength="150" autocomplete="off"></label>
            <label class="field"><span>${tx('ui.thread_search.author')}</span><input type="search" name="author" minlength="2" maxlength="50" autocomplete="off"></label>
            <label class="field"><span>${tx('ui.thread_search.sort')}</span>
                <select name="sort">
                    <option value="oldest">${tx('ui.thread_search.oldest')}</option>
                    <option value="newest">${tx('ui.thread_search.newest')}</option>
                </select>
            </label>
            <div class="wx-feed-filter-actions">
                <button type="submit" class="button button-primary">${icon('search')}${tx('ui.thread_search.submit')}</button>
                <button type="button" class="button button-ghost" data-action="thread-post-search-clear" hidden>${tx('ui.feed.saved_filter_clear')}</button>
            </div>
        </div>
        <p class="wx-search-status" data-thread-search-status role="status"></p>
        <ul class="wx-thread-search-results" data-thread-search-results></ul>
        <button type="button" class="button button-secondary wx-thread-search-more" data-action="thread-post-search-more" hidden>${tx('ui.thread_search.more')}</button>
    </form>`, true, 'search');
    if (remembered) {
        const form = $('[data-form="thread-post-search"]', dialog);
        form.elements.q.value = remembered.term;
        form.elements.author.value = remembered.author;
        form.elements.sort.value = remembered.sort;
        form.requestSubmit();
    }
}

function clearThreadPostSearch(form) {
    threadPostSearchRequest?.abort();
    threadPostSearchFilters = null;
    form.reset();
    $('.form-error', form).textContent = '';
    $('[data-thread-search-status]', form).textContent = '';
    $('[data-thread-search-results]', form).replaceChildren();
    $('[data-action="thread-post-search-more"]', form).hidden = true;
    $('[data-action="thread-post-search-clear"]', form).hidden = true;
    form.elements.q.focus({preventScroll: true});
}

function highlightSearchText(text, term) {
    const value = String(text ?? '');
    if (!term) return e(value);
    const literal = term.replace(/[.*+?^$(){}|[\]\\]/g, '\\$&');
    return value.split(new RegExp('(' + literal + ')', 'iu'))
        .map((part, index) => index % 2 ? '<mark>' + e(part) + '</mark>' : e(part)).join('');
}

async function loadThreadPostSearch(form, {term, author, sort}, cursor = null) {
    const requestId = new AbortController();
    threadPostSearchRequest?.abort();
    threadPostSearchRequest = requestId;
    const id = Number(form.dataset.thread);
    const list = $('[data-thread-search-results]', form);
    const status = $('[data-thread-search-status]', form);
    const more = $('[data-action="thread-post-search-more"]', form);
    if (cursor === null) {
        threadPostSearchFilters = {thread: id, account: state.user?.id, term, author, sort};
        $('[data-action="thread-post-search-clear"]', form).hidden = false;
        list.replaceChildren();
        more.hidden = true;
        more.dataset.cursor = '';
    }
    status.textContent = tr('ui.thread_search.loading');

    try {
        const query = new URLSearchParams();
        if (term) query.set('q', term);
        if (author) query.set('author', author);
        if (sort === 'newest') query.set('sort', sort);
        if (cursor !== null) query.set('cursor', String(cursor));
        const result = await request(`/api/threads/${id}/posts/search?${query}`, {signal: requestId.signal});
        if (requestId.signal.aborted || !form.isConnected || !dialog.open) return;
        const previous = list.children.length;
        const excerptTerm = term.replace(/\s+/gu, ' ');
        list.insertAdjacentHTML('beforeend', result.data.map(post => {
            const name = post.author?.trim() || '';
            const date = dateTitle(post.created_at);
            const authorLabel = name ? highlightSearchText(name, author) : tx('ui.user.fallback');
            const nameLength = Array.from(name).length;
            const canFilterAuthor = nameLength >= 2 && nameLength <= 50 && name !== author;
            const authorControl = canFilterAuthor
                ? `<button type="button" class="text-button wx-thread-search-author" data-action="thread-post-search-author" data-author="${e(name)}" aria-label="${tx('ui.thread_search.filter_author', {name})}">${authorLabel}</button>`
                : `<span>${authorLabel}</span>`;
            return `<li>
                <a class="wx-search-result" href="#/thread/${id}?post=${Number(post.id)}" data-action="thread-post-search-result" data-id="${Number(post.id)}">
                    ${icon('message')}<strong>${highlightSearchText(post.excerpt, excerptTerm)}</strong>${icon('arrow-up-right')}
                </a>
                <p class="wx-thread-search-meta">${authorControl}${date ? `<span>${e(date)}</span>` : ''}</p>
            </li>`;
        }).join(''));
        const shown = list.children.length;
        const description = term && author ? tr('ui.thread_search.filters', {query: term, author}) : term || author;
        status.textContent = shown ? tr('ui.thread_search.results', {query: description, count: counted(shown, 'posts')})
            : tr('ui.thread_search.empty', {query: description});
        more.hidden = !result.next_cursor;
        more.textContent = tr('ui.thread_search.more');
        more.dataset.cursor = result.next_cursor || '';
        if (cursor !== null) $('a', list.children[previous] || list)?.focus();
    } catch (err) {
        if (requestId.signal.aborted || !form.isConnected || !dialog.open) return;
        const retryable = !err.status || err.status === 408 || err.status === 429 || err.status >= 500;
        if ([401, 403, 404].includes(err.status)) list.replaceChildren();
        status.textContent = retryable ? tr('ui.thread_search.failed') : err.message;
        more.textContent = tr('ui.common.retry');
        more.hidden = !retryable;
    } finally {
        if (threadPostSearchRequest === requestId) threadPostSearchRequest = null;
    }
}

let threadAttachmentRequest;
let threadAttachmentFilters = null;

async function openThreadAttachments() {
    const thread = state.thread?.thread;
    if (!thread || dialog.open) return;
    const filters = threadAttachmentFilters?.thread === Number(thread.id)
        ? threadAttachmentFilters : {term: '', author: '', kind: '', sort: 'recent'};
    modal(tr('ui.attachment.thread_title'), thread.title, `<form data-form="thread-attachments" data-thread="${Number(thread.id)}">
        <div class="wx-thread-search-controls">
            <label class="field"><span>${tx('ui.attachment.thread_query')}</span><input type="search" name="q" maxlength="150" autocomplete="off"></label>
            <label class="field"><span>${tx('ui.attachment.thread_author')}</span><input type="search" name="author" minlength="2" maxlength="50" autocomplete="off"></label>
            <label class="field"><span>${tx('ui.attachment.thread_kind')}</span>
                <select name="kind">
                    <option value="">${tx('ui.attachment.thread_all_files')}</option>
                    <option value="images">${tx('ui.attachment.thread_images')}</option>
                    <option value="pdf">${tx('ui.attachment.thread_pdf')}</option>
                    <option value="text">${tx('ui.attachment.thread_text')}</option>
                    <option value="zip">${tx('ui.attachment.thread_zip')}</option>
                    <option value="other">${tx('ui.attachment.thread_other_files')}</option>
                </select>
            </label>
            <label class="field"><span>${tx('ui.attachment.thread_sort')}</span>
                <select name="sort">
                    <option value="recent">${tx('ui.attachment.thread_sort_recent')}</option>
                    <option value="oldest">${tx('ui.attachment.thread_sort_oldest')}</option>
                    <option value="largest">${tx('ui.attachment.thread_sort_largest')}</option>
                    <option value="smallest">${tx('ui.attachment.thread_sort_smallest')}</option>
                </select>
            </label>
            <div class="wx-feed-filter-actions">
                <button type="submit" class="button button-primary">${icon('search')}${tx('ui.thread_search.submit')}</button>
                <button type="button" class="button button-ghost" data-action="thread-attachments-clear" hidden>${tx('ui.attachment.thread_clear')}</button>
            </div>
        </div>
        <p class="wx-search-status" data-thread-attachment-status role="status"></p>
        <div class="wx-attachment-actions">
            <button type="button" class="button button-ghost" data-action="copy-attachment-list" hidden>${icon('link')}${tx('ui.attachment.thread_copy_links')}</button>
            <button type="button" class="button button-ghost" data-action="copy-attachment-list" data-copy-format="markdown" hidden>${tx('ui.attachment.thread_copy_markdown')}</button>
        </div>
        <div data-thread-attachment-copy-field hidden>
            <label class="field wx-attachment-copy-field"><span>${tx('ui.attachment.thread_link_addresses')}</span><textarea readonly rows="4"></textarea></label>
        </div>
        <p class="wx-attachment-copy-status" data-thread-attachment-copy-status role="status"></p>
        <ul class="wx-thread-attachments" data-thread-attachment-list></ul>
        <button type="button" class="button button-secondary wx-thread-search-more" data-action="thread-attachments-more" hidden>${tx('ui.thread_search.more')}</button>
    </form>`, true, 'paperclip');
    const form = $('[data-form="thread-attachments"]', dialog);
    form.elements.q.value = filters.term;
    form.elements.author.value = filters.author;
    form.elements.kind.value = filters.kind;
    form.elements.sort.value = filters.sort;
    await loadThreadAttachments(form, filters);
}

function refreshThreadAttachmentCopy(form, hasFiles) {
    for (const button of $$('[data-action="copy-attachment-list"]', form)) button.hidden = !hasFiles;
    $('[data-thread-attachment-copy-field]', form).hidden = true;
    $('[data-thread-attachment-copy-status]', form).textContent = '';
}

async function copyThreadAttachmentLinks(button) {
    const form = button.form;
    const list = $('[data-thread-attachment-list]', form);
    const first = list.firstElementChild;
    const total = list.children.length;
    if (!total) return;
    const markdown = button.dataset.copyFormat === 'markdown';
    const value = $$('a.attachment', list).map(link => {
        if (!markdown) return link.href;
        const name = escapeMarkdownText(link.dataset.attachmentName.replace(/[\r\n]+/g, ' ')).replaceAll('&', '\\&');
        return `- [${name}](<${link.href}>)`;
    }).join('\n');
    const otherButtons = $$('[data-action="copy-attachment-list"]', form).filter(control => control !== button);
    otherButtons.forEach(control => { control.disabled = true; });
    let copied;
    try {
        copied = await writeClipboardText(value);
    } finally {
        otherButtons.forEach(control => { control.disabled = false; });
    }
    if (!form.isConnected || !dialog.open || list.firstElementChild !== first || list.children.length !== total) return;
    const fallback = $('[data-thread-attachment-copy-field]', form);
    if (copied && fallback.contains(document.activeElement)) button.focus();
    fallback.hidden = copied;
    $('[data-thread-attachment-copy-status]', form).textContent = tr(copied
        ? 'ui.attachment.thread_links_copied' : 'ui.attachment.thread_links_selected');
    if (!copied) {
        $('label > span', fallback).textContent = tr(markdown
            ? 'ui.attachment.thread_markdown_addresses' : 'ui.attachment.thread_link_addresses');
        const field = $('textarea', fallback);
        field.value = value;
        field.focus();
        field.select();
    }
}

async function loadThreadAttachments(form, {term, author, kind, sort}, cursor = null) {
    threadAttachmentRequest?.abort();
    const controller = new AbortController();
    threadAttachmentRequest = controller;
    const thread = Number(form.dataset.thread);
    const list = $('[data-thread-attachment-list]', form);
    const status = $('[data-thread-attachment-status]', form);
    const more = $('[data-action="thread-attachments-more"]', form);
    if (cursor === null) {
        threadAttachmentFilters = {thread, term, author, kind, sort};
        form.dataset.query = term;
        form.dataset.author = author;
        form.dataset.kind = kind;
        form.dataset.sort = sort;
        $('[data-action="thread-attachments-clear"]', form).hidden = !term && !author && !kind;
        list.replaceChildren();
        list.dataset.totalBytes = '0';
        refreshThreadAttachmentCopy(form, false);
        more.hidden = true;
        more.dataset.before = '';
        more.dataset.beforeSize = '';
    }
    status.textContent = tr('ui.attachment.thread_loading');
    const active = () => !controller.signal.aborted && form.isConnected && dialog.open;
    try {
        const query = new URLSearchParams();
        if (term) query.set('q', term);
        if (author) query.set('author', author);
        if (kind) query.set('kind', kind);
        if (sort !== 'recent') query.set('sort', sort);
        if (cursor !== null) {
            query.set('before', String(cursor.id));
            if (['largest', 'smallest'].includes(sort)) query.set('before_size', String(cursor.size));
        }
        const result = await request(`/api/threads/${thread}/attachments?${query}`, {signal: controller.signal});
        if (!active()) return;
        const previous = list.children.length;
        list.insertAdjacentHTML('beforeend', result.data.map(file => {
            const uploaded = parseDate(file.uploaded_at);
            const name = file.author?.trim() || '';
            const authorLabel = name ? highlightSearchText(name, author) : tx('ui.user.fallback');
            const nameLength = [...name].length;
            const authorControl = nameLength >= 2 && nameLength <= 50 && name !== author
                ? `<button type="button" class="text-button wx-thread-attachment-author" data-action="thread-attachments-author" data-author="${e(name)}" aria-label="${tx('ui.attachment.thread_filter_author', {name})}">${authorLabel}</button>`
                : authorLabel;
            return `<li data-attachment-link-row>
                <div class="wx-thread-attachment-links">
                    <a class="attachment" href="/attachments/${Number(file.id)}" data-attachment-name="${e(file.name)}" target="_blank" rel="noopener noreferrer">${icon('download')}${e(file.name)} <span class="muted">(${e(formatAttachmentSize(file.size))})</span></a>
                    <a class="button button-small button-ghost" href="#/thread/${thread}?post=${Number(file.post_id)}" aria-label="${tx('ui.attachment.thread_source_label', {name: file.name})}" data-action="thread-attachment-post" data-id="${Number(file.post_id)}">${tx('ui.attachment.thread_source')}${icon('arrow-up-right')}</a>
                    ${attachmentCopyButton(file.name)}
                </div>
                <p class="wx-thread-attachment-meta">
                    ${authorControl}
                    ${uploaded ? ` · <time datetime="${uploaded.toISOString()}" title="${tx('ui.attachment.thread_uploaded_at')}">${e(dateTitle(file.uploaded_at))}</time>` : ''}
                </p>
                <p class="wx-attachment-copy-status" data-attachment-copy-status role="status"></p>
                ${file.previewable ? `<details data-thread-attachment-preview="${Number(file.id)}">
                    <summary>${tx('ui.attachment.preview')}</summary>
                    <div class="wx-attachment-preview">
                        ${attachmentPreviewImage(file.name, true)}
                    </div>
                </details>` : ''}
            </li>`;
        }).join(''));
        const shown = list.children.length;
        if (shown !== previous) refreshThreadAttachmentCopy(form, shown > 0);
        const totalBytes = result.data.reduce((total, file) => total + file.size, Number(list.dataset.totalBytes));
        list.dataset.totalBytes = String(totalBytes);
        status.textContent = shown ? tr('ui.attachment.thread_shown', {count: count(shown)}) + ' · '
            + tr('ui.attachment.thread_shown_size', {size: formatAttachmentSize(totalBytes)})
            : tr(kind || author ? 'ui.attachment.thread_no_filter_match' : term ? 'ui.attachment.thread_no_match' : 'ui.attachment.thread_empty');
        more.hidden = !result.next_before;
        more.textContent = tr('ui.thread_search.more');
        more.dataset.before = result.next_before || '';
        more.dataset.beforeSize = result.next_before_size ?? '';
        if (cursor !== null) ($('a', list.children[previous] || list) || form.elements.q).focus();
    } catch (err) {
        if (active()) {
            status.textContent = err.message;
            more.textContent = tr('ui.common.retry');
            more.hidden = false;
        }
    } finally {
        if (threadAttachmentRequest === controller) threadAttachmentRequest = null;
    }
}

async function writeClipboardText(value) {
    try {
        if (window.isSecureContext && navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(value);
            return true;
        }
    } catch (_) {
        // A browser can expose the clipboard API while denying access to it.
    }
    return false;
}

function collapseLongQuotes(root) {
    for (const quote of $$('.post-body blockquote', root)) {
        if (quote.parentElement.closest('blockquote, .wx-long-quote')) continue;
        if (quote.textContent.trim().length <= 600 && $$('p, li, pre, br', quote).length <= 8) continue;

        const disclosure = document.createElement('details');
        disclosure.className = 'wx-long-quote';
        const summary = document.createElement('summary');
        summary.innerHTML = `<span class="wx-long-quote-expand">${tx('ui.post.expand_quote')}</span><span class="wx-long-quote-collapse">${tx('ui.post.collapse_quote')}</span>`;
        quote.before(disclosure);
        disclosure.append(summary, quote);
    }
}

const postContentsMinHeadings = 3;

function postSectionHeadings(body) {
    return $$(':scope > :is(h1, h2, h3, h4, h5, h6)', body)
        .filter(heading => heading.textContent.trim());
}

function postContents(items) {
    const contents = document.createElement('details');
    contents.className = 'wx-post-contents';
    contents.innerHTML = `<summary>${tx('ui.post.contents')}</summary><ul>${items.join('')}</ul>`;
    return contents;
}

function addPostContents(root, threadId) {
    for (const body of $$('.post-card > .post-body', root)) {
        const headings = postSectionHeadings(body);
        const occurrences = new Map();
        const post = body.closest('.post-card').id.slice(5);
        const links = headings.map(heading => {
            const title = heading.textContent.trim();
            const normalized = title.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu, '-').replace(/^-|-$/g, '');
            const slug = Array.from(normalized).slice(0, 80).join('') || 'section';
            const occurrence = (occurrences.get(slug) || 0) + 1;
            occurrences.set(slug, occurrence);
            const section = occurrence === 1 ? slug : slug + '.' + occurrence;
            heading.dataset.postSection = section;
            const address = '#/thread/' + threadId + '?' + new URLSearchParams({post, section});
            return `<li><a class="text-button" href="${e(address)}" data-action="post-permalink">${e(title)}</a></li>`;
        });
        if (headings.length >= postContentsMinHeadings) body.before(postContents(links));
    }
}

let nextCodeBlockId = 0;
function addCodeControls(root) {
    for (const pre of $$('.post-body pre', root)) {
        if (!pre.textContent || pre.parentElement.classList.contains('wx-code-block')) continue;
        if (!pre.id) pre.id = `wx-code-${++nextCodeBlockId}`;
        const wrapper = document.createElement('div');
        wrapper.className = 'wx-code-block';
        const toolbar = document.createElement('div');
        toolbar.className = 'wx-code-toolbar';
        toolbar.innerHTML = `<span class="wx-code-copy-status" role="status"></span>
            <button type="button" class="button button-ghost" data-action="wrap-code" aria-controls="${e(pre.id)}" aria-pressed="false">${tx('ui.post.wrap_code')}</button>
            <button type="button" class="button button-ghost wx-copy-code" data-action="copy-code">${tx('ui.post.copy_code')}</button>`;
        pre.before(wrapper);
        wrapper.append(toolbar, pre);
    }
}

async function copyCodeBlock(button) {
    const pre = $('pre', button.closest('.wx-code-block'));
    const code = $('code', pre) || pre;
    const status = $('.wx-code-copy-status', button.parentElement);
    status.textContent = '';
    if (await writeClipboardText(code.textContent)) {
        status.textContent = tr('ui.post.code_copied');
        return;
    }
    if (!code.isConnected || !code.getClientRects().length) return;
    const selection = window.getSelection();
    if (!selection) return;
    const range = document.createRange();
    range.selectNodeContents(code);
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = tr('ui.post.code_selected');
}

async function copyForumLink(path, title, addressLabel, copiedMessage) {
    const page = location.href;
    const url = location.origin + location.pathname + path;
    const copied = await writeClipboardText(url);
    if (location.href !== page) return;
    if (copied) {
        toast(copiedMessage);
        return;
    }
    if (dialog.open || quickSearchDialog.open) return;
    modal(title, tr('ui.topic.link_subtitle'), `<label class="field"><span>${e(addressLabel)}</span><input readonly value="${e(url)}"></label>`);
    $('input', dialog).select();
}
function ensureAuth(){if(state.user)return true;authModal('login');return false;}
function authModal(kind='login'){const register=kind==='register';if(register&&state.bootstrap?.settings?.registration_open===false){modal(tr('ui.auth.registration_closed'),tr('ui.auth.registration_closed_help'),`<button class="button button-primary button-wide" data-action="login">${tx('ui.auth.has_account_button')}</button>`,false,'lock');return;}modal(register?tr('ui.auth.register_title'):tr('ui.auth.login_title'),register?tr('ui.auth.register_subtitle'):tr('ui.auth.login_subtitle'),`<form data-form="${register?'register':'login'}"><div class="form-error" role="alert"></div>${register?`<label class="field"><span>${tx('ui.auth.display_name')}</span><input name="name" type="text" minlength="2" maxlength="50" required autocomplete="nickname" placeholder="${tx('ui.auth.name_placeholder')}"></label>`:''}<label class="field"><span>${tx('ui.auth.email')}</span><input type="email" name="email" required autocomplete="email" placeholder="${tx('ui.auth.email_placeholder')}" maxlength="254"></label><label class="field"><span>${tx('ui.auth.password')}</span><input type="password" name="password" required ${register?'minlength="12"':''} maxlength="128" autocomplete="${register?'new-password':'current-password'}" placeholder="${e(register?tr('ui.auth.password_min'):tr('ui.auth.your_password'))}"></label>${register?`<label class="field"><span>${tx('ui.auth.repeat_password')}</span><input type="password" name="password_confirmation" required minlength="12" maxlength="128" autocomplete="new-password" placeholder="${tx('ui.auth.repeat_placeholder')}"></label>`:''}<button class="button button-primary button-wide" type="submit">${e(register?tr('ui.auth.create_account'):tr('ui.auth.sign_in'))}${icon('arrow-right')}</button><p class="form-note" style="margin-top:13px">${register?tx('ui.auth.separate_password'):`<button type="button" class="text-button" data-action="forgot-password">${tx('ui.auth.forgot_link')}</button>`}</p></form><div class="auth-switch">${e(register?tr('ui.auth.has_account'):tr('ui.auth.first_time'))}<button data-action="${register?'login':'register'}">${e(register?tr('ui.auth.sign_in'):tr('ui.auth.join'))}</button></div>`,false,register?'users':'spark');}
function forgotPasswordModal(){
    const priorEmail=$('[data-form="login"] input[name="email"]')?.value||'';
    modal(tr('ui.auth.forgot_title'),tr('ui.auth.forgot_subtitle'),`<form data-form="forgot-password"><div class="form-error" role="alert"></div><label class="field"><span>${tx('ui.auth.email')}</span><input type="email" name="email" required autocomplete="email" maxlength="254" value="${e(priorEmail)}" placeholder="${tx('ui.auth.email_placeholder')}"></label><button type="submit" class="button button-primary button-wide">${tx('ui.auth.forgot_submit')}${icon('arrow-right')}</button></form><div class="auth-switch"><button data-action="login">${tx('ui.auth.back_to_login')}</button></div>`,false,'lock');
}
function resetPasswordModal(route){
    const token=route.query.get('token')||'';
    const email=route.query.get('email')||'';
    if(!/^[A-Za-z0-9]{64}$/.test(token)||!email.includes('@')){
        modal(tr('ui.auth.reset_title'),tr('ui.auth.reset_bad_link'),`<button class="button button-primary button-wide" data-action="forgot-password">${tx('ui.auth.forgot_submit')}</button>`,false,'alert');
        return;
    }
    modal(tr('ui.auth.reset_title'),tr('ui.auth.reset_subtitle'),`<form data-form="reset-password"><div class="form-error" role="alert"></div><input type="hidden" name="token" value="${e(token)}"><label class="field"><span>${tx('ui.auth.email')}</span><input type="email" name="email" required autocomplete="email" maxlength="254" value="${e(email)}"></label><label class="field"><span>${tx('ui.auth.password')}</span><input type="password" name="password" required minlength="12" maxlength="128" autocomplete="new-password" placeholder="${tx('ui.auth.password_min')}"></label><label class="field"><span>${tx('ui.auth.repeat_password')}</span><input type="password" name="password_confirmation" required minlength="12" maxlength="128" autocomplete="new-password"></label><button type="submit" class="button button-primary button-wide">${tx('ui.auth.reset_submit')}${icon('arrow-right')}</button></form><div class="auth-switch"><button data-action="login">${tx('ui.auth.back_to_login')}</button></div>`,false,'lock');
}
function accountModal(){if(!state.user)return authModal();modal(state.user.name,tr('ui.auth.account_subtitle'),`<a class="button button-secondary button-wide" data-action="close-on-nav" href="#/profile">${icon('user')}${tx('ui.profile.edit')}</a>${state.user.role==='admin'?`<a class="button button-secondary button-wide" data-action="close-on-nav" href="#/admin" style="margin-top:10px">${icon('settings')}${tx('ui.nav.admin')}</a>`:''}<button type="button" class="button button-secondary button-wide" data-action="change-password" style="margin-top:10px">${icon('lock')}${tx('ui.auth.change_password')}</button><button class="button button-ghost button-wide" data-action="logout" style="margin-top:10px">${icon('logout')}${tx('ui.auth.sign_out')}</button>`,false,'user');}

function changePasswordModal() {
    if (!ensureAuth()) return;
    modal(tr('ui.auth.change_password'), tr('ui.auth.change_password_help'), `<form data-form="change-password">
        <div class="form-error" role="alert"></div>
        <label class="field"><span>${tx('ui.auth.current_password')}</span><input type="password" name="current_password" required maxlength="128" autocomplete="current-password"></label>
        <label class="field"><span>${tx('ui.auth.new_password')}</span><input type="password" name="password" required minlength="12" maxlength="128" autocomplete="new-password" placeholder="${tx('ui.auth.password_min')}"></label>
        <label class="field"><span>${tx('ui.auth.repeat_password')}</span><input type="password" name="password_confirmation" required minlength="12" maxlength="128" autocomplete="new-password"></label>
        <div class="form-footer">
            <button type="button" class="button button-ghost" data-action="close-dialog">${tx('ui.common.cancel')}</button>
            <button type="submit" class="button button-primary">${icon('check')}${tx('ui.auth.reset_submit')}</button>
        </div>
    </form>`, false, 'lock');
}

const postAttachmentExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.pdf', '.txt', '.zip'];
const clipboardImageExtensions = new Map([
    ['image/png', '.png'], ['image/jpeg', '.jpg'], ['image/gif', '.gif'], ['image/webp', '.webp'],
]);
const maxPostAttachmentSize = 5 * 1024 * 1024;
const maxPostAttachments = 5;
const postAttachmentQueues = new WeakMap();
const clearedAttachmentQueues = new WeakMap();

function postAttachmentPicker(name, required = false, slots = maxPostAttachments) {
    const hintId = `attachment-${name}-hint`;
    const errorId = `attachment-${name}-error`;
    return `<div class="wx-attachment-picker" data-slots="${slots}"${required ? ' data-required' : ''}>
        <label class="field wx-attachment-drop" data-attachment-drop>
            <span>${tx('ui.attachment.choose_files')}</span>
            <input type="file" name="${name}" accept="${postAttachmentExtensions.join(',')}" multiple data-post-attachment aria-describedby="${hintId} ${errorId}">
            <small class="wx-attachment-drop-hint" aria-hidden="true">${tx('ui.attachment.drop_hint')}</small>
            <small id="${hintId}">${tx('ui.attachment.limits')}</small>
            ${required ? '' : `<small>${tx('ui.drafts.file_help')}</small>`}
        </label>
        <p class="wx-attachment-status" data-attachment-status role="status">${tx('ui.attachment.slots', {count: slots})}</p>
        ${required ? '<p class="wx-attachment-status" data-upload-queue-summary hidden></p>' : ''}
        <div class="wx-attachment-actions">
            <button type="button" class="button button-small button-secondary" data-action="remove-invalid-attachments" hidden>${tx('ui.attachment.remove_invalid_files')}</button>
            <button type="button" class="button button-small button-ghost" data-action="clear-attachment-queue" hidden>${tx('ui.attachment.clear_queue')}</button>
            <button type="button" class="button button-small button-secondary" data-action="undo-clear-attachment-queue" hidden>${tx('ui.attachment.undo_clear_queue')}</button>
        </div>
        <ol class="wx-attachment-selection" data-attachment-queue role="list" hidden></ol>
        <p class="sr-only" data-attachment-queue-feedback role="status"></p>
        <p id="${errorId}" data-attachment-error role="alert"></p>
    </div>`;
}

function postAttachmentQueue(picker) {
    if (!postAttachmentQueues.has(picker)) postAttachmentQueues.set(picker, []);
    return postAttachmentQueues.get(picker);
}

function renderPostAttachmentQueue(picker, statusMessage = '') {
    const queue = postAttachmentQueue(picker);
    const list = $('[data-attachment-queue]', picker);
    const uploading = picker.dataset.uploading === '1';
    const input = $('[data-post-attachment]', picker);
    const slots = Number(picker.dataset.slots);
    const queueSummary = queue.length ? tr('ui.attachment.queue_summary', {
        files: counted(queue.length, 'files'),
        size: formatAttachmentSize(queue.reduce((total, entry) => total + entry.file.size, 0)),
    }) : '';
    const composer = picker.closest('.composer-attachment');
    if (composer) {
        $('[data-composer-attachment-summary]', composer).textContent = queueSummary || tr('ui.common.optional');
    } else {
        const summary = $('[data-upload-queue-summary]', picker);
        summary.textContent = queueSummary;
        summary.hidden = !queue.length;
    }
    list.hidden = !queue.length;
    $('[data-attachment-queue-feedback]', picker).textContent = '';
    list.innerHTML = queue.map(({file, key, invalid, error, imageMime}, index) => `<li tabindex="-1">
        <div><span>${tx('ui.attachment.selection', {name: file.name, size: formatAttachmentSize(file.size)})}</span>
        ${invalid || error ? `<small class="wx-attachment-file-error">${e(invalid || error)}</small>` : ''}</div>
        ${queue.length > 1 ? `<button type="button" class="button button-small button-ghost" data-action="prioritize-post-attachment" data-key="${key}" aria-label="${tx('ui.attachment.prioritize_file', {name: file.name})}" ${uploading || index === 0 ? 'disabled' : ''}>${tx('ui.attachment.send_first')}</button>` : ''}
        <button type="button" class="button button-small button-ghost" data-action="remove-post-attachment" data-key="${key}" aria-label="${tx('ui.attachment.remove_file', {name: file.name})}" ${uploading ? 'disabled' : ''}>${tx('ui.common.delete')}</button>
        ${!uploading && !invalid && imageMime ? `<details class="wx-queued-image" data-queued-image="${key}">
            <summary aria-label="${tx('ui.attachment.preview_label', {name: file.name})}">${tx('ui.attachment.preview')}</summary>
            <div class="wx-attachment-preview">
                ${attachmentPreviewImage(file.name)}
            </div>
        </details>` : ''}
    </li>`).join('');
    input.disabled = uploading || slots === 0;
    const hasInvalid = queue.some(item => item.invalid);
    $('[data-action="remove-invalid-attachments"]', picker).hidden = uploading || !hasInvalid;
    $('[data-action="clear-attachment-queue"]', picker).hidden = uploading || queue.length < 2;
    $('[data-action="undo-clear-attachment-queue"]', picker).hidden = uploading || !clearedAttachmentQueues.has(picker);
    if (hasInvalid) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
    if (!uploading) {
        $('[data-attachment-status]', picker).textContent = statusMessage
            || tr('ui.attachment.slots', {count: Math.max(0, slots - queue.length)});
    }
}

function addPostAttachments(input, files) {
    const picker = input.closest('.wx-attachment-picker');
    if (input.disabled || input.form.dataset.busy === '1' || !files.length) return;
    const queue = postAttachmentQueue(picker);
    const feedback = $('[data-attachment-error]', picker);
    if (files.length + queue.length > Number(picker.dataset.slots)) {
        feedback.textContent = tr('ui.attachment.selection_limit', {count: Math.max(0, Number(picker.dataset.slots) - queue.length)});
        return;
    }
    clearedAttachmentQueues.delete(picker);
    for (const file of files) {
        const extension = file.name.match(/\.[^.]+$/)?.[0].toLowerCase();
        let invalid = '';
        if (!postAttachmentExtensions.includes(extension)) invalid = tr('ui.attachment.invalid_type');
        else if (file.size > maxPostAttachmentSize) invalid = tr('ui.attachment.invalid_size');
        else if (!file.size) invalid = tr('ui.attachment.invalid_empty');
        const mime = extension === '.jpg' ? 'image/jpeg' : `image/${extension?.slice(1) ?? ''}`;
        const key = Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');
        queue.push({file, key, invalid, error: '', imageMime: clipboardImageExtensions.has(mime) ? mime : null});
    }
    feedback.textContent = '';
    renderPostAttachmentQueue(picker);
}

function prioritizePostAttachment(button) {
    const picker = button.closest('.wx-attachment-picker');
    const input = $('[data-post-attachment]', picker);
    if (picker.dataset.uploading === '1' || input.form.dataset.busy === '1') return;
    const queue = postAttachmentQueue(picker);
    const index = queue.findIndex(item => item.key === button.dataset.key);
    if (index <= 0) return;
    const [entry] = queue.splice(index, 1);
    queue.unshift(entry);
    const row = button.closest('li');
    const list = row.parentElement;
    $('[data-action="prioritize-post-attachment"]', list.firstElementChild).disabled = false;
    list.prepend(row);
    button.disabled = true;
    row.focus();
    $('[data-attachment-queue-feedback]', picker).textContent = tr('ui.attachment.file_prioritized', {name: entry.file.name});
}

function removeInvalidAttachments(button) {
    const picker = button.closest('.wx-attachment-picker');
    const input = $('[data-post-attachment]', picker);
    if (picker.dataset.uploading === '1' || input.form.dataset.busy === '1') return;
    const queue = postAttachmentQueue(picker);
    const remaining = queue.filter(item => !item.invalid);
    const removed = queue.length - remaining.length;
    if (!removed) return;
    queue.splice(0, queue.length, ...remaining);
    $('[data-attachment-error]', picker).textContent = '';
    renderPostAttachmentQueue(picker);
    input.focus();
    $('[data-attachment-queue-feedback]', picker).textContent = tr('ui.attachment.invalid_files_removed', {count: count(removed)});
}

async function loadQueuedImagePreview(details) {
    const queue = postAttachmentQueue(details.closest('.wx-attachment-picker'));
    const entry = queue.find(item => item.key === details.dataset.queuedImage);
    if (!entry?.imageMime || details.dataset.loaded) return;
    details.dataset.loaded = '1';
    const status = $('[data-image-status]', details);
    const image = $('img', details);
    const dimensions = $('[data-image-dimensions]', details);
    status.textContent = tr('ui.attachment.image_loading');
    try {
        const data = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(entry.file.slice(0, entry.file.size, entry.imageMime));
        });
        if (!details.isConnected) return;
        image.src = data;
        await image.decode();
        revealAttachmentImage(image, status, dimensions);
    } catch (_) {
        image.removeAttribute('src');
        status.textContent = tr('ui.attachment.queued_image_failed');
    }
}

function clearPostAttachments(input, remember = false) {
    const picker = input.closest('.wx-attachment-picker');
    const queue = postAttachmentQueue(picker);
    if (remember && queue.length) clearedAttachmentQueues.set(picker, [...queue]);
    else clearedAttachmentQueues.delete(picker);
    queue.length = 0;
    input.value = '';
    $('[data-attachment-error]', picker).textContent = '';
    renderPostAttachmentQueue(picker);
}

function clearOrRestoreAttachmentQueue(button, undo) {
    const picker = button.closest('.wx-attachment-picker');
    const input = $('[data-post-attachment]', picker);
    if (picker.dataset.uploading === '1' || input.form.dataset.busy === '1') return;
    const queue = undo ? clearedAttachmentQueues.get(picker) : postAttachmentQueue(picker);
    if (!queue?.length) return;

    const files = counted(queue.length, 'files');
    if (undo) {
        clearedAttachmentQueues.delete(picker);
        postAttachmentQueues.set(picker, queue);
        $('[data-attachment-error]', picker).textContent = '';
        renderPostAttachmentQueue(picker);
    } else {
        clearPostAttachments(input, true);
    }
    input.focus();
    $('[data-attachment-queue-feedback]', picker).textContent = tr(undo ? 'ui.attachment.queue_restored' : 'ui.attachment.queue_cleared', {files});
}

function validatePostAttachmentQueue(picker) {
    const queue = postAttachmentQueue(picker);
    const invalidFile = queue.some(item => item.invalid);
    const missingFile = picker.hasAttribute('data-required') && !queue.length;
    if (!invalidFile && !missingFile) return true;
    const details = picker.closest('details');
    if (details) details.open = true;
    $('[data-attachment-error]', picker).textContent = tr(invalidFile ? 'ui.attachment.remove_invalid' : 'ui.attachment.required');
    $('[data-post-attachment]', picker).focus();
    return false;
}
function composerAttachments() {
    return `<details class="composer-attachment">
        <summary>${icon('paperclip')}<span>${tx('ui.post.attachments')} · <span data-composer-attachment-summary>${tx('ui.common.optional')}</span></span></summary>
        ${postAttachmentPicker('attachment')}
        <p class="wx-paste-hint">${tx('ui.attachment.paste_hint')}</p>
    </details>`;
}

function newTopicModal() {
    if (!ensureAuth()) return;
    const categories = (state.bootstrap.categories || []).filter(category => category.can_create !== false);
    if (!categories.length) {
        toast(tr('ui.compose.no_category'), true);
        return;
    }
    const selected = state.route?.name === 'category' ? state.route.id : state.thread?.thread?.category_id;
    modal(tr('ui.topic.new'), tr('ui.compose.subtitle'), `<form data-form="new-topic">
        <div class="form-error" role="alert"></div>
        <label class="field"><span>${tx('ui.compose.topic_title')}</span><input name="title" placeholder="${tx('ui.compose.topic_placeholder')}" required minlength="5" maxlength="180"></label>
        <label class="field"><span>${tx('ui.compose.space')}</span><select name="category_id" required>
            ${categories.map(category => `<option value="${Number(category.id)}"${selected === category.id ? ' selected' : ''}>${e(category.name)}${e(category.is_private ? tr('ui.common.private_suffix') : '')}</option>`).join('')}
        </select></label>
        <div class="field"><span>${tx('ui.compose.message')}</span>${editor('body', '', tr('ui.compose.body_placeholder'))}</div>
        ${draftControls()}
        <p class="composer-note">${tx('ui.post.markdown_help')}</p>
        ${composerAttachments()}
        <div class="form-footer">
            <button type="button" class="button button-ghost" data-action="close-dialog">${tx('ui.common.cancel')}</button>
            <button type="submit" class="button button-primary" ${editorSubmitShortcut('ui.compose.publish')}>${tx('ui.compose.publish')}${icon('arrow-right')}</button>
        </div>
    </form>`, true);
    bindDraft($('[data-form="new-topic"]', dialog));
}
function editPostModal(id) {
    const post = state.thread?.posts?.find(item => item.id === id);
    if (!post) return;
    modal(tr('ui.compose.edit_title'), tr('ui.compose.edit_subtitle'), `<form data-form="edit-post" data-id="${id}" data-thread="${Number(state.thread.thread.id)}" data-revision="${Number(post.revision)}">
        <div class="form-error" role="alert"></div>
        <button class="button button-secondary wx-edit-refresh" type="button" data-action="refresh-edit-source" hidden>${icon('clock')}${tx('ui.post.load_current_edit')}</button>
        <details class="wx-edit-source" hidden>
            <summary>${tx('ui.post.current_edit')}</summary>
            <pre data-edit-source></pre>
        </details>
        ${editor('body', post.body, tr('ui.compose.edit_placeholder'), post.body_format || 'markdown')}
        ${draftControls()}
        <div class="form-footer">
            <button class="button button-ghost" type="button" data-action="close-dialog">${tx('ui.common.close')}</button>
            <button class="button button-primary" type="submit" ${editorSubmitShortcut('ui.common.save_changes')}>${tx('ui.common.save_changes')}</button>
        </div>
    </form>`, true);
    bindDraft($('[data-form="edit-post"]', dialog), id);
}

async function refreshEditSource(button) {
    const form = button.form;
    const postId = Number(form.dataset.id);
    const threadId = Number(form.dataset.thread);
    const {posts} = await request(`/api/threads/${threadId}?post=${postId}`);
    if (!form.isConnected || !dialog.open) return;
    const post = posts.find(item => item.id === postId);
    if (!post) throw new Error(tr('ui.post.edit_source_unavailable'));
    const published = post.body.replace(/\r\n?/g, '\n');
    const entry = draftForms.get(form);
    if (entry) {
        const input = form.elements.body;
        if (input.value === entry.published) {
            input.value = published;
            updateEditorCounter(input);
        }
        entry.published = published;
        entry.revision = WojtexDrafts.revisionFor(published);
    }
    form.dataset.revision = post.revision;
    $('.form-error', form).textContent = '';
    const source = $('.wx-edit-source', form);
    $('[data-edit-source]', source).textContent = published;
    source.hidden = false;
    source.open = true;
    button.hidden = true;
    $('summary', source).focus();
}
function attachmentModal(id, threadId = state.thread?.thread?.id, queue = []) {
    const post = state.thread?.posts?.find(item => item.id === id);
    const slots = Math.max(0, maxPostAttachments - (post?.attachments?.length || 0));
    modal(tr('ui.attachment.title'), tr('ui.attachment.subtitle'), `<form data-form="attachment" data-id="${id}" data-thread="${Number(threadId)}">
        <div class="form-error" role="alert"></div>${postAttachmentPicker('file', true, slots)}
        <div class="form-footer">
            <button type="button" class="button button-ghost" data-action="close-dialog">${tx('ui.common.close')}</button>
            <button type="button" class="button button-secondary" data-pause-attachments hidden>${tx('ui.attachment.pause')}</button>
            <button type="submit" class="button button-primary" ${slots ? '' : 'disabled'}>${icon('upload')}<span>${tx('ui.attachment.upload_files')}</span></button>
        </div>
    </form>`, false, 'paperclip');
    const form = $('[data-form="attachment"]', dialog);
    const picker = $('.wx-attachment-picker', form);
    postAttachmentQueues.set(picker, queue);
    renderPostAttachmentQueue(picker);
    return form;
}

async function uploadPostAttachmentQueue(form, refresh = true) {
    const picker = $('.wx-attachment-picker', form);
    const queue = postAttachmentQueue(picker);
    const status = $('[data-attachment-status]', picker);
    const submitButton = $('button[type="submit"]', form);
    const pauseButton = $('[data-pause-attachments]', form);
    const total = queue.length;
    let paused = false;
    let sent = 0;
    let summary = '';
    const requestPause = () => {
        paused = true;
        pauseButton.disabled = true;
        status.textContent = tr('ui.attachment.pausing');
    };
    form.dataset.uploading = picker.dataset.uploading = '1';
    submitButton.disabled = true;
    pauseButton.addEventListener('click', requestPause);
    $('[data-attachment-error]', picker).textContent = '';
    renderPostAttachmentQueue(picker);
    try {
        for (const [index, entry] of [...queue].entries()) {
            if (paused || !form.isConnected || !dialog.open) break;
            pauseButton.hidden = index === total - 1;
            status.textContent = tr('ui.attachment.sending', {current: index + 1, total, name: entry.file.name});
            const body = new FormData();
            body.append('file', entry.file);
            body.append('upload_key', entry.key);
            try {
                await request(`/api/posts/${Number(form.dataset.id)}/attachments`, {
                    method: 'POST', body, signal: AbortSignal.timeout?.(60000)
                });
                queue.splice(queue.indexOf(entry), 1);
                picker.dataset.slots = Math.max(0, Number(picker.dataset.slots) - 1);
                sent++;
            } catch (error) {
                const interrupted = !error.status || error.status === 408 || error.status >= 500;
                entry.error = interrupted ? tr('ui.attachment.upload_uncertain') : error.message;
                if (interrupted) {
                    paused = true;
                    break;
                }
                if ([401, 403, 404, 429].includes(error.status)) break;
            }
            renderPostAttachmentQueue(picker);
        }
        summary = tr(paused ? 'ui.attachment.paused_result' : 'ui.attachment.upload_result', {sent, total});
        const active = form.isConnected && dialog.open;
        if (active && !queue.length) closeDialog();
        if (sent > 0) toast(summary);
        const route = routeInfo();
        if (refresh && route.name === 'thread' && route.id === Number(form.dataset.thread) && sent > 0) await navigate();
    } finally {
        pauseButton.removeEventListener('click', requestPause);
        pauseButton.hidden = true;
        pauseButton.disabled = false;
        form.dataset.uploading = picker.dataset.uploading = '0';
        renderPostAttachmentQueue(picker, summary);
        submitButton.disabled = !queue.length && Number(picker.dataset.slots) === 0;
        $('span', submitButton).textContent = tr(paused ? 'ui.attachment.resume' : 'ui.attachment.upload_files');
        if (paused && form.isConnected && dialog.open) submitButton.focus();
    }
}
function previewAttachment(button) {
    const controls = $$('[data-action="preview-attachment"]', button.closest('.attachments'));
    const images = controls.map(control => ({id: Number(control.dataset.id), name: control.dataset.name}));
    let current = controls.indexOf(button);
    const multiple = images.length > 1;
    modal(tr('ui.attachment.preview'), multiple ? '' : images[current].name, `<div class="wx-attachment-preview" data-attachment-gallery>
        ${multiple ? `<div class="wx-attachment-gallery-controls">
            <p data-gallery-position role="status"></p>
            <button type="button" class="button button-secondary" data-gallery-step="-1">${icon('arrow-left')}${tx('ui.attachment.previous_image')}</button>
            <button type="button" class="button button-secondary" data-gallery-step="1">${icon('arrow-right')}${tx('ui.attachment.next_image')}</button>
        </div>` : ''}
        <div data-gallery-image></div>
        <div class="form-footer"><a class="button button-secondary" data-gallery-download href="/attachments/${images[current].id}">${icon('download')}${tx('ui.attachment.download')}</a></div>
    </div>`, true, 'eye');
    const gallery = $('[data-attachment-gallery]', dialog);
    const stage = $('[data-gallery-image]', gallery);
    const position = $('[data-gallery-position]', gallery);
    const download = $('[data-gallery-download]', gallery);
    function showImage() {
        const {id, name} = images[current];
        const focusPreview = stage.contains(document.activeElement);
        if (position) position.textContent = tr('ui.attachment.image_position', {
            current: count(current + 1), total: count(images.length), name,
        });
        download.href = `/attachments/${id}`;
        stage.innerHTML = attachmentPreviewImage(name, true);
        loadAttachmentPreview(stage, id);
        if (focusPreview) $('[data-image-status]', stage).focus({preventScroll: true});
    }
    for (const control of $$('[data-gallery-step]', gallery)) {
        control.addEventListener('click', () => {
            current = (current + Number(control.dataset.galleryStep) + images.length) % images.length;
            showImage();
        });
    }
    showImage();
}

function attachmentPreviewImage(name, retryable = false) {
    const focusable = retryable ? ' tabindex="-1"' : '';
    return `<p data-image-status role="status"${focusable}></p>
        <img alt="${e(name)}"${focusable} hidden>
        <small data-image-dimensions></small>
        ${retryable ? `<button type="button" class="button button-secondary" data-image-retry hidden>${tx('ui.common.retry')}</button>` : ''}`;
}

function revealAttachmentImage(image, status, dimensions) {
    dimensions.textContent = tr('ui.attachment.image_dimensions', {
        width: count(image.naturalWidth), height: count(image.naturalHeight),
    });
    image.hidden = false;
    if (document.activeElement === status) image.focus({preventScroll: true});
    status.textContent = '';
}

function loadAttachmentPreview(preview, id) {
    const img = $('img', preview);
    if (img.hasAttribute('src')) return;
    const status = $('[data-image-status]', preview);
    const dimensions = $('[data-image-dimensions]', preview);
    const retry = $('[data-image-retry]', preview);
    const url = `/attachments/${id}/preview`;
    const load = (source) => {
        status.textContent = tr('ui.attachment.image_loading');
        if (document.activeElement === retry) status.focus({preventScroll: true});
        retry.hidden = true;
        img.src = source;
    };
    img.addEventListener('load', () => revealAttachmentImage(img, status, dimensions));
    img.addEventListener('error', () => {
        status.textContent = tr('ui.attachment.image_failed');
        retry.hidden = false;
        if (document.activeElement === status) retry.focus({preventScroll: true});
    });
    retry.addEventListener('click', () => load(`${url}?retry=${Date.now()}`));
    load(url);
}
function categoryParentOptions(categories, id, parentId) {
    const categoriesById = new Map(categories.map(category => [category.id, category]));
    const parents = categories.flatMap(category => {
        const path = categoryPath(category, categoriesById);
        if (path[0]?.parent_id !== null || path.some(item => item.id === id)) return [];
        const name = path.map(item => item.name).join(' / ');
        return [{id: category.id, name: name + (path.some(item => item.is_private) ? tr('ui.common.private_suffix') : '')}];
    });
    const unavailable = parentId !== null && !parents.some(parent => parent.id === parentId);
    return `<option value=""${parentId === null ? ' selected' : ''}>${tx('ui.category.parent_root')}</option>
        ${unavailable ? `<option value="${Number(parentId)}" disabled selected>${tx('ui.category.parent_unavailable')}</option>` : ''}
        ${parents.map(parent => `<option value="${Number(parent.id)}"${parent.id === parentId ? ' selected' : ''}>${e(parent.name)}</option>`).join('')}`;
}

function categoryModal(id = null) {
    const categories = state.admin?.categories || state.bootstrap.categories || [];
    const category = categories.find(item => item.id === id)
        || {name: '', description: '', color: 'violet', icon: 'code', is_private: false, parent_id: null};
    const optionIcons = {
        code: tr('ui.category.icon_code'), game: tr('ui.category.icon_games'), star: tr('ui.category.icon_ideas'),
        rocket: tr('ui.category.icon_projects'), chat: tr('ui.category.icon_chat'), folder: tr('ui.category.icon_folder'),
        shield: tr('ui.category.icon_admin'), book: tr('ui.category.icon_guides'), help: tr('ui.category.icon_help'),
        terminal: tr('ui.category.icon_terminal')
    };
    const colors = {
        violet: tr('ui.category.violet'), cyan: tr('ui.category.cyan'), blue: tr('ui.category.blue'),
        green: tr('ui.category.green'), amber: tr('ui.category.amber'), rose: tr('ui.category.rose')
    };
    modal(tr(id ? 'ui.category.edit_title' : 'ui.category.new_title'), tr('ui.category.subtitle'), `
        <form data-form="category" ${id ? `data-id="${id}"` : ''}>
            <div class="form-error" role="alert"></div>
            <label class="field"><span>${tx('ui.category.name')}</span><input name="name" required minlength="2" maxlength="120" value="${e(category.name)}"></label>
            <label class="field"><span>${tx('ui.category.description')}</span><textarea name="description" maxlength="500">${e(category.description)}</textarea></label>
            <label class="field">
                <span id="category-parent-label">${tx('ui.category.parent')}</span>
                <select name="parent_id" data-original-parent="${e(category.parent_id)}" aria-labelledby="category-parent-label" aria-describedby="category-parent-help">
                    ${categoryParentOptions(categories, id, category.parent_id)}
                </select>
                <small id="category-parent-help">${tx('ui.category.parent_help')}</small>
            </label>
            <div class="form-row">
                <label class="field"><span>${tx('ui.category.color')}</span><select name="color">${Object.entries(colors).map(([key, label]) => `<option value="${key}"${category.color === key ? ' selected' : ''}>${e(label)}</option>`).join('')}</select></label>
                <label class="field"><span>${tx('ui.category.icon')}</span><select name="icon">${Object.entries(optionIcons).map(([key, label]) => `<option value="${key}"${category.icon === key ? ' selected' : ''}>${e(label)}</option>`).join('')}</select></label>
            </div>
            <label class="checkbox-field"><input name="is_private" type="checkbox" ${category.is_private ? 'checked' : ''}><span>${tx('ui.category.private')}</span></label>
            <div class="form-footer"><button class="button button-primary" type="submit">${icon('check')}${tx(id ? 'ui.common.save_changes' : 'ui.category.create')}</button></div>
        </form>`, false, 'layers');
}
function confirmModal(title,text,buttonLabel,callback,danger=true){state.confirmAction=callback;modal(title,text,`<form data-form="confirm"><div class="form-error" role="alert"></div><div class="form-footer"><button type="button" class="button button-ghost" data-action="close-dialog">${tx('ui.common.cancel')}</button><button type="submit" class="button ${danger?'button-danger':'button-primary'}">${e(buttonLabel)}</button></div></form>`,false,danger?'alert':'info');}
const mobileSidebar = window.matchMedia('(max-width: 740px)');

function setSidebarOpen(open) {
    const sidebar = $('#sidebar');
    const trigger = $('.mobile-menu');
    open = open && mobileSidebar.matches;
    if (sidebar.classList.contains('open') === open) return;
    sidebar.classList.toggle('open', open);
    $('#sidebar-backdrop').classList.toggle('visible', open);
    document.documentElement.classList.toggle('wx-mobile-menu-open', open);
    $('.app-shell').inert = open;
    $('.skip-link').inert = open;
    trigger.setAttribute('aria-expanded', String(open));
    if (open) {
        sidebar.setAttribute('role', 'dialog');
        sidebar.setAttribute('aria-modal', 'true');
        $('.brand', sidebar).focus({preventScroll: true});
    } else {
        sidebar.removeAttribute('role');
        sidebar.removeAttribute('aria-modal');
        (mobileSidebar.matches ? trigger : $('.brand', sidebar)).focus({preventScroll: true});
    }
}
function closeSidebar() { setSidebarOpen(false); }

function handleSidebarKeys(event) {
    const sidebar = $('#sidebar.open');
    if (!sidebar) return false;
    if (event.key === 'Escape') {
        event.preventDefault();
        closeSidebar();
    } else if (event.key === 'Tab') {
        const controls = $$('a[href], button:not([disabled])', sidebar).filter(item => item.tabIndex >= 0 && item.getClientRects().length);
        const edge = event.shiftKey ? controls[0] : controls.at(-1);
        const opposite = event.shiftKey ? controls.at(-1) : controls[0];
        if (document.activeElement === edge || !sidebar.contains(document.activeElement)) {
            event.preventDefault();
            opposite?.focus();
        }
    } else return false;
    return true;
}
function updateRouteQuery(values){const route=routeInfo();Object.entries(values).forEach(([k,v])=>v===null?route.query.delete(k):route.query.set(k,String(v)));const base=route.name==='home'?'':route.name+(route.id?'/'+route.id:'');location.hash='/'+base+(route.query.size?'?'+route.query.toString():'');}
function reportReasonLabel(reason){
    const labels={spam:tx('ui.reports.reason_spam'),harassment:tx('ui.reports.reason_harassment'),
        threat:tx('ui.reports.reason_threat'),other:tx('ui.reports.reason_other')};
    return labels[reason]||labels.other;
}
function adminReports(){
    const page=state.reportData||{data:[],current_page:1,last_page:1};
    const filters=['open','resolved','dismissed'].map(status=>`<button type="button" class="button button-small ${state.reportStatus===status?'button-primary':'button-secondary'}" data-action="reports-filter" data-status="${status}">${tx('ui.reports.'+status)}</button>`).join(' ');
    const rows=(page.data||[]).map(r=>`<article class="private-message-row">
        <div class="private-message-heading"><strong>${tx('ui.reports.item',{id:Number(r.id)})}</strong><small>${e(relative(r.created_at))}</small></div>
        <p class="form-note">${tx('ui.reports.who',{sender:r.sender_name,recipient:r.recipient_name,reporter:r.reporter_name})}</p>
        <p class="form-note">${tx('ui.reports.reason_label')}: ${reportReasonLabel(r.reason)}</p>
        ${r.details?`<p class="private-message-body">${e(r.details)}</p>`:''}
        <p class="private-message-body">${e(r.body)}</p>
        <div class="form-footer">
            ${r.status!=='resolved'?`<button class="button button-small button-secondary" type="button" data-action="reports-review" data-id="${Number(r.id)}" data-status="resolved">${tx('ui.reports.resolve')}</button>`:''}
            ${r.status!=='dismissed'?`<button class="button button-small button-secondary" type="button" data-action="reports-review" data-id="${Number(r.id)}" data-status="dismissed">${tx('ui.reports.dismiss')}</button>`:''}
            ${r.status!=='open'?`<button class="button button-small button-secondary" type="button" data-action="reports-review" data-id="${Number(r.id)}" data-status="open">${tx('ui.reports.reopen')}</button>`:''}
        </div></article>`).join('');
    const pages=`<div class="form-footer"><button type="button" class="button button-small button-secondary" data-action="reports-page" data-page="${Math.max(1,page.current_page-1)}" ${page.current_page<=1?'disabled':''}>${tx('ui.reports.previous')}</button><small>${page.current_page} / ${page.last_page}</small><button type="button" class="button button-small button-secondary" data-action="reports-page" data-page="${page.current_page+1}" ${page.current_page>=page.last_page?'disabled':''}>${tx('ui.reports.next')}</button></div>`;
    return `<div class="admin-intro"><h2 tabindex="-1" data-report-heading>${tx('ui.reports.title')}</h2><p>${tx('ui.reports.scope')}</p></div>
        <div class="form-footer">${filters}</div>${rows||`<p class="form-note">${tx('ui.reports.empty')}</p>`}${pages}`;
}
let reportsRequestVersion = 0;

async function refreshReports() {
    const version = ++reportsRequestVersion;
    const view = state.viewToken;
    const status = state.reportStatus;
    let page = state.reportPage;
    while (true) {
        const query = new URLSearchParams({status, page: String(page)});
        const result = await request('/api/admin/message-reports?' + query);
        if (version !== reportsRequestVersion || view !== state.viewToken || state.adminTab !== 'message-reports') return false;
        if (result.current_page <= result.last_page) {
            state.reportData = result;
            state.reportPage = result.current_page;
            return true;
        }
        page = result.last_page;
    }
}
function reportMessageModal(id){
    modal(tr('ui.reports.report_title'),tr('ui.reports.consent'),`<form data-form="private-message-report" data-id="${id}"><div class="form-error" role="alert"></div>
        <label class="field"><span>${tx('ui.reports.reason_label')}</span><select name="reason" required>${['spam','harassment','threat','other'].map(reason=>`<option value="${reason}">${reportReasonLabel(reason)}</option>`).join('')}</select></label>
        <label class="field"><span>${tx('ui.reports.details')}</span><textarea name="details" maxlength="500" placeholder="${tx('ui.reports.details_hint')}"></textarea></label>
        <div class="form-footer"><button type="button" class="button button-ghost" data-action="close-dialog">${tx('ui.common.cancel')}</button><button type="submit" class="button button-primary">${tx('ui.reports.send')}</button></div></form>`,false,'alert');
}

function clearPrivateMessageReplyDrafts() {
    privateMessageReplyDrafts.clear();
    const reply = $('[data-form="private-message-reply"]', dialog);
    if (reply) {
        closeDialog();
        reply.remove();
    }
}

function replyMessageModal(button) {
    const messageId = Number(button.dataset.id) || '';
    const recipientId = Number(button.dataset.recipient);
    const viewer = state.user?.id;
    const action = !messageId ? 'ui.messages.compose' : button.dataset.outgoing === 'true' ? 'ui.messages.write_again' : 'ui.messages.reply';
    const recipient = tr('ui.messages.reply_recipient', {name: button.dataset.name, id: recipientId});
    modal(tr(action), recipient, `<form data-form="private-message-reply" data-id="${messageId}">
        <div class="form-error" role="alert"></div>
        <input type="hidden" name="recipient_id" value="${recipientId}">
        ${privateMessageBodyField()}
        <div class="form-footer">
            <button type="button" class="button button-ghost" data-action="close-dialog">${tx('ui.common.cancel')}</button>
            <button type="submit" class="button button-primary">${icon('send')}${tx('ui.messages.send')}</button>
        </div>
    </form>`, false, 'message');
    const field = $('[data-form="private-message-reply"] textarea', dialog);
    field.value = privateMessageReplyDrafts.get(recipientId)?.body ?? '';
    field.addEventListener('input', () => {
        if (state.user?.id !== viewer) return;
        if (field.value) privateMessageReplyDrafts.set(recipientId, {body: field.value});
        else privateMessageReplyDrafts.delete(recipientId);
    });
}
const editorExampleUrl = 'https://example.com';
const editorFormats = {
    bold: {markdown: ['**', '**'], bbcode: ['[b]', '[/b]'], placeholder: 'ui.editor.bold_text'},
    italic: {markdown: ['*', '*'], bbcode: ['[i]', '[/i]'], placeholder: 'ui.editor.text'},
    strike: {markdown: ['~~', '~~'], bbcode: ['[s]', '[/s]'], placeholder: 'ui.editor.text'},
    link: {markdown: ['[', `](${editorExampleUrl})`], bbcode: [`[url=${editorExampleUrl}]`, '[/url]'], placeholder: 'ui.editor.link_text'},
    code: {markdown: ['\n```\n', '\n```\n'], bbcode: ['\n[code]\n', '\n[/code]\n'], placeholder: 'ui.editor.code_text'},
    quote: {markdown: ['\n> ', ''], bbcode: ['\n[quote]', '\n[/quote]\n'], placeholder: 'ui.editor.quote_text'},
    list: {markdown: ['\n- ', ''], bbcode: ['\n[list]\n[*]', '\n[/list]\n'], placeholder: 'ui.editor.list_text'},
    'section-heading': {markdown: ['## ', ''], placeholder: 'ui.editor.heading_text'},
    'numbered-list': {markdown: ['\n1. ', ''], placeholder: 'ui.editor.list_text'},
    'task-list': {markdown: ['\n- [ ] ', ''], placeholder: 'ui.editor.task_text'},
};

function formatEditor(button) {
    const editor = button.closest('.editor');
    const area = $('textarea', editor);
    const action = button.dataset.format;
    const format = editorFormats[action];
    if (!area || !format) return;

    const {selectionStart: start, selectionEnd: end} = area;
    const selection = area.value.slice(start, end);
    const selected = ['numbered-list', 'task-list', 'strike', 'section-heading'].includes(action) ? selection.trim() : selection;
    const placeholder = selected ? '' : tr(format.placeholder);
    const bbcode = editor.dataset.syntax === 'bbcode';
    const markers = bbcode ? format.bbcode : format.markdown;
    if (!markers) return;
    let [prefix, suffix] = markers;
    let content = selected || placeholder;
    if (!bbcode && action === 'quote') content = content.replace(/\n(?=[\s\S])/g, '\n> ');
    if (!bbcode && action === 'list') content = content.replace(/\n(?=[^\S\n]*\S)/g, '\n- ');
    if (action === 'task-list') content = content.replace(/\n[^\S\n]*(?=\S)/gu, prefix);
    if (action === 'section-heading') {
        content = content.replace(/\n[^\S\n]*(?=\S)/gu, '\n' + prefix);
        if (start > 0 && area.value[start - 1] !== '\n') prefix = '\n' + prefix;
        if (end < area.value.length && area.value[end] !== '\n') suffix = '\n' + suffix;
    }
    if (action === 'numbered-list') {
        let number = 1;
        content = content.replace(/\n[^\S\n]*(?=\S)/gu, () => `\n${++number}. `);
    }
    const leading = action === 'strike' && selected ? selection.slice(0, selection.length - selection.trimStart().length) : '';
    const trailing = (action === 'task-list' || action === 'strike') && selected ? selection.slice(selection.trimEnd().length) : '';
    const replacement = leading + prefix + content + suffix + trailing;
    if (area.value.length + replacement.length - (end - start) > area.maxLength) {
        toast(tr('ui.editor.format_too_long'), true);
        return;
    }

    area.setRangeText(replacement, start, end, 'end');
    area.focus();
    if (!selected) area.setSelectionRange(start + prefix.length, start + prefix.length + placeholder.length);
    else if (action === 'link') {
        const urlInPrefix = prefix.indexOf(editorExampleUrl);
        const urlStart = start + (urlInPrefix >= 0 ? urlInPrefix : prefix.length + selected.length + suffix.indexOf(editorExampleUrl));
        area.setSelectionRange(urlStart, urlStart + editorExampleUrl.length);
    }
    area.dispatchEvent(new Event('input', {bubbles: true}));
}

async function reloadData(){await loadBootstrap();await Promise.allSettled([navigate(),refreshShouts(true),refreshRankings()]);}
async function refreshGroups(){state.groupData=await request('/api/admin/groups');}
async function refreshLanguages(){state.languageData=await request('/api/admin/languages');}
async function refreshAdmin(){state.admin=await request('/api/admin');if(state.adminTab==='languages')await refreshLanguages();if(state.adminTab==='groups')await refreshGroups();if(state.adminTab==='message-reports')await refreshReports();renderAdminView();}

async function handleAction(button,event){const a=button.dataset.action,id=Number(button.dataset.id);switch(a){
case 'toggle-menu':setSidebarOpen(button.getAttribute('aria-expanded') !== 'true');break;
case 'close-menu':closeSidebar();break;
case 'appearance':modal(tr('ui.appearance.title'),tr('ui.appearance.subtitle'),WojtexAppearance.render(tx),true,'sun');break;
case 'reset-appearance':{const saved=WojtexAppearance.reset();$('#wx-appearance-status').textContent=tr(saved?'ui.appearance.saved_hint':'ui.appearance.storage_unavailable');}break;
case 'login':if(state.route?.name==='reset-password'){history.replaceState(null,'',location.pathname+location.search+'#/login');await navigate();}else authModal('login');break;
case 'register':authModal('register');break;
case 'forgot-password':forgotPasswordModal();break;
case 'account':accountModal();break;
case 'change-password':changePasswordModal();break;
case 'close-dialog':case 'close-on-nav':closeDialog();break;
case 'logout':await finishReadTracking();await request('/api/auth/logout',{method:'POST'});closeDialog();state.shouts=[];state.lastShoutId=0;await reloadData();toast(tr('ui.auth.signed_out'));break;
case 'new-topic':newTopicModal();break;
case 'discard-draft':discardDraft(button.closest('form'));break;
case 'overwrite-draft':saveDraft(button.closest('form'), true);break;
case 'quick-search':openQuickSearch();break;
case 'thread-post-search':openThreadPostSearch();break;
case 'thread-first-unread':
    if (button.hash === location.hash && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
        event.preventDefault();
        await navigate();
    }
    break;
case 'thread-post-search-more': {
    const form = button.form;
    const filters = threadPostSearchFilters;
    if (filters?.thread === Number(form.dataset.thread) && filters.account === state.user?.id) {
        const cursor = button.dataset.cursor ? Number(button.dataset.cursor) : null;
        await loadThreadPostSearch(form, filters, cursor);
        if (cursor === null && form.isConnected && dialog.open && document.activeElement === document.body) {
            form.elements.q.focus({preventScroll: true});
        }
    }
    break;
}
case 'thread-post-search-clear':clearThreadPostSearch(button.form);break;
case 'thread-post-search-author': {
    const {form} = button;
    const filters = threadPostSearchFilters;
    if (filters?.thread !== Number(form.dataset.thread) || filters.account !== state.user?.id) break;
    form.elements.q.value = filters.term;
    form.elements.author.value = button.dataset.author;
    form.elements.sort.value = filters.sort;
    form.elements.author.focus({preventScroll: true});
    form.requestSubmit();
    break;
}
case 'thread-attachments':await openThreadAttachments();break;
case 'copy-attachment':await copyAttachmentLink(button);break;
case 'copy-attachment-list':await copyThreadAttachmentLinks(button);break;
case 'thread-attachments-author': {
    const {form} = button;
    const author = button.dataset.author;
    form.elements.author.value = author;
    form.elements.author.focus();
    await loadThreadAttachments(form, {...threadAttachmentFilters, author});
    break;
}
case 'thread-attachments-clear': {
    const form = button.form;
    form.elements.q.value = '';
    form.elements.author.value = '';
    form.elements.kind.value = '';
    form.elements.q.focus({preventScroll: true});
    await loadThreadAttachments(form, {term: '', author: '', kind: '', sort: form.elements.sort.value});
    break;
}
case 'thread-attachments-more': {
    const form = button.form;
    const cursor = button.dataset.before ? {id: Number(button.dataset.before), size: Number(button.dataset.beforeSize)} : null;
    await loadThreadAttachments(form, {
        term: form.dataset.query, author: form.dataset.author, kind: form.dataset.kind, sort: form.dataset.sort,
    }, cursor);
    if (cursor === null && form.isConnected && dialog.open) form.elements.q.focus({preventScroll: true});
    break;
}
case 'thread-attachment-post':
case 'thread-post-search-result': {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) break;
    closeDialog();
    const post = document.getElementById(`post-${id}`);
    if (button.hash === location.hash && post) focusThreadTarget(post);
    break;
}
case 'sort':updateRouteQuery({sort:button.dataset.sort,page:null});break;
case 'clear-following-filters':
case 'clear-saved-filters':
case 'clear-search-filters':
    button.form.elements.q.focus({preventScroll: true});
    updateRouteQuery({q: null, category: null, titles_only: null, include_subcategories: null, page: null});
    break;
case 'page':goToPage(button.dataset.page);break;
case 'post-jump':openPostJump();break;
case 'message-find':{
    const form=button.closest('[data-form="private-message"]');
    if(!form)break;
    const query=$('[name="recipient_query"]',form)?.value.trim()||'';
    const selection=$('[name="recipient_id"]',form);
    const status=$('[data-recipient-status]',form);
    selection.innerHTML=`<option value="">${tx('ui.messages.recipient_choose')}</option>`;
    if(query.length<2){status.textContent=tr('ui.messages.recipient_search_min');break;}
    const results=await request('/api/messages/recipients?q='+encodeURIComponent(query));
    if(!form.isConnected||query!==($('[name="recipient_query"]',form)?.value.trim()||''))break;
    const users=results.data||[];
    selection.innerHTML+=users.map(u=>`<option value="${Number(u.id)}">${e(u.name)} (#${Number(u.id)})</option>`).join('');
    status.textContent=users.length?tr('ui.messages.recipient_found',{count:users.length}):tr('ui.messages.recipient_no_results');
    if(users.length)selection.focus();
}break;
case 'message-block':
case 'message-block-selected':{
    const form=button.closest('[data-form="private-message"]');
    const target=button.dataset.action==='message-block-selected'?Number($('[name="recipient_id"]',form)?.value):id;
    const name=button.dataset.action==='message-block-selected'?($('[name="recipient_id"] option:checked',form)?.textContent||''):button.dataset.name;
    if(!Number.isSafeInteger(target)||target<=0){toast(tr('ui.messages.block_choose'),true);break;}
    confirmModal(tr('ui.messages.block_title'),tr('ui.messages.block_confirm',{name:name||String(target)}),tr('ui.messages.block'),async()=>{
        await request('/api/messages/blocks',{method:'POST',body:{user_id:target}});
        closeDialog();await navigate();toast(tr('ui.messages.blocked_notice'));
    });
}break;
case 'message-unblock':confirmModal(tr('ui.messages.unblock_title'),tr('ui.messages.unblock_confirm'),tr('ui.messages.unblock'),async()=>{
    await request(`/api/messages/blocks/${id}`,{method:'DELETE'});
    closeDialog();await navigate();toast(tr('ui.messages.unblocked_notice'));
},false);break;
case 'message-report':reportMessageModal(id);break;
case 'message-reply':replyMessageModal(button);break;
case 'mailbox-conversation': {
    button.focus({preventScroll: true});
    const returnTo = {term: mailboxSearch?.term, partner: mailboxSearch?.partner, targetHash: location.hash};
    await updateMailboxSearch({conversation: {id, name: button.dataset.name, returnTo}, targetHash: mailboxUrl('all')});
    break;
}
case 'clear-mailbox-search':await updateMailboxSearch(mailboxSearch?.conversation?.returnTo);break;
case 'clear-conversation-phrase':
    if (mailboxSearch?.conversation) await updateMailboxSearch({conversation: mailboxSearch.conversation});
    break;
case 'message-read':
    await request(`/api/messages/${id}/read`, {method: 'PATCH'});
    if (button.isConnected) {
        await navigate();
        ($('[data-action="message-read"]') || $('.wx-mailbox-nav [aria-current="page"]'))?.focus({preventScroll: true});
    }
    break;
case 'message-read-all':
case 'message-read-conversation': {
    const account = state.user?.id;
    const hash = location.hash;
    const body = {through_id: Number(button.dataset.throughId)};
    const endpoint = a === 'message-read-conversation' ? '/api/messages/conversations/read-all' : '/api/messages/read-all';
    if (a === 'message-read-conversation') body.participant_id = id;
    const result = await request(endpoint, {method: 'PUT', body});
    if (state.user?.id !== account) break;
    toast(tr(result.marked ? 'ui.messages.marked_all_read' : 'ui.messages.already_read'));
    const route = routeInfo();
    if (route.name === 'messages') {
        const sameView = hash === location.hash && button.isConnected;
        if (sameView && route.query.get('folder') === 'unread' && route.query.has('page')) {
            history.replaceState(null, '', mailboxUrl('unread'));
        }
        const refreshedHash = location.hash;
        await navigate();
        if (sameView && location.hash === refreshedHash) {
            ($(`[data-action="${a}"]`) || $('.wx-mailbox-nav [aria-current="page"]'))?.focus();
        }
    }
    break;
}
case 'message-hide':confirmModal(tr('ui.messages.hide_title'),tr('ui.messages.hide_confirm'),tr('ui.messages.hide'),async()=>{await request(`/api/messages/${id}`,{method:'DELETE'});closeDialog();await navigate();toast(tr('ui.messages.hidden_notice'));});break;
case 'retry-view':await navigate();break;
case 'retry-bootstrap':await init();break;
case 'refresh-shouts':await refreshShouts(true);break;
case 'bookmark':await changeBookmark(button,id);break;
case 'mark-thread-read': {
    const hash = location.hash;
    await request(`/api/threads/${id}/follow/read-all`, {method: 'PUT'});
    toast(tr('ui.follow.marked_read'));
    if (hash !== location.hash) break;

    const listVersion = state.viewToken + 1;
    await navigate();
    if (state.viewToken === listVersion) {
        const next = $(`#forum-list .topic-title[href="#/thread/${id}"]`)
            || $('#forum-list [data-action="mark-thread-read"]') || $('#forum-list nav [aria-current="page"]');
        next?.focus({preventScroll: true});
    }
    break;
}
case 'follow-thread': {
    if (!ensureAuth()) break;
    const detail = state.thread;
    if (detail?.thread.id !== id) break;
    const {follow} = await request(`/api/threads/${id}/follow`, {method: detail.follow ? 'DELETE' : 'PUT'});
    if (detail !== state.thread) break;
    finishReadTracking();
    detail.follow = follow;
    updateThreadUnreadJump(follow);
    button.setAttribute('aria-pressed', String(Boolean(follow)));
    button.innerHTML = followButtonContent(follow);
    trackThreadReads(detail);
    toast(follow ? tr('ui.follow.added') : tr('ui.follow.removed'));
    break;
}
case 'copy-thread':
    await copyForumLink(`#/thread/${state.thread.thread.id}`, tr('ui.topic.link_title'), tr('ui.topic.address'), tr('ui.topic.link_copied'));
    break;
case 'copy-search-link':
    if (routeInfo().name === 'search') {
        await copyForumLink(location.hash, tr('ui.feed.search_link_title'), tr('ui.feed.search_link_address'), tr('ui.feed.search_link_copied'));
    }
    break;
case 'post-permalink': {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) break;
    event.preventDefault();
    if (button.hash !== location.hash) {
        history.pushState(history.state, '', button.hash);
        state.route = routeInfo();
    }
    focusPostDestination(button.closest('.post-card'));
    break;
}
case 'copy-post':
    await copyForumLink(`#/thread/${state.thread.thread.id}?post=${id}`, tr('ui.post.link_title'), tr('ui.post.link_address'), tr('ui.post.link_copied'));
    break;
case 'copy-code':await copyCodeBlock(button);break;
case 'wrap-code': {
    const pre = $('pre', button.closest('.wx-code-block'));
    button.setAttribute('aria-pressed', String(pre.classList.toggle('wx-code-wrapped')));
    break;
}
case 'react':if(ensureAuth()){const r=await request(`/api/posts/${id}/reaction`,{method:'POST'});button.classList.toggle('active',r.reacted);button.setAttribute('aria-pressed',String(r.reacted));button.innerHTML=icon('heart')+`<span>${count(r.reactions_count)}</span>`;await refreshRankings();}break;
case 'quote':quotePost(button,id,event.detail > 0);break;
case 'focus-reply':if(ensureAuth())focusReplyEditor($('#reply-panel textarea'));break;
case 'edit-post':editPostModal(id);break;
case 'refresh-edit-source':await refreshEditSource(button);break;
case 'attach-post':attachmentModal(id);break;
case 'preview-attachment':previewAttachment(button);break;
case 'prioritize-post-attachment':prioritizePostAttachment(button);break;
case 'remove-invalid-attachments':removeInvalidAttachments(button);break;
case 'clear-attachment-queue':clearOrRestoreAttachmentQueue(button, false);break;
case 'undo-clear-attachment-queue':clearOrRestoreAttachmentQueue(button, true);break;
case 'remove-post-attachment': {
    const picker = button.closest('.wx-attachment-picker');
    const queue = postAttachmentQueue(picker);
    const index = queue.findIndex(item => item.key === button.dataset.key);
    if (index !== -1) queue.splice(index, 1);
    $('[data-attachment-error]', picker).textContent = '';
    renderPostAttachmentQueue(picker);
    ($$('[data-action="remove-post-attachment"]', picker)[Math.min(index, queue.length - 1)] || $('[data-post-attachment]', picker)).focus();
    break;
}
case 'delete-post':confirmModal(tr('ui.post.delete_title'),tr('ui.post.delete_body'),tr('ui.post.delete_button'),async()=>{await request(`/api/posts/${id}`,{method:'DELETE'});closeDialog();await navigate();toast(tr('ui.post.deleted'));});break;
case 'toggle-lock':await request(`/api/threads/${id}`,{method:'PATCH',body:{is_locked:!state.thread.thread.is_locked}});await navigate();toast(tr('ui.topic.replies_changed'));break;
case 'toggle-pin':await request(`/api/threads/${id}`,{method:'PATCH',body:{is_pinned:!state.thread.thread.is_pinned}});await navigate();toast(tr('ui.topic.pin_changed'));break;
case 'delete-thread':confirmModal(tr('ui.topic.delete_title'),tr('ui.topic.delete_body'),tr('ui.topic.delete'),async()=>{await request(`/api/threads/${id}`,{method:'DELETE'});closeDialog();location.hash='/';toast(tr('ui.topic.deleted'));});break;
case 'delete-shout':confirmModal(tr('ui.shout.delete_title'),tr('ui.shout.delete_body'),tr('ui.shout.delete_button'),async()=>{await request(`/api/shouts/${id}`,{method:'DELETE'});state.shouts=state.shouts.filter(s=>s.id!==id);paintShouts();closeDialog();toast(tr('ui.shout.deleted'));});break;
case 'format':formatEditor(button);break;
case 'editor-preview':await toggleEditorPreview(button);break;
case 'editor-preview-section': {
    const heading = postSectionHeadings(button.closest('[data-preview-content]'))[id];
    if (heading) focusThreadTarget(heading);
    break;
}
case 'editor-preview-retry': {
    const editor = button.closest('.editor');
    $('[data-action="editor-preview"]', editor).focus();
    await loadEditorPreview(editor);
    break;
}
case 'reports-filter':
    state.reportStatus = button.dataset.status;
    state.reportPage = 1;
    if (await refreshReports()) renderAdminView();
    break;
case 'reports-page':
    state.reportPage = Number(button.dataset.page);
    if (await refreshReports()) renderAdminView();
    break;
case 'reports-review': {
    const view = state.viewToken;
    const source = state.reportData;
    await request(`/api/admin/message-reports/${id}`, {method: 'PATCH', body: {status: button.dataset.status}});
    if (view === state.viewToken && state.adminTab === 'message-reports') {
        const restoreFocus = state.reportData === source;
        if (await refreshReports()) {
            renderAdminView();
            if (restoreFocus) $('[data-report-heading]').focus();
        }
    }
    toast(tr('ui.reports.review_saved'));
    break;
}
case 'assistant-retry':await loadAdminAssistant(button.closest('[data-assistant-overview]'));break;
case 'assistant-category-clear':await changeAssistantCategory(button.closest('[data-assistant-overview]'), '');break;
case 'assistant-unanswered-more':await loadMoreUnanswered(button);break;
case 'assistant-briefing':await generateAssistantBriefing(button);break;
case 'assistant-copy-briefing':await copyAssistantBriefing(button);break;
case 'assistant-download-briefing':downloadAssistantBriefing(button);break;
case 'assistant-copy-answer':await copyAssistantAnswer(button);break;
case 'assistant-download-answer':downloadAssistantAnswer(button);break;
case 'assistant-copy-review':await copyAssistantReview(button);break;
case 'assistant-download-review':downloadAssistantReview(button);break;
case 'assistant-model-check':await checkAssistantModel(button);break;
case 'assistant-topic-select':selectAssistantTopic(button);break;
case 'assistant-clear-review-post': {
    const select = button.form.elements.topic;
    if (select.disabled) break;
    changeAssistantReviewTarget(button.form);
    select.focus();
    break;
}
case 'assistant-apply':confirmAssistantReview(button);break;
case 'assistant-use-draft':await useAssistantDraft(button);break;
case 'assistant-reset-draft': {
    const field = $('[data-assistant-draft]', button.closest('[data-assistant-result]'));
    field.value = field.defaultValue;
    field.focus();
    break;
}
case 'assistant-copy': {
    const field = $('[data-assistant-draft]', button.closest('[data-assistant-result]'));
    const value = field.value;
    if (!value.trim()) break;
    const copied = await writeClipboardText(value);
    if (!button.isConnected) break;
    if (copied) toast(tr('ui.assistant.copied'));
    else if (field.value === value) {
        field.focus();
        field.select();
        toast(tr('ui.assistant.copy_selected'));
    }
    break;
}
case 'admin-tab': {
    const tab = button.dataset.tab;
    state.adminTab = tab;
    const query = state.route.query;
    const assistantParams = ['assistant_topic', 'assistant_post', 'assistant_category'];
    if (state.adminTab !== 'assistant' && assistantParams.some(param => query.has(param))) {
        assistantParams.forEach(param => query.delete(param));
        history.replaceState(null, '', '#/admin' + (query.size ? '?' + query : ''));
    }
    renderAdminView();
    if (state.adminTab === 'assistant') break;
    if (state.adminTab === 'languages') await refreshLanguages();
    if (state.adminTab === 'groups') await refreshGroups();
    if (state.adminTab === 'message-reports') await refreshReports();
    if (state.route?.name === 'admin' && state.adminTab === tab) renderAdminView();
    break;
}
case 'toggle-plugin':await request(`/api/admin/plugins/${encodeURIComponent(button.dataset.id)}`,{method:'PATCH',body:{enabled:button.dataset.enabled!=='1'}});await loadBootstrap();await refreshAdmin();await Promise.allSettled([refreshShouts(true),refreshRankings()]);toast(tr('ui.admin.module_saved'));break;
case 'ban-user':confirmAdminUserBan(button,id);break;
case 'admin-users-reset':
    state.adminUserSearch = null;
    renderAdminView();
    $('#admin-user-query').focus({preventScroll: true});
    break;
case 'group-clear-search':state.groupUserMatches=null;state.groupUserTerm='';renderAdminView();break;
case 'group-delete':{const group=state.groupData?.groups?.find(g=>g.id===id);if(!group)break;confirmModal(tr('ui.groups.delete_title'),tr('ui.groups.delete_confirm',{name:group.name}),tr('ui.common.delete'),async()=>{await request(`/api/admin/groups/${id}`,{method:'DELETE'});closeDialog();await refreshGroups();renderAdminView();toast(tr('ui.groups.saved'));});}break;
case 'new-category':categoryModal();break;
case 'edit-category':categoryModal(id);break;
case 'category-visibility': {
    const category = (state.admin.categories || state.bootstrap.categories).find(item => item.id === id);
    const makePublic = Boolean(category.is_private);
    confirmModal(
        tr(makePublic ? 'ui.admin.public_title' : 'ui.admin.private_title'),
        tr(makePublic ? 'ui.admin.public_body' : 'ui.admin.private_body', {name: category.name}),
        tr(makePublic ? 'ui.admin.make_public' : 'ui.admin.make_private'),
        async () => {
            await request(`/api/admin/categories/${id}`, {method: 'PATCH', body: {is_private: !makePublic}});
            closeDialog();
            await loadBootstrap();
            await refreshAdmin();
            focusAdminCategoryAction('category-visibility', id);
            toast(tr('ui.admin.visibility_saved'));
        },
        false
    );
    break;
}
}}

document.addEventListener('click', async event => {
    const button = event.target.closest('[data-action]');
    if (!button || button.disabled) return;
    if (button.tagName !== 'A') event.preventDefault();
    if (button.dataset.busy === '1') return;
    const immediate = [
        'toggle-menu', 'close-menu', 'appearance', 'reset-appearance', 'login', 'register', 'account',
        'change-password', 'close-dialog', 'close-on-nav', 'new-topic', 'discard-draft', 'overwrite-draft',
        'quick-search', 'thread-post-search', 'thread-post-search-clear', 'thread-post-search-author', 'thread-post-search-result', 'thread-attachments', 'thread-attachment-post',
        'sort', 'page', 'post-jump', 'quote', 'edit-post', 'attach-post', 'preview-attachment',
        'remove-post-attachment', 'prioritize-post-attachment', 'remove-invalid-attachments', 'clear-attachment-queue', 'undo-clear-attachment-queue',
        'delete-post', 'delete-thread', 'delete-shout', 'format', 'editor-preview', 'editor-preview-section',
        'copy-code', 'wrap-code', 'message-reply', 'mailbox-conversation', 'admin-tab', 'ban-user', 'group-delete',
        'new-category', 'edit-category', 'category-visibility',
        'assistant-download-briefing', 'assistant-download-review', 'assistant-download-answer',
    ];
    const busy = !immediate.includes(button.dataset.action);
    try {
        if (busy) {
            button.dataset.busy = '1';
            button.setAttribute('aria-busy', 'true');
            button.disabled = true;
        }
        await handleAction(button, event);
    } catch (err) {
        toast(err.message, true);
        if (err.status === 401) {
            state.user = null;
            setUnreadMessages(0, -Infinity);
            authModal('login');
        }
    } finally {
        if (busy) {
            button.dataset.busy = '0';
            button.removeAttribute('aria-busy');
            if (button.isConnected && button.closest('[data-assistant-draft-controls]')) {
                updateAssistantDraftActions($('[data-assistant-draft]', button.closest('[data-assistant-result]')));
            } else {
                button.disabled = false;
            }
        }
    }
});

async function submitForm(form){const type=form.dataset.form;const values=Object.fromEntries(new FormData(form).entries());switch(type){
case 'assistant-category':
    await changeAssistantCategory(form.closest('[data-assistant-overview]'), values.category_id);
    break;
case 'assistant-question':
    await askAssistant(form, values.question.trim());
    break;
case 'assistant-topic-search':
    await searchAssistantTopics(form, values.q.trim());
    break;
case 'assistant-review':
    await reviewAssistantTopic(form, Number(values.topic));
    break;
case 'thread-attachments':
    await loadThreadAttachments(form, {term: values.q.trim(), author: values.author.trim(), kind: values.kind, sort: values.sort});
    break;
case 'page-jump': {
    const page = form.elements.page;
    if (page.validity.valid) goToPage(page.valueAsNumber);
    break;
}
case 'post-jump': {
    const field = form.elements.number;
    if (field.validity.valid) {
        closeDialog();
        updateRouteQuery({number: field.valueAsNumber, page: null, post: null, section: null, unread: null, latest: null});
    }
    break;
}
case 'thread-post-search': {
    const term = values.q.trim();
    const author = values.author.trim();
    if (!term && !author) throw new Error(tr('ui.thread_search.choose_filter'));
    if ([term, author].some(value => value && Array.from(value).length < 2)) throw new Error(tr('ui.thread_search.minimum'));
    await loadThreadPostSearch(form, {term, author, sort: values.sort});
    break;
}
case 'mailbox-search':
    await updateMailboxSearch({term: values.q.trim(), partner: values.partner?.trim(), conversation: mailboxSearch?.conversation});
    break;
case 'following-filters':
case 'saved-filters':
case 'search-filters':
    updateRouteQuery({
        q: values.q.trim() || null,
        category: values.category || null,
        titles_only: values.titles_only === '1' ? '1' : null,
        include_subcategories: values.category && values.include_subcategories === '1' ? '1' : null,
        page: null,
    });
    break;
case 'login':case 'register':{await request('/api/auth/'+type,{method:'POST',body:values});closeDialog();state.shouts=[];state.lastShoutId=0;await reloadData();toast(type==='register'?tr('ui.auth.registered'):tr('ui.auth.welcome_back'));}break;
case 'forgot-password':{const r=await request('/api/auth/password/forgot',{method:'POST',body:{email:values.email}});modal(tr('ui.auth.forgot_title'),tr('ui.auth.forgot_subtitle'),`<p class="form-note">${e(r.message)}</p><div class="auth-switch"><button data-action="login">${tx('ui.auth.back_to_login')}</button></div>`,false,'check-circle');}break;
case 'reset-password':{const r=await request('/api/auth/password/reset',{method:'POST',body:values});closeDialog();history.replaceState(null,'',location.pathname+location.search+'#/login');await navigate();toast(r.message);}break;
case 'change-password': {
    const result = await request('/api/auth/password', {method: 'PUT', body: values});
    state.csrf = result.csrf_token || state.csrf;
    form.reset();
    if (form.isConnected) closeDialog();
    toast(result.message);
    break;
}
case 'private-message-report':await request(`/api/messages/${Number(form.dataset.id)}/report`,{method:'POST',body:{reason:values.reason,details:values.details||null}});closeDialog();toast(tr('ui.reports.sent'));break;
case 'private-message':
case 'private-message-reply': {
    const account = state.user?.id;
    const mailbox = location.hash;
    const recipient = Number(values.recipient_id);
    const draft = privateMessageReplyDrafts.get(recipient);
    const result = await request('/api/messages', {method: 'POST', body: {recipient_id: recipient, body: values.body}});
    if (type === 'private-message-reply') {
        if (state.user?.id === account && draft?.body === values.body && privateMessageReplyDrafts.get(recipient) === draft) {
            privateMessageReplyDrafts.delete(recipient);
            const reopened = $('[data-form="private-message-reply"]', dialog);
            if (reopened && reopened !== form && Number(reopened.elements.recipient_id.value) === recipient
                && reopened.elements.body.value === values.body) reopened.elements.body.value = '';
        }
        if (form.isConnected && dialog.open && form.elements.body.value === values.body) {
            closeDialog();
            if (state.user?.id === account && state.route?.name === 'messages' && location.hash === mailbox) {
                await navigate();
                if (location.hash === mailbox) {
                    const source = form.dataset.id
                        ? $(`[data-action="message-reply"][data-id="${Number(form.dataset.id)}"]`)
                        : $(`.wx-mailbox-heading [data-action="message-reply"][data-recipient="${recipient}"]`);
                    (source || $('.wx-mailbox-nav [aria-current="page"]'))?.focus();
                }
            }
        }
    } else if (form.isConnected) {
        if (form.elements.body.value === values.body && form.elements.recipient_id.value === values.recipient_id) {
            form.reset();
            clearMessageRecipients(form);
        }
        await navigate();
    }
    toast(result.message || tr('ui.messages.sent_notice'));
    break;
}
case 'shout':{if(!values.body?.trim())return;const r=await request('/api/shouts',{method:'POST',body:{body:values.body.trim()}});$('input[name=body]',form).value='';if(r.shout&&!state.shouts.some(s=>s.id===r.shout.id)){state.shouts.push(r.shout);state.lastShoutId=Math.max(state.lastShoutId,Number(r.shout.id));state.shouts=state.shouts.slice(-100);paintShouts();}else await refreshShouts();$$('[data-shout-list]').forEach(el=>el.scrollTop=el.scrollHeight);}break;
case 'new-topic': {
    const submitted = draftSnapshot(form);
    saveDraft(form);
    const result = await request('/api/threads', {method: 'POST', body: {
        title: values.title, category_id: Number(values.category_id), body: values.body
    }});
    const queue = [...postAttachmentQueue($('.wx-attachment-picker', form))];
    clearPublishedDraft(form, submitted);
    const threadId = Number(result.thread.id);
    toast(tr('ui.topic.published'));
    try {
        if (form.isConnected && dialog.open) {
            if (queue.length && result.post_id) {
                await uploadPostAttachmentQueue(attachmentModal(Number(result.post_id), threadId, queue));
            } else {
                closeDialog();
                if (queue.length) toast(tr('ui.topic.attachment_failed', {message: tr('ui.topic.first_post_missing')}), true);
            }
        }
    } finally {
        location.hash = '/thread/' + threadId;
        window.scrollTo({top: 0, behavior: 'instant'});
    }
    await updateStats();
    break;
}
case 'reply': {
    const id = Number(form.dataset.thread);
    const submitted = draftSnapshot(form);
    saveDraft(form);
    const result = await request(`/api/threads/${id}/posts`, {method: 'POST', body: {body: values.body}});
    clearPublishedDraft(form, submitted);
    toast(tr('ui.post.published'));
    const queue = [...postAttachmentQueue($('.wx-attachment-picker', form))];
    try {
        const route = routeInfo();
        if (queue.length && route.name === 'thread' && route.id === id && !dialog.open) {
            await uploadPostAttachmentQueue(attachmentModal(result.post.id, id, queue), false);
        } else if (queue.length) {
            toast(tr('ui.post.reply_attachments_skipped'), true);
        }
    } finally {
        const route = routeInfo();
        if (route.name === 'thread' && route.id === id) {
            updateRouteQuery({page: result.page ?? state.threadPage, post: result.post.id, section: null, unread: null, latest: null});
        }
    }
    await updateStats();
    await refreshRankings();
} break;
case 'edit-post': {
    const thread = Number(form.dataset.thread);
    const submitted = draftSnapshot(form);
    saveDraft(form);
    try {
        await request(`/api/posts/${Number(form.dataset.id)}`, {
            method: 'PATCH', body: {body: values.body, revision: Number(form.dataset.revision)},
        });
    } catch (err) {
        if (err.status === 409) $('[data-action="refresh-edit-source"]', form).hidden = false;
        throw err;
    }
    clearPublishedDraft(form, submitted);
    if (form.isConnected && dialog.open) closeDialog();
    const route = routeInfo();
    if (route.name === 'thread' && route.id === thread) await navigate();
    toast(tr('ui.post.saved'));
    break;
}
case 'attachment':await uploadPostAttachmentQueue(form);break;
case 'profile':await request('/api/profile',{method:'PATCH',body:{name:values.name,bio:values.bio,allow_private_messages:!!$('input[name=allow_private_messages]',form)?.checked}});await loadBootstrap();renderProfile();toast(tr('ui.profile.saved'));break;
case 'settings':{values.registration_open=!!$('input[name=registration_open]',form).checked;await request('/api/admin/settings',{method:'PATCH',body:values});await loadBootstrap();await refreshAdmin();toast(tr('ui.admin.settings_saved'));}break;
case 'category': {
    const id = Number(form.dataset.id);
    const parent = form.elements.parent_id;
    values.is_private = form.elements.is_private.checked;
    if (!id || parent.value !== parent.dataset.originalParent) values.parent_id = parent.value ? Number(parent.value) : null;
    else delete values.parent_id;
    const result = await request('/api/admin/categories' + (id ? '/' + id : ''), {method: id ? 'PATCH' : 'POST', body: values});
    closeDialog();
    await loadBootstrap();
    await refreshAdmin();
    focusAdminCategoryAction('edit-category', result.category.id);
    toast(tr(id ? 'ui.admin.category_saved' : 'ui.admin.category_created'));
    break;
}
case 'admin-user-search': {
    const filters = {q: values.q.trim(), status: values.status};
    const matches = filters.q || filters.status ? await lookupAdminUsers(filters) : null;
    if (!form.isConnected) break;
    state.adminUserSearch = matches === null ? null : {filters, matches};
    renderAdminView();
    $('#admin-user-query').focus({preventScroll: true});
    break;
}
case 'group-user-search':{const q=(values.q||'').trim();const r=await request('/api/admin/groups/users?q='+encodeURIComponent(q));state.groupUserTerm=q;state.groupUserMatches=r.data;renderAdminView();}break;
case 'group-create':await request('/api/admin/groups',{method:'POST',body:{name:values.name}});await refreshGroups();renderAdminView();toast(tr('ui.groups.saved'));break;
case 'group-rename':await request(`/api/admin/groups/${Number(form.dataset.id)}`,{method:'PATCH',body:{name:values.name}});await refreshGroups();renderAdminView();toast(tr('ui.groups.saved'));break;
case 'group-member':await request(`/api/admin/groups/${Number(form.dataset.id)}/users/${Number(values.user_id)}`,{method:'PUT',body:{enabled:values.enabled==='1'}});await refreshGroups();if(state.groupUserMatches!==null){const r=await request('/api/admin/groups/users?q='+encodeURIComponent(state.groupUserTerm));state.groupUserMatches=r.data;}renderAdminView();toast(tr('ui.groups.saved'));break;
case 'group-permission':{const input=key=>!!$(`input[name=${key}]`,form)?.checked;await request(`/api/admin/groups/${Number(form.dataset.id)}/categories/${Number(form.dataset.category)}`,{method:'PUT',body:{view:input('view'),create:input('create'),reply:input('reply')}});await refreshGroups();renderAdminView();toast(tr('ui.groups.saved'));}break;
case 'language-default':{await request('/api/admin/settings',{method:'PATCH',body:{default_locale:values.default_locale}});await loadBootstrap();await refreshAdmin();toast(tr('ui.languages.default_saved'));}break;
case 'language-upload':{const file=$('input[name=file]',form).files[0];if(!file)throw new Error(tr('ui.languages.choose_file'));if(file.size>1024*1024)throw new Error(tr('ui.languages.too_large'));const fd=new FormData();fd.append('file',file);if($('input[name=replace]',form).checked)fd.append('replace','1');const result=await request('/api/admin/languages',{method:'POST',body:fd});await loadBootstrap();await refreshAdmin();toast(tr('ui.languages.installed',{name:result.language.native_name||result.language.name}));}break;
case 'import':{const file=$('input[name=file]',form).files[0]||state.importFile;if(!file)throw new Error(tr('ui.import.choose_file'));state.importFile=file;state.importPreviewOK=false;const fd=new FormData();fd.append('file',file);state.importReport=await request('/api/admin/imports/mybb/preview',{method:'POST',body:fd});state.importPreviewOK=state.importReport.ready===true;renderImportReport();$('#import-result')?.scrollIntoView({behavior:'smooth',block:'nearest'});}break;
case 'import-execute':{if(!state.importFile||!state.importPreviewOK)throw new Error(tr('ui.import.analyze_first'));if(!$('input[name=confirm_private]',form).checked)throw new Error(tr('ui.import.confirm_required'));const fd=new FormData();fd.append('file',state.importFile);fd.append('confirm_private','1');state.importReport=await request('/api/admin/imports/mybb',{method:'POST',body:fd});state.importPreviewOK=false;await loadBootstrap();await refreshAdmin();toast(tr('ui.import.finished'));}break;
case 'confirm':if(state.confirmAction)await state.confirmAction();break;
}}
async function updateStats() {
    summaryRequest?.abort();
    const controller = new AbortController();
    const bootstrap = state.bootstrap;
    summaryRequest = controller;
    try {
        const summary = await request('/api/forum-summary', {signal: controller.signal});
        if (controller.signal.aborted || state.bootstrap !== bootstrap) return;
        state.bootstrap.stats = summary.stats;
        state.bootstrap.categories = summary.categories;
        renderCategoryNav();
        renderAsideStats();
    } catch (_) {
        // Posting succeeded independently of the counters. A later refresh can retry.
    } finally {
        if (summaryRequest === controller) summaryRequest = null;
    }
}
document.addEventListener('submit', async event => {
    const form = event.target;
    if (!form.dataset.form) return;
    event.preventDefault();
    if (form.dataset.busy === '1' || form.dataset.uploading === '1') return;

    const attachment = $('.wx-attachment-picker', form);
    if (attachment && !validatePostAttachmentQueue(attachment)) return;
    form.dataset.busy = '1';
    const error = $('.form-error', form);
    if (error) error.textContent = '';
    const buttons = $$('button[type=submit]', form);
    for (const button of buttons) {
        button.disabled = true;
        button.setAttribute('aria-busy', 'true');
    }
    try {
        await submitForm(form);
    } catch (err) {
        if (error?.isConnected) error.textContent = err.message;
        else toast(err.message, true);
    } finally {
        form.dataset.busy = '0';
        for (const button of buttons) {
            button.disabled = false;
            button.removeAttribute('aria-busy');
        }
    }
});
function clearMessageRecipients(form) {
    form.elements.recipient_id.innerHTML = `<option value="">${tx('ui.messages.recipient_choose')}</option>`;
    $('[data-recipient-status]', form).textContent = '';
}
document.addEventListener('input', event => {
    if (event.target.matches('.editor textarea')) updateEditorCounter(event.target);
    if (event.target.matches('[data-assistant-draft]')) updateAssistantDraftActions(event.target);
    if (event.target.matches('[data-form="private-message"] [name="recipient_query"]')) clearMessageRecipients(event.target.form);
});
document.addEventListener('change',event=>{if(event.target.id==='locale-picker'){changeLocale(event.target);return;}if(event.target.matches('[data-form="import"] input[name=file]')){state.importPreviewOK=false;state.importFile=event.target.files[0]||null;state.importReport=null;const result=$('#import-result');if(result)result.innerHTML='';}});
document.addEventListener('change', event => {
    if (event.target.id !== 'search-category') return;
    const subcategories = event.target.form.elements.include_subcategories;
    subcategories.disabled = !event.target.value;
    if (subcategories.disabled) subcategories.checked = false;
});
$('#sidebar-backdrop').addEventListener('click',closeSidebar);
mobileSidebar.addEventListener('change', event => { if (!event.matches) closeSidebar(); });
$('#sidebar').addEventListener('click', event => {
    const link = event.target.closest('a[href^="#/"]');
    if (!link || !$('#sidebar').classList.contains('open') || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    closeSidebar();
    if (link.hash !== location.hash) $('#main-content').focus({preventScroll: true});
});
dialog.addEventListener('close', flushDrafts);
dialog.addEventListener('close', () => {
    if (dialog.open) return;
    threadPostSearchRequest?.abort();
    threadAttachmentRequest?.abort();
    $('[data-form="change-password"]', dialog)?.reset();
});
document.addEventListener('toggle', event => {
    const details = event.target;
    if (!details.open) return;
    if (details.matches('[data-thread-attachment-preview]')) {
        loadAttachmentPreview($('.wx-attachment-preview', details), Number(details.dataset.threadAttachmentPreview));
    } else if (details.matches('[data-queued-image]')) {
        void loadQueuedImagePreview(details);
    }
}, true);
document.addEventListener('invalid', event => {
    if (event.target.matches('.editor textarea[hidden]')) {
        setEditorPreview(event.target.closest('.editor'), false);
    } else if (event.target.matches('[data-post-attachment]')) {
        const details = event.target.closest('details');
        if (details) details.open = true;
    }
}, true);
window.addEventListener('pagehide', () => {
    flushDrafts();
    finishReadTracking();
});
document.addEventListener('input', queueDraft);
document.addEventListener('change', queueDraft);
document.addEventListener('selectionchange', () => {
    const button = quoteableSelection()?.button;
    if (button === quoteSelectionButton) return;
    if (quoteSelectionButton?.isConnected) quoteSelectionButton.textContent = tr('ui.post.quote');
    if (button) button.textContent = tr('ui.post.quote_selection');
    quoteSelectionButton = button;
});
document.addEventListener('pointerdown', event => {
    const button = event.target.closest('[data-action="quote"]');
    if (!button) return;
    const selection = quoteableSelection();
    if (selection?.button === button) quotePointerText.set(button, selection.text);
    else quotePointerText.delete(button);
});
document.addEventListener('change', event => {
    if (event.target.id === 'following-category') {
        event.target.form.requestSubmit();
    } else if (event.target.matches('[data-post-attachment]')) {
        const input = event.target;
        const files = Array.from(input.files);
        input.value = '';
        addPostAttachments(input, files);
    }
});
document.addEventListener('dragover', event => {
    const zone = event.target.closest('[data-attachment-drop]');
    if (!zone || !event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    const input = $('[data-post-attachment]', zone);
    if (input.disabled || input.form.dataset.busy === '1') {
        event.dataTransfer.dropEffect = 'none';
        return;
    }
    event.dataTransfer.dropEffect = 'copy';
    zone.classList.add('wx-attachment-dragging');
});
document.addEventListener('dragleave', event => {
    const zone = event.target.closest('[data-attachment-drop]');
    if (zone && !zone.contains(event.relatedTarget)) zone.classList.remove('wx-attachment-dragging');
});
document.addEventListener('drop', event => {
    const zone = event.target.closest('[data-attachment-drop]');
    if (!zone) return;
    zone.classList.remove('wx-attachment-dragging');
    const files = event.dataTransfer?.files;
    if (!files?.length) return;
    event.preventDefault();
    addPostAttachments($('[data-post-attachment]', zone), Array.from(files));
});
document.addEventListener('paste', event => {
    if (event.defaultPrevented || !event.target.matches('.editor textarea')) return;
    const input = event.target.form?.elements.attachment;
    const clipboard = event.clipboardData;
    if (!input || input.disabled || input.form.dataset.busy === '1' || !clipboard?.files.length || clipboard.getData('text/plain')) return;
    const files = Array.from(clipboard.files).filter(file => clipboardImageExtensions.has(file.type));
    if (!files.length) return;
    event.preventDefault();
    input.closest('details').open = true;
    addPostAttachments(input, files.map(file => {
        const extension = file.name.match(/\.[^.]+$/)?.[0].toLowerCase();
        const expected = clipboardImageExtensions.get(file.type);
        return extension === expected || (extension === '.jpeg' && expected === '.jpg')
            ? file
            : new File([file], 'image' + expected, {type: file.type});
    }));
});
dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closeDialog();}});
document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.isComposing) return;
    if (handleSidebarKeys(event) || handleAdminTabKeys(event)) return;
    if (dialog.open && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey
        && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
        const step = event.key === 'ArrowLeft' ? -1 : 1;
        const control = $(`[data-attachment-gallery] [data-gallery-step="${step}"]`, dialog);
        if (control) {
            event.preventDefault();
            control.click();
            return;
        }
    }
    const key = event.key.toLowerCase();
    const editorCommand = event.ctrlKey !== event.metaKey && !event.altKey;
    const editor = event.target.closest('.editor');
    if (editorCommand && editor && event.shiftKey && key === 'enter') {
        event.preventDefault();
        if (!event.repeat) {
            const control = $('[data-action="editor-preview"]', editor);
            control.focus();
            control.click();
        }
        return;
    }
    if (editorCommand && !event.shiftKey && key === 'enter' && event.target.matches('textarea')) {
        const form = event.target.form;
        const submit = form && $('[data-editor-submit]', form);
        if (submit) {
            event.preventDefault();
            if (!event.repeat && !submit.disabled) form.requestSubmit(submit);
            return;
        }
    }
    if (editorCommand && !event.shiftKey && event.target.matches('.editor textarea')) {
        const control = $$('[data-editor-shortcut]', editor)
            .find(button => button.dataset.editorShortcut === key && !button.disabled);
        if (control) {
            event.preventDefault();
            if (!event.repeat) formatEditor(control);
            return;
        }
    }
    const typing = event.target.closest('input, textarea, select, [contenteditable]');
    const slash = event.key === '/' && !typing && !event.altKey && !event.ctrlKey && !event.metaKey;
    const command = key === 'k' && (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey;
    if ((command || (slash && !quickSearchDialog.open)) && !dialog.open) {
        event.preventDefault();
        if (quickSearchDialog.open) $('#quick-search-input', quickSearchDialog).focus();
        else openQuickSearch();
    }
});
$('.skip-link').addEventListener('click', event => {
    event.preventDefault();
    $('#main-content').focus();
});
window.addEventListener('hashchange',()=>navigate());
function hasVisibleShoutbox() {
    return $$('[data-shout-list]').some(list => list.getClientRects().length > 0);
}

function startVisibleSidebar() {
    if (document.visibilityState !== 'visible' || !state.bootstrap || !state.route
        || state.route.name === 'thread' || !$('#right-column').getClientRects().length) return;
    if (!state.bootstrap.stats && !summaryRequest) void updateStats();
    if (sidebarStarted) return;
    sidebarStarted = true;
    if (state.route.name !== 'chat') void refreshShouts(true);
    if (state.route.name !== 'rankings') void refreshRankings();
}

setInterval(() => {
    if (document.visibilityState === 'visible' && hasVisibleShoutbox()) void refreshShouts();
    void refreshUnreadMessages();
}, 5000);
window.addEventListener('resize', startVisibleSidebar);
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') {
        flushDrafts();
        readTracker?.flush();
        return;
    }
    readTracker?.refresh();
    if (!state.bootstrap) return;
    void refreshUnreadMessages();
    const alreadyStarted = sidebarStarted;
    startVisibleSidebar();
    if ((alreadyStarted || state.route?.name === 'chat') && hasVisibleShoutbox()) void refreshShouts(true);
});
async function init(){paintIcons();try{await loadBootstrap({initial:true});await navigate();}catch(err){$('#view').setAttribute('aria-busy','false');$('#view').innerHTML=`<div class="panel">${empty(tr('ui.page.connect_failed'),err.message,'alert',`<button class="button button-primary" data-action="retry-bootstrap">${tx('ui.common.retry')}</button>`)}</div>`;$('#right-column').innerHTML='';}}
init();

// Appearance changes preview immediately and persist only in this browser.
document.addEventListener('change',event=>{const form=event.target.closest('form[data-form="appearance"]');if(form){const saved=WojtexAppearance.update(form);$('#wx-appearance-status').textContent=tr(saved?'ui.appearance.saved_hint':'ui.appearance.storage_unavailable');}});
})();
