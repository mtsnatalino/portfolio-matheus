import { I18N } from './i18n.js';
import { renderProfile } from './profile.js';
import { PROFILE } from './config.js';
/* ---------- Idioma (traduções em js/i18n.js) ---------- */
function applyLang(lang) {
  if (!I18N[lang]) lang = 'pt';
  document.documentElement.lang = { pt: 'pt-BR', en: 'en', es: 'es' }[lang];
  const t = I18N[lang];
  renderProfile(lang);
  document.title = `${PROFILE.name} | Cloud & Amazon Connect`;
  document.querySelector('meta[name="description"]').content = `${PROFILE.name} — ${PROFILE.title}`;
  document.querySelector('.theme-toggle').setAttribute('aria-label', lang === 'pt' ? 'Alternar tema claro/escuro' : 'Toggle light/dark theme');
  document.querySelector('.lang').setAttribute('aria-label',lang === 'pt' ? 'Idioma' : 'Language');
  document.querySelectorAll('[data-lang]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.lang===lang)));
  document.querySelector('.role').innerHTML = '<span>CLOUD &</span><span>TECHNOLOGY</span>';
  document.querySelectorAll('[data-i18n]').forEach((el) => { if (t[el.dataset.i18n] != null) el.textContent = t[el.dataset.i18n]; });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => { if (t[el.dataset.i18nHtml] != null) el.innerHTML = t[el.dataset.i18nHtml]; });
  // Avisa sections.js para refazer o texto do 'Sobre mim' palavra por palavra
  window.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
  document.querySelectorAll('[data-lang]').forEach((b) => b.classList.toggle('active', b.dataset.lang === lang));
  try { localStorage.setItem('lang', lang); } catch {}
}

// Troca com cortina: sobe cobrindo a tela com a sigla, troca os textos e sai por cima
const curtain = document.querySelector('.lang-curtain');
let switching = false;
function setLang(lang) {
  if (switching || document.documentElement.lang.startsWith(lang)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return applyLang(lang);
  switching = true;
  curtain.querySelector('span').textContent = lang.toUpperCase();
  curtain.classList.remove('leave');
  void curtain.offsetWidth;
  curtain.classList.add('enter');
  setTimeout(() => {
    applyLang(lang);
    curtain.classList.replace('enter', 'leave');
    setTimeout(() => { curtain.classList.remove('leave'); switching = false; }, 600);
  }, 850);
}
document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
try { applyLang(localStorage.getItem('lang') || 'pt'); } catch { applyLang('pt'); }

/* ---------- Tema ---------- */
const themeBtn = document.querySelector('.theme-toggle');
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('theme', theme); } catch {}
}
themeBtn.addEventListener('click', () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
try { setTheme(localStorage.getItem('theme') || 'dark'); } catch { setTheme('dark'); }
