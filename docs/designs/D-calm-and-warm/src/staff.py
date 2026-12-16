from common import *
nav=[("clipboard-list","Aplikimet","Stafi i Qytezës"),("user-check","Prezenca","Instruktori"),("calendar-days","Kalendari i ambienteve","Recepsioni"),("users-round","Fëmijët e mi","Prindi")]
side=f'''<aside><div class="brand"><b>Qyteza e Fëmijëve</b><span>Korçë</span></div><nav aria-label="Ekranet">{"".join(f'<a href="#"{" aria-current=page" if k==0 else ""}>{icon(i,20)}<span><b>{a}</b>{b}</span></a>' for k,(i,a,b) in enumerate(nav))}</nav>
<svg class="town" viewBox="0 0 248 150" aria-hidden="true"><path d="{C(143,72,42)}" fill="var(--kit-g)"/><g transform="translate(162 82) scale(.68)">{palette()}</g><g transform="translate(66 75) scale(.75)">{maths()}</g><g transform="translate(104 62.25) scale(.78)">{guitar()}</g><g transform="translate(28 109) scale(.41)">{ball()}</g></svg>
<div class="user"><span>PD</span>Përdorues demo</div></aside>'''
rows=[("fut","Era Gjoni",5,"Futboll 5–7 vjeç","11 dhjetor, 16:44","Në shqyrtim"),("mat","Iris Pema",10,"Matematikë 8–10 vjeç","11 dhjetor, 20:17","Në shqyrtim"),("pik","Grei Muka",7,"Pikturë 7–9 vjeç","Dje, 20:02","Në shqyrtim"),("mat","Tomas Polena",9,"Matematikë 8–10 vjeç","Sot, 11:25","Dorëzuar"),("pik","Orges Balla",5,"Pikturë 4–6 vjeç","Sot, 15:10","Dorëzuar")]
late=[("mat","Elisa Gjata",10,"Matematikë 8–10 vjeç","10 dhjetor, 18:31","Kërkon plotësim")]
IC={"Në shqyrtim":"search","Dorëzuar":"inbox","Kërkon plotësim":"pen-line"}
def row(r,cur=False):
    c,n,age,g,w,s=r
    return f'''<li><a href="#" class="row"{' aria-current="true"' if cur else ""} style="--g:var(--{c}-g)">{tile(c,44)}<span class="who"><b>{n}</b> {age} vjeç<br>{g}</span><span class="st"><span>{w}</span><span class="status">{icon(IC[s],16,2.25)}{s}</span></span></a></li>'''
seats="".join(f'<i class="{"f" if k<8 else "h" if k<10 else "e"}"></i>' for k in range(14))
facts=[("Kursi dhe grupi","Futboll 5–7 vjeç"),("Tarifa","2 000 lekë"),("Orari","E mërkurë dhe e premte, 17:00–18:00"),("Dorëzuar më","11 dhjetor 2026, ora 16:44"),("Prindi","Besnik Gjoni"),("Telefoni","069 000 00 02")]
tabs=[("Për shqyrtim",6),("Lista e pritjes",6),("Pagesat",4),("Për konfirmim",1),("Të gjitha",23)]
body=f'''<div class="app">{side}<main>
<header><div><h1>Aplikimet</h1></div><div class="tools"><time>E hënë, 14 dhjetor 2026, ora 16:40</time><span class="demo">Të dhëna demo</span></div></header>
<div class="bar"><label class="search">{icon("search",18)}<input placeholder="Fëmija, prindi ose numri" aria-label="Kërko"></label>
<div class="courses" role="group" aria-label="Kursi"><button aria-pressed="true" class="all">Të gjitha kurset</button>{"".join(f'<button aria-pressed="false">{tile(c,32)}{NAMES[c]}</button>' for c in ("pik","kit","mat","fut"))}</div></div>
<div class="tabs" role="tablist">{"".join(f'<button role="tab" aria-selected="{"true" if k==0 else "false"}">{a} <span>{b}</span></button>' for k,(a,b) in enumerate(tabs))}</div>
<div class="split"><section class="list"><h2>Presin stafin <span>5</span></h2><ul>{"".join(row(r,k==0) for k,r in enumerate(rows))}</ul><h2>Presin familjen <span>1</span></h2><ul>{row(late[0])}</ul></section>
<article><div class="hero"><svg viewBox="0 0 100 100" aria-hidden="true">{ball()}</svg>
<h2>Era Gjoni</h2><p>5 vjeç · Aplikimi A-2026-0139</p><span class="status chip">{icon("search",16,2.25)}Në shqyrtim</span></div>
<div class="next"><h3>Hapi i radhës</h3><p>Grupi ka 4 vende të lira dhe askush nuk është në radhë, prandaj aplikimi mund të miratohet për pagesë.</p>
<div class="seats" role="img" aria-label="10 nga 14 vende të zëna, 2 të mbajtura">{seats}<span>10 nga 14 vende të zëna, 2 të mbajtura</span></div>
<div class="acts"><button class="btn p">Mirato për pagesë</button><button class="btn s">Kërko plotësim</button><button class="btn t">Refuzo aplikimin</button></div></div>
<dl>{"".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a,b in facts)}</dl>
<div class="hist"><h3>Historiku</h3><p><time>14 dhjetor 2026, ora 10:05</time><span><b>Filloi shqyrtimi.</b> Stafi i Qytezës</span></p><p><time>11 dhjetor 2026, ora 16:44</time><span><b>Aplikimi u dorëzua.</b> Besnik Gjoni</span></p></div>
</article></div></main></div>'''
css='''
.app{display:grid;grid-template-columns:248px 1fr;height:100vh;min-height:760px;overflow:hidden}
aside{background:var(--tint);display:flex;flex-direction:column;padding:0 12px}
.brand{padding:28px 12px 24px}.brand b{display:block;font-size:23px;line-height:1.1;letter-spacing:-.015em;font-weight:700;color:var(--main)}.brand span{display:block;margin-top:4px;color:var(--ink-2)}
aside nav{display:grid;gap:4px}aside nav a{display:flex;align-items:center;gap:12px;padding:0 12px;height:56px;border-radius:14px;transition:background-color 120ms ease}
aside nav span{font-size:14px;line-height:1.3;color:var(--ink-2)}aside nav b{display:block;font-size:16px;font-weight:600;color:var(--ink)}aside nav .i{color:var(--main)}
aside nav a:hover{background:#d6e7e2}aside nav a[aria-current]{background:var(--main)}aside nav a[aria-current] b,aside nav a[aria-current] .i{color:var(--on-main)}aside nav a[aria-current] span{color:var(--on-main-2)}
.town{display:block;width:224px;margin-top:auto}
.user{display:flex;align-items:center;gap:12px;margin:0 -12px;padding:0 24px;height:68px;font-weight:500;border-top:2px solid var(--main)}.user span{width:36px;height:36px;border-radius:50%;background:var(--sheet);color:var(--main);display:grid;place-items:center;font-size:14px;font-weight:700}
main{padding:28px 32px 0;display:flex;flex-direction:column;min-width:0;height:100vh;overflow:hidden}
header{display:flex;justify-content:space-between;align-items:center}h1{font-size:42px;color:var(--main);font-weight:700;letter-spacing:-.02em;line-height:1}
.tools{display:flex;align-items:center;gap:16px;font-size:15px}.tools time{color:var(--ink-2)}
.bar{display:flex;justify-content:space-between;gap:24px;margin-top:20px}
.search{display:flex;align-items:center;gap:10px;width:300px;height:44px;padding:0 14px;border-radius:12px;background:var(--sheet);box-shadow:inset 0 0 0 1px #78918f}.search .i{color:var(--main)}.search input{border:0;background:none;font:inherit;color:inherit;width:100%;outline:0}.search:focus-within{outline:3px solid var(--main);outline-offset:2px}.search input::placeholder{color:var(--ink-2);opacity:1}
.courses{display:flex;gap:8px}.courses button{display:flex;align-items:center;gap:8px;height:44px;padding:0 14px 0 6px;border-radius:12px;font-weight:500;background:var(--sheet);box-shadow:inset 0 0 0 1px var(--line)}.courses .all{padding:0 16px}.courses [aria-pressed=true]{background:var(--main);color:var(--on-main);box-shadow:none}
.tabs{display:flex;gap:28px;margin:16px -32px 0;padding:0 32px;border-bottom:1px solid var(--line)}.tabs button{height:44px;padding:0;font-weight:500;color:var(--ink-2);position:relative}.tabs span{margin-left:4px}.tabs [aria-selected=true]{color:var(--main);font-weight:700}.tabs [aria-selected=true]::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:4px;border-radius:4px 4px 0 0;background:var(--main)}
.split{flex:1;display:grid;grid-template-columns:minmax(0,456px) minmax(0,1fr);gap:24px;min-height:0;padding-top:20px}
.list{margin-left:-12px}.list h2{font-size:17px;margin:0 12px 8px}.list h2 span{font-weight:400;color:var(--ink-2);margin-left:4px}.list ul{list-style:none;padding:0;margin-bottom:24px;display:grid;gap:4px}
.row{display:flex;align-items:center;gap:14px;height:68px;padding:0 14px 0 12px;border-radius:16px;transition:background-color 120ms ease}
.row:hover{background:var(--tint)}.row[aria-current]{background:var(--g)}
.who{flex:1;min-width:0;color:var(--ink-2);font-size:15px;line-height:1.4}.who b{font-size:17px;font-weight:600;color:var(--ink);margin-right:4px}
.st{text-align:right;font-size:15px;color:var(--ink-2);display:grid;gap:2px;justify-items:end}.row[aria-current] .who,.row[aria-current] .st{color:#3d5658}.row[aria-current] .tile rect{fill:var(--sheet)}
.status{display:inline-flex;align-items:center;gap:6px;font-weight:500;color:var(--ink)}.status .i{color:var(--main)}
article{background:var(--sheet);min-height:0;overflow:hidden;border-radius:20px 20px 0 0;box-shadow:0 0 0 1px var(--line),0 12px 32px -16px rgb(23 52 58/.16)}
.hero{position:relative;height:136px;background:var(--fut-g);padding:24px 28px}.hero>svg{position:absolute;right:32px;bottom:0;width:100px;height:100px}
.hero h2{font-size:30px;font-weight:700}.hero p{margin-top:4px;color:#3d5658}
.hero .chip{position:absolute;left:28px;bottom:18px;color:var(--ink)}
h3{font-size:18px}
.next{padding:22px 28px 24px;border-bottom:1px solid var(--line)}.next p{margin-top:6px;max-width:64ch}
.seats{display:flex;align-items:center;gap:5px;white-space:nowrap;margin:16px 0 20px}.seats i{flex:none;width:16px;height:16px;border-radius:50%}.seats .f{background:var(--fut)}.seats .h{background:var(--fut-g);box-shadow:inset 0 0 0 2.5px var(--fut)}.seats .e{border:1.5px dashed var(--ink-2)}.seats span{margin-left:10px;font-size:15px;color:var(--ink-2)}
.acts{display:flex;gap:10px}.acts .t{padding:0 12px}
dl{display:grid;grid-template-columns:1.2fr 1fr;gap:14px 24px;padding:20px 28px;margin:0;border-bottom:1px solid var(--line)}dt{font-size:14px;color:var(--ink-2)}dd{margin:0;font-weight:500}
.hist{padding:20px 28px}.hist p{display:grid;grid-template-columns:210px 1fr;margin-top:8px;font-size:15px}.hist time,.hist span{color:var(--ink-2)}.hist b{color:var(--ink);font-weight:600}
'''
open("../staff.html","w").write(page("Aplikimet, Qyteza e Fëmijëve",css,body))
