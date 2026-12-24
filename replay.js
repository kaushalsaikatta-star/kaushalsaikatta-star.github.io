'use strict';
(() => {
  const figure = document.querySelector('.replay');
  const board = figure.querySelector('.board');
  const layer = board.querySelector('.position');
  const men = layer.querySelector('.men');
  const from = layer.querySelector('.origin');
  const to = layer.querySelector('.target');
  const caption = figure.querySelector('.notation');
  const controls = figure.querySelector('.transport');
  const toggle = controls.querySelector('.toggle');
  const back = controls.querySelector('.back');
  const next = controls.querySelector('.next');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const moves = figure.dataset.line.split(' ').map(entry => {
    const [uci,san] = entry.split(':');
    const rank = uci[1];
    const shifts = [[uci.slice(0,2),uci.slice(2)]];
    if (san === 'O-O') shifts.push(['h'+rank,'f'+rank]);
    return {san, shifts};
  });

  // The HTML starts at 3. Bb5, so the board is useful even without JavaScript.
  let index = 5;
  let playing = !reduced.matches;
  let visible = false;
  let timer;
  const positions = new Map([...men.children].map(el=>[el.dataset.square,el]));
  const xy = sq => [(sq.charCodeAt(0)-97)*48,(8-Number(sq[1]))*48];
  function place(el,sq) {
    const [x,y] = xy(sq);
    el.setAttribute('transform','translate('+x+' '+y+')');
  }
  function shift(move,reverse,animate) {
    for (const pair of move.shifts) {
      const [start,end] = reverse ? [pair[1],pair[0]] : pair;
      const el = positions.get(start);
      const [x,y] = xy(start);
      const [tx,ty] = xy(end);
      el.getAnimations().forEach(a=>a.cancel());
      positions.delete(start);
      positions.set(end,el);
      men.append(el);
      el.dataset.square = end;
      place(el,end);
      if (animate && !reduced.matches) {
        el.animate([
          {transform:'translate('+x+'px,'+y+'px)'},
          {transform:'translate('+tx+'px,'+ty+'px)'}
        ],{duration:400,easing:'cubic-bezier(.24,.7,.27,1)'});
      }
    }
  }
  function describe() {
    let notation='Start';
    from.toggleAttribute('hidden',!index);
    to.toggleAttribute('hidden',!index);
    if(index) {
      const move=moves[index-1];
      const [start,end]=move.shifts[0];
      place(from,start);
      place(to,end);
      notation=Math.ceil(index/2)+(index%2?'. ':'… ')+move.san;
    }
    caption.textContent=notation;
    board.setAttribute('aria-label',index?'Ruy Lopez after '+notation:'Ruy Lopez starting position');
    back.disabled=index===0;
    next.disabled=index===moves.length;
  }
  function step(direction) {
    if(direction>0 && index<moves.length) shift(moves[index++],false,true);
    else if(direction<0 && index>0) shift(moves[--index],true,true);
    describe();
  }
  function restart() {
    // Crossfade the final position into the next replay, never fly pieces backwards.
    if (!reduced.matches) {
      const old = layer.cloneNode(true);
      old.setAttribute('aria-hidden','true');
      board.append(old);
      old.animate([{opacity:1},{opacity:0}],{duration:430,fill:'forwards'}).finished.then(()=>old.remove());
      layer.animate([{opacity:0},{opacity:1}],{duration:430});
    }
    while(index) shift(moves[--index],true,false);
    describe();
  }
  function schedule() {
    clearTimeout(timer);
    if (!playing || !visible || document.hidden) return;
    timer = setTimeout(()=>{
      if(index===moves.length) restart();
      else step(1);
      schedule();
    }, index===moves.length ? 3300 : index===5 ? 2900 : 1950);
  }
  function run(on) {
    playing=on;
    const name=on?'Pause replay':'Play replay';
    toggle.setAttribute('aria-label',name);
    toggle.title=name;
    toggle.classList.toggle('playing',on);
    caption.setAttribute('aria-live',on?'off':'polite');
    schedule();
  }
  function manual(dir) {
    run(false);
    step(dir);
  }
  back.addEventListener('click',()=>manual(-1));
  next.addEventListener('click',()=>manual(1));
  toggle.addEventListener('click',()=>{
    if(!playing && index===moves.length) restart();
    run(!playing);
  });
  controls.addEventListener('keydown',e=>{
    if (e.key!=='ArrowRight' && e.key!=='ArrowLeft') return;
    e.preventDefault();
    manual(e.key==='ArrowRight'?1:-1);
  });
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting && entry.intersectionRatio>=.2;
    schedule();
  },{threshold:[0,.2]}).observe(board);
  document.addEventListener('visibilitychange',schedule);
  reduced.addEventListener('change',()=>{ if(reduced.matches) run(false); });
  describe();
  run(playing);
  controls.hidden=false;
})();
