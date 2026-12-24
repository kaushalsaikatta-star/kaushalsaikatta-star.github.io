'use strict';
const buttons = [...document.querySelectorAll('.games button')];
const points = [...document.querySelectorAll('.dots circle')];
const svg = document.querySelector('.chart svg');
// Keep data points circular as the plot fits the available width.
new ResizeObserver(([entry]) => {
  const width = entry.contentRect.width;
  if (!width) return;
  const scale = 604 / width;
  points.forEach(dot => {
    const cx = Number(dot.getAttribute('cx'));
    dot.setAttribute('transform', 'matrix('+scale+' 0 0 1 '+(cx*(1-scale))+' 0)');
  });
}).observe(svg);
const write = (id,value) => document.getElementById(id).textContent = value;
function show(index){
  const {matches,total,accuracy} = buttons[index].dataset;
  buttons.forEach((b,i) => {
    b.setAttribute('aria-pressed',String(i===index));
    points[i].classList.toggle('current',i===index);
  });
  write('game','Game '+(index+1));
  write('count',matches+' of '+total+' moves matched');
  write('match',(100*matches/total).toFixed(1)+'%');
  write('accuracy',accuracy+'%');
}
buttons.forEach((b,i)=>{
  b.addEventListener('click',()=>show(i));
  b.addEventListener('keydown',e=>{
    if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
    const next=(i+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;
    buttons[next].focus();
    show(next);
  });
});
svg.addEventListener('click',e=>{
  const box=svg.getBoundingClientRect();
  show(Math.min(9,Math.max(0,Math.round(((e.clientX-box.left)*604/box.width-14)/64))));
});
show(0);
