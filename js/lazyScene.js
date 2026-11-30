export function lazyScene(target, load) {
  if (!target) return;
  let started=false;
  const observer=new IntersectionObserver(entries=>{
    if(started || !entries.some(entry=>entry.isIntersecting))return;
    started=true;observer.disconnect();
    Promise.resolve().then(load).catch(error=>console.warn('Cena 3D indisponível:',error));
  },{rootMargin:'400px 0px'});
  observer.observe(target);
}
