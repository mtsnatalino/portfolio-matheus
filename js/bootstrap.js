import './ui.js';
import './sections.js';
requestAnimationFrame(() => document.body.classList.add('ready'));
import('./main.js').catch(error => {document.body.classList.add('ready','no-webgl'); console.warn('3D indisponível; conteúdo preservado.', error);});
