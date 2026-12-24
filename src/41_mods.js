
// ===== Mods: named hooks, so that a feature can live in its own file =====
// Mods.add({init(){}, step(d){}, ...}) registers handlers. Every hook and its arguments is listed in TEAM.md.
const Mods={h:{},add(o){for(const k in o)(this.h[k]??=[]).push(o[k])},
  run(k,...a){const l=this.h[k];if(l)for(const f of l)f(...a)},            // tell everyone
  any(k,...a){const l=this.h[k];if(l)for(const f of l)if(f(...a))return true;return false}, // stop at the first one that says "mine"
  html(s,at='beforeend',to=document.body){to.insertAdjacentHTML(at,s)}};
// someone other than Dot talks. The crew module may swap in a nicer display by setting radio.show.
function radio(who,txt,o={}){if(radio.show)return radio.show(who,txt,o);say(`${who}: ${txt}`,o.cls||'talk',o.d||3.6)}
