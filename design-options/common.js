// Sample data shared by the three mock-ups.
const SERVERS=[
 {n:"web-prod-01",ip:"203.0.113.10",on:true,cpu:64,ram:71,os:"Ubuntu"},
 {n:"db-main",ip:"203.0.113.11",on:true,cpu:37,ram:58,os:"Debian"},
 {n:"staging",ip:"203.0.113.24",on:true,cpu:19,ram:34,os:"Ubuntu"},
 {n:"backup-node",ip:"203.0.113.40",on:false,cpu:0,ram:0,os:"AlmaLinux"}];
const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
document.querySelectorAll("[data-n]").forEach(el=>{const end=+el.dataset.n,t0=performance.now();
 if(still){el.textContent=end.toLocaleString("en-US");return}
 (function f(t){const k=Math.max(0,Math.min((t-t0)/1300,1));el.textContent=Math.round(end*(1-(1-k)**4)).toLocaleString("en-US");if(k<1)requestAnimationFrame(f)})(t0)});
const page=location.pathname.split("/").pop();
document.body.insertAdjacentHTML("beforeend",'<div class="pick">'+[["a-orbit.html","A · Orbit"],["b-glass.html","B · Glass"],["c-bold.html","C · Bold"]].map(([h,l])=>`<a href="${h}" class="${h===page?"on":""}">${l}</a>`).join("")+'</div>');
