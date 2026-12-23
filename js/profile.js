import { TECHNOLOGY_ICONS } from './technologyIcons.js';
import { PROFILE as P } from './config.js';
export const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const e = escapeHTML;
export function safeURL(value, { image = false } = {}) {
  if (!value || /[\u0000-\u0020]/.test(value)) return '';
  if (/^https:\/\//i.test(value)) return value;
  if (image && /^(assets|models)\/[\w./-]+$/.test(value) && !value.includes('..')) return value;
  return '';
}
const external = (url, text) => safeURL(url) ? `<a href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(text)}</a>` : '';
function badgeContour(image) {
  const shape=image.includes('cloud-practitioner')?'polygon points="50,1 93,25 93,75 50,99 7,75 7,25"':image.includes('connect-')?'polygon points="12,10 88,10 88,77 50,90 12,77"':image.includes('aws-restart')?'polygon points="12,10 88,10 88,77 50,90 12,77"':'rect x="0.8" y="36" width="98.4" height="28" rx="3"';
  return `<svg class="badge-contour" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><${shape} class="badge-contour-base"/><${shape} class="badge-contour-trail" pathLength="100"/><${shape} class="badge-contour-light" pathLength="100"/></svg>`;
}
export function renderProfile(lang = 'pt') {
  const t = value => typeof value === 'object' ? value[lang] : value;
  const label = (pt,en) => lang === 'pt' ? pt : en;
  const set = (id,html) => { const el=document.getElementById(id); if(el) el.innerHTML=html; };
  const [first,...last]=P.name.split(' ');
  if(typeof document!=='undefined') {document.querySelector('.name-first').textContent=first;document.querySelector('.name-last').textContent=last.join(' ');document.querySelector('.logo').textContent=first.toUpperCase();}
  const techTags = list => `<ul class="skill-tags project-tech-tags">${list.map(name=>`<li>${TECHNOLOGY_ICONS[name]?`<img src="assets/matheus/technologies/${TECHNOLOGY_ICONS[name]}.svg" alt="" width="20" height="20" loading="lazy" decoding="async" />`:''}<span>${e(name)}</span></li>`).join('')}</ul>`;
  const tags = list => `<ul class="skill-tags">${list.map(x=>`<li>${e(x)}</li>`).join('')}</ul>`;
  // Preserve the original accordion nodes and listeners across language changes.
  const services = document.getElementById('services-content');
  if (services && !services.children.length) services.innerHTML=P.services.map((_,i)=>`<article class="svc ${i===0?'open':''}"><i class="corner tl"></i><i class="corner tr"></i><i class="corner bl"></i><i class="corner br"></i><button class="svc-head" aria-expanded="${i===0}"><h3></h3><span class="chev" aria-hidden="true"></span></button><div class="svc-body"><div><p></p><ul class="tags"></ul></div></div></article>`).join('');
  services?.querySelectorAll('.svc').forEach((el,i)=>{const s=P.services[i];el.querySelector('h3').textContent=t(s.title);el.querySelector('p').textContent=t(s.description);el.querySelector('ul').innerHTML=s.skills.map(x=>`<li>${e(x)}</li>`).join('');});
  function timeline(items) { return '<span class="timeline-line"><span class="timeline-dot"></span></span>'+items.map(item=>`<article class="job"><div class="job-role"><h3>${e(t(item.role))}</h3><p class="job-org">${e(item.company)}</p></div><p class="job-years">${item.period?e(t(item.period)):''}</p><p class="job-desc">${e(t(item.description))}</p></article>`).join(''); }
  // sections.js holds references to these elements; update text in place later.
  for(const [id,items] of [['career-content',P.experience],['education-content',P.education]]) {
    const parent=document.getElementById(id);
    if(parent && !parent.children.length) parent.innerHTML=timeline(items);
    parent?.querySelectorAll('.job').forEach((el,i)=>{const item=items[i];el.querySelector('h3').textContent=t(item.role);el.querySelector('.job-desc').textContent=t(item.description);el.querySelector('.job-years').textContent=item.period?t(item.period):'';});
  }
  set('credentials-content',P.credentials.map(c=>`<article class="credential"><div class="credential-mark ${safeURL(c.image,{image:true})?'has-badge':''}">${safeURL(c.image,{image:true})?`<img src="${e(c.image)}" alt="${e(c.name)}" loading="lazy" decoding="async" width="180" height="180" />${badgeContour(c.image)}`:'<span aria-hidden="true">CD</span>'}</div><p class="eyebrow">${c.kind==='certification'?label('Certificação profissional','Professional certification'):c.kind==='badge'?label('Badge de treinamento','Training badge'):label('Formação','Training program')}</p><h3>${e(c.name)}</h3>${external(c.url,label('Validar credencial','Verify credential'))}</article>`).join(''));
  let more=document.getElementById('credentials-more');
  if(!more){more=document.createElement('div');more.id='credentials-more';more.className='credentials-more';document.getElementById('credentials-content')?.after(more);}
  more.innerHTML=external(P.certificationsURL,label('Ver todas as certificações','View all certifications'));
  const projects=document.getElementById('projects-content');
  if(projects && !projects.children.length) projects.innerHTML=P.projects.map(p=>`<article class="pcard featured" data-project="${e(p.id)}"><div class="project-cover">${safeURL(p.cover,{image:true})?`<img src="${e(p.cover)}" alt="${e(t(p.title))}" loading="lazy" decoding="async" width="640" height="400" />`:''}</div><p class="pnum"></p><h3></h3><p class="pcat"></p><p class="pdesc"></p>${techTags(p.tech)}<a class="project-open" href="#detail-${e(p.id)}"></a></article>`).join('');
  projects?.querySelectorAll('.pcard').forEach((el,i)=>{const p=P.projects[i];el.querySelector('.pnum').textContent=p.environment==='analytics'?label('Projeto de portfólio · Data Analytics','Portfolio project · Data Analytics'):label('Projeto prático · Laboratório','Hands-on project · Laboratory');el.querySelector('h3').textContent=t(p.title);el.querySelector('.pcat').textContent=t(p.category);el.querySelector('.pdesc').textContent=t(p.description);el.querySelector('.project-open').textContent=label('Explorar arquitetura e detalhes','Explore architecture and details');});
  const renderProjectMedia = p => {
    const imgs = (p.images || []).filter(item => safeURL(item.src, { image: true }));
    const videoSrc = safeURL(p.localVideo, { image: true });
    if (!imgs.length && !videoSrc) return '';
    const hasBoth = imgs.length && videoSrc;
    const tabs = hasBoth
      ? `<div class="media-tabs" role="tablist" aria-label="${label('Mídia do projeto', 'Project media')}"><button type="button" class="media-tab active" role="tab" aria-selected="true" data-media-target="gallery">${label(`Galeria do projeto (${imgs.length})`, `Project gallery (${imgs.length})`)}</button><button type="button" class="media-tab" role="tab" aria-selected="false" data-media-target="video">${label('Assistir vídeo demo', 'Watch demo video')}</button></div>`
      : `<h3>${imgs.length ? label('Galeria do projeto', 'Project gallery') : label('Vídeo do projeto', 'Project video')}</h3>`;
    const galleryPanel = imgs.length
      ? `<div class="media-panel" data-media-panel="gallery"><div class="project-gallery">${imgs.map(item => { const cap = t(item.caption); return `<button type="button" class="gallery-item" data-gallery-src="${e(item.src)}" data-caption="${e(cap)}"><img src="${e(item.src)}" alt="${e(cap)}" width="640" height="400" loading="lazy" decoding="async" /><span class="gallery-caption">${e(cap)}</span></button>`; }).join('')}</div></div>`
      : '';
    const videoPanel = videoSrc
      ? `<div class="media-panel" data-media-panel="video" ${imgs.length ? 'hidden' : ''}><div class="project-video-wrap"><video class="project-video" controls preload="none" playsinline ${safeURL(p.cover, { image: true }) ? `poster="${e(p.cover)}"` : ''}><source src="${e(videoSrc)}" type="video/mp4" /></video></div></div>`
      : '';
    return `<div class="project-media">${tabs}${galleryPanel}${videoPanel}</div>`;
  };
  set('project-details',`<p class="lab-note">${label('Projetos práticos de portfólio em cloud e análise de dados. As soluções AWS foram desenvolvidas e testadas em laboratório; seus indicadores são de testes, sem resultados comerciais ou de produção.','Hands-on portfolio projects in cloud and data analytics. AWS solutions were built and tested in a laboratory; their metrics are test results, not commercial or production outcomes.')}</p>`+P.projects.map(p=>`<article class="project-detail" id="detail-${e(p.id)}"><div class="detail-heading"><p class="eyebrow">${e(t(p.category))}</p><h2>${e(t(p.title))}</h2><p>${e(t(p.description))}</p></div><h3>${label('Fluxo da solução','Solution flow')}</h3><ol class="architecture-flow">${p.steps.map(x=>`<li>${e(x)}</li>`).join('')}</ol><ul class="feature-list">${t(p.features).map(x=>`<li>${e(x)}</li>`).join('')}</ul><p class="lab-result">${e(t(p.results))}</p>${renderProjectMedia(p)}${techTags(p.tech)}<div class="plinks">${external(p.github,'GitHub')}${external(p.demo,label('Acessar site do projeto','Visit project website'))}</div><div class="project-publication">${external(p.linkedin,label('Ver projeto no LinkedIn','View project on LinkedIn'))}${external(p.video,label('Ver vídeo do projeto','Watch project video'))}</div></article>`).join(''));
  set('articles-content',(P.articles||[]).map(a=>`<article class="article-card"><p class="eyebrow article-meta">${e(a.platform)} · ${e(t(a.date))}</p><h3>${e(t(a.title))}</h3><p class="article-summary">${e(t(a.summary))}</p>${tags(a.tags||[])}<div class="article-actions">${external(a.url,label('Ler artigo completo','Read full article'))}</div></article>`).join(''));
  set('articles-more',external(P.contact.builderCenter,label('Ver perfil no AWS Builder Center','View AWS Builder Center profile')));
  set('skills-content',P.skills.map(s=>`<div class="tech-group"><h3>${e(t(s.title))}</h3>${tags(s.items)}</div>`).join(''));
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(P.contact.email) ? P.contact.email : '';
  document.querySelectorAll('[data-email]').forEach(a=>{a.hidden=!email;a.textContent=email;a.href=email?`mailto:${email}`:'#contato';});
  const contactLinks=[external(P.contact.linkedin,'LinkedIn'),external(P.contact.github,'GitHub'),external(P.contact.builderCenter,'AWS Builder Center'),email?`<a href="mailto:${e(email)}">${e(email)}</a>`:'',safeURL(P.contact.resume,{image:true})||safeURL(P.contact.resume)?`<a href="${e(P.contact.resume)}" download>${label('Download do currículo','Download résumé')}</a>`:''].filter(Boolean).join('');
  set('contact-content',`<div class="contact-col"><h4>${label('Localização','Location')}</h4><p class="contact-value">${e(P.location)}</p><p class="contact-profession">${e(P.title)}</p></div><div class="contact-col contact-links"><h4>${label('Contato','Contact')}</h4>${contactLinks||`<p class="contact-pending">${label('LinkedIn, GitHub, e-mail e currículo serão disponibilizados em breve.','LinkedIn, GitHub, email and résumé will be available soon.')}</p>`}</div><div class="contact-col signature"><p class="sig-by">${label('Portfólio de','Portfolio of')}</p><p class="sig-name">${e(first)}</p><p class="copy">© ${new Date().getFullYear()} ${e(P.name)}</p></div>`);
}
if(typeof document!=='undefined') {
  document.addEventListener('click',event=>{
    const tab=event.target.closest('.media-tab');
    if(tab){
      const wrap=tab.closest('.project-media');
      const target=tab.dataset.mediaTarget;
      wrap?.querySelectorAll('.media-tab').forEach(btn=>{const active=btn===tab;btn.classList.toggle('active',active);btn.setAttribute('aria-selected',String(active));});
      wrap?.querySelectorAll('.media-panel').forEach(panel=>{const show=panel.dataset.mediaPanel===target;panel.hidden=!show;const vid=panel.querySelector('video');if(vid){if(show && vid.preload==='none'){vid.preload='metadata';vid.load();}else if(!show){vid.pause();}}});
      return;
    }
    const button=event.target.closest('.gallery-item');const dialog=document.getElementById('gallery-dialog');
    if(button && dialog){const image=dialog.querySelector('img');image.src=button.dataset.gallerySrc;image.alt=button.dataset.caption;dialog.querySelector('p').textContent=button.dataset.caption;dialog.showModal();}
    if(event.target.closest('.gallery-close') || event.target===dialog) dialog?.close();
  });
}
