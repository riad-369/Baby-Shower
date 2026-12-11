window.G=(()=>{
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const load=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const shuffle=a=>{a=a.slice();for(let j=a.length-1;j>0;j--){const r=Math.floor(Math.random()*(j+1));[a[j],a[r]]=[a[r],a[j]]}return a};

// bunting across the top
document.body.insertAdjacentHTML("afterbegin",`<svg class="bunt" aria-hidden="true"><defs><pattern id="fl" width="150" height="46" patternUnits="userSpaceOnUse"><path d="M0 5 Q75 17 150 5" stroke="#8a9bc4" stroke-width="2" fill="none"/><path d="M8 8 L44 11 L25 40Z" fill="#ff8db4"/><path d="M57 11 L93 11 L75 42Z" fill="#ffffff"/><path d="M106 11 L142 8 L125 40Z" fill="#ffd66b"/></pattern></defs><rect width="100%" height="46" fill="url(#fl)"/></svg>`);

// two-click confirm for destructive buttons
function arm(btn,fn,msg="Click again to confirm"){
  const label=btn.textContent;let t=0;
  btn.addEventListener("click",()=>{
    if(t){clearTimeout(t);t=0;btn.textContent=label;fn();return}
    btn.textContent=msg;t=setTimeout(()=>{t=0;btn.textContent=label},3000);
  });
}

// team scoreboard: S.teams=[{n,s}]
function teams(box,S,persist,onChange){
  const add=document.createElement("button");add.className="sec";add.textContent="Add a team";add.style.marginTop="12px";
  const grid=document.createElement("div");grid.className="teams";box.append(grid,add);
  function render(){
    grid.innerHTML=S.teams.map((t,i)=>`<div class="team"><input data-i="${i}" value="${esc(t.n)}" aria-label="Team name"><b class="score">${t.s}</b><div class="adj"><button data-a="-1" data-i="${i}">−1</button><button data-a="1" data-i="${i}">+1</button>${S.teams.length>1?`<button class="rm" data-r="${i}">Remove</button>`:""}</div></div>`).join("");
    add.hidden=S.teams.length>=6;
  }
  grid.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
    if(b.dataset.a)S.teams[+b.dataset.i].s+=+b.dataset.a;
    if(b.dataset.r)S.teams.splice(+b.dataset.r,1);
    persist();render();onChange&&onChange()});
  grid.addEventListener("input",e=>{const i=e.target.dataset.i;if(i!=null){S.teams[+i].n=e.target.value;persist();onChange&&onChange()}});
  add.addEventListener("click",()=>{S.teams.push({n:"Team "+(S.teams.length+1),s:0});persist();render();onChange&&onChange()});
  render();return render;
}
const defTeams=()=>{const o=load("baby-emoji-v2",null);return o&&Array.isArray(o.teams)?o.teams.map(t=>({n:t.n,s:0})):[{n:"Team Mom",s:0},{n:"Team Dad",s:0}]};

// countdown: els {clock,bar,btn,sel}
function timer(el,onEnd){
  let left=0,tick=0,done=false;const total=()=>+el.sel.value;
  function draw(){el.clock.textContent=tick||left?left:total();el.clock.className="clock"+(done?" out":left&&left<=5?" low":"");
    el.bar.style.width=(tick||left||done?left/total()*100:100)+"%";el.btn.textContent=tick?"Pause":left?"Resume":"Start timer"}
  function stop(){clearInterval(tick);tick=0}
  function reset(){stop();left=0;done=false;draw()}
  el.btn.addEventListener("click",()=>{if(tick){stop();draw();return}if(done)reset();if(!left)left=total();
    tick=setInterval(()=>{left--;if(left<=0){left=0;stop();done=true;onEnd&&onEnd()}draw()},1000);draw()});
  el.sel.addEventListener("change",reset);draw();
  return{reset,stop};
}
return{$,esc,load,save,shuffle,arm,teams,defTeams,timer};
})();
