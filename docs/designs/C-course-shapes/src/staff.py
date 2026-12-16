from common import *
nav=[("clipboard-list","Aplikimet","Stafi i Qytezës"),("user-check","Prezenca","Instruktori"),("calendar-days","Kalendari i ambienteve","Recepsioni"),("users-round","Fëmijët e mi","Prindi")]
side=f'''<aside><div class="brand"><b>Qyteza e Fëmijëve</b><span>Korçë</span></div><nav aria-label="Ekranet">{"".join(f'<a href="#"{" aria-current=page" if k==0 else ""}>{icon(i,20)}<span><b>{a}</b>{b}</span></a>' for k,(i,a,b) in enumerate(nav))}</nav>
<svg class="town" viewBox="0 0 248 232" aria-hidden="true"><path d="{C(150,104,66)}" fill="var(--kit-g)"/><path d="M62 116H176V232H62Z" fill="var(--mat-g)"/><path d="M186 40H248V232H186Z" fill="var(--pik-g)"/>
<g transform="translate(62 112) scale(1.2)">{maths()}</g><path d="M222 150H234V232H220Z" fill="var(--pik)"/><g transform="translate(176 36) scale(1.26)">{palette()}</g><g transform="translate(106 108) scale(1.12)">{guitar()}</g><g transform="translate(-26 152) scale(1.18)">{ball("t")}</g></svg>
<div class="user"><span>PD</span>Përdorues demo</div></aside>'''
rows=[("fut","Era Gjoni",5,"Futboll 5–7 vjeç","11 dhjetor, 16:44","Në shqyrtim"),("mat","Iris Pema",10,"Matematikë 8–10 vjeç","11 dhjetor, 20:17","Në shqyrtim"),("pik","Grei Muka",7,"Pikturë 7–9 vjeç","Dje, 20:02","Në shqyrtim"),("mat","Tomas Polena",9,"Matematikë 8–10 vjeç","Sot, 11:25","Dorëzuar"),("pik","Orges Balla",5,"Pikturë 4–6 vjeç","Sot, 15:10","Dorëzuar")]
late=[("mat","Elisa Gjata",10,"Matematikë 8–10 vjeç","10 dhjetor, 18:31","Kërkon plotësim")]
IC={"Në shqyrtim":"search","Dorëzuar":"inbox","Kërkon plotësim":"pen-line"}
def row(r,cur=False):
    c,n,age,g,w,s=r
    return f'''<li><a href="#" class="row"{' aria-current="true"' if cur else ""} style="--g:var(--{c}-g)">{tile(c,56)}<span class="who"><b>{n}</b> {age} vjeç<br>{g}</span><span class="st"><span>{w}</span><span class="status">{icon(IC[s],16,2.25)}{s}</span></span></a></li>'''
seats="".join(f'<i class="{"f" if k<8 else "h" if k<10 else "e"}"></i>' for k in range(14))
facts=[("Kursi dhe grupi","Futboll 5–7 vjeç"),("Tarifa","2 000 lekë"),("Orari","E mërkurë dhe e premte, 17:00–18:00"),("Dorëzuar më","11 dhjetor 2026, ora 16:44"),("Prindi","Besnik Gjoni"),("Telefoni","069 000 00 02")]
tabs=[("Për shqyrtim",6),("Lista e pritjes",6),("Pagesat",4),("Për konfirmim",1),("Të gjitha",23)]
body=f'''<div class="app">{side}<main>
<header><div><h1>Aplikimet</h1></div><div class="tools"><time>E hënë, 14 dhjetor 2026, ora 16:40</time><span class="demo">Të dhëna demo</span></div></header>
<div class="bar"><label class="search">{icon("search",18)}<input placeholder="Fëmija, prindi ose numri" aria-label="Kërko"></label>
<div class="courses" role="group" aria-label="Kursi"><button aria-pressed="true" class="all">Të gjitha kurset</button>{"".join(f'<button aria-pressed="false">{tile(c,40)}{NAMES[c]}</button>' for c in ("pik","kit","mat","fut"))}</div></div>
<div class="tabs" role="tablist">{"".join(f'<button role="tab" aria-selected="{"true" if k==0 else "false"}">{a} <span>{b}</span></button>' for k,(a,b) in enumerate(tabs))}</div>
<div class="split"><section class="list"><h2>Presin stafin <span>5</span></h2><ul>{"".join(row(r,k==0) for k,r in enumerate(rows))}</ul><h2>Presin familjen <span>1</span></h2><ul>{row(late[0])}</ul></section>
<article><div class="hero"><svg viewBox="0 0 660 168" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><g transform="translate(392 -34) scale(2.72)">{ball("h")}</g></svg>
<h2>Era Gjoni</h2><p>5 vjeç · Aplikimi A-2026-0139</p><span class="status chip">{icon("search",16,2.25)}Në shqyrtim</span></div>
<div class="next"><h3>Hapi i radhës</h3><p>Grupi ka 4 vende të lira dhe askush nuk është në radhë, prandaj aplikimi mund të miratohet për pagesë.</p>
<div class="seats" role="img" aria-label="10 nga 14 vende të zëna, 2 të mbajtura">{seats}<span>10 nga 14 vende të zëna, 2 të mbajtura</span></div>
<div class="acts"><button class="btn p">Mirato për pagesë</button><button class="btn s">Kërko plotësim</button><button class="btn t">Refuzo aplikimin</button></div></div>
<dl>{"".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a,b in facts)}</dl>
<div class="hist"><h3>Historiku</h3><p><time>14 dhjetor 2026, ora 10:05</time><span><b>Filloi shqyrtimi.</b> Stafi i Qytezës</span></p><p><time>11 dhjetor 2026, ora 16:44</time><span><b>Aplikimi u dorëzua.</b> Besnik Gjoni</span></p></div>
</article></div></main></div>'''
css='''
.app{display:grid;grid-template-columns:248px 1fr;height:100vh;min-height:760px;overflow:hidden}
aside{background:var(--ink);color:var(--sheet);display:flex;flex-direction:column}
.brand{padding:26px 20px 24px}.brand b{display:block;font-size:30px;line-height:.95;letter-spacing:-.02em;font-weight:800;font-stretch:84%}.brand span{display:block;margin-top:8px;font-weight:600}
aside nav a{display:flex;align-items:center;gap:14px;padding:0 20px;height:60px;transition:background-color 120ms ease}
aside nav span{font-size:13px;line-height:1.35;color:#d3c8de}aside nav b{display:block;font-size:15px;color:var(--sheet)}
aside nav a:hover{background:#33264b}aside nav a[aria-current]{background:var(--paper);color:var(--ink)}aside nav a[aria-current] b{color:var(--ink);font-weight:800}aside nav a[aria-current] span{color:var(--ink-2)}
.town{display:block;width:248px;height:232px;margin-top:auto}
.user{display:flex;align-items:center;gap:12px;padding:0 20px;height:64px;font-weight:600;background:var(--ink)}.user span{width:36px;height:36px;border-radius:50%;background:var(--paper);color:var(--ink);display:grid;place-items:center;font-size:13px;font-weight:800}
main{padding:24px 32px 0;display:flex;flex-direction:column;min-width:0;height:100vh;overflow:hidden}
header{display:flex;justify-content:space-between;align-items:flex-start}h1{font-size:60px;line-height:.9;font-stretch:84%;letter-spacing:-.025em}
.tools{display:flex;align-items:center;gap:16px;font-size:14px}.tools time{color:var(--ink-2)}
.bar{display:flex;justify-content:space-between;gap:24px;margin-top:20px}
.search{display:flex;align-items:center;gap:10px;width:300px;height:44px;padding:0 14px;background:var(--sheet);box-shadow:inset 0 0 0 2px var(--ink)}.search input{border:0;background:none;font:inherit;color:inherit;width:100%;outline:0}.search:focus-within{outline:3px solid var(--mat);outline-offset:2px}.search input::placeholder{color:var(--ink-2)}
.courses{display:flex;gap:6px}.courses button{display:flex;align-items:center;gap:10px;height:44px;padding:0 14px 0 2px;font-weight:700;background:var(--sheet);box-shadow:inset 0 0 0 2px var(--line)}.courses .all{padding:0 14px}.courses [aria-pressed=true]{background:var(--ink);color:var(--sheet);box-shadow:none}.courses .tile{margin-left:0}
.tabs{display:flex;gap:28px;margin:18px -32px 0;padding:0 32px;border-bottom:2px solid var(--ink)}.tabs button{height:42px;padding:0;font-weight:600;color:var(--ink-2)}.tabs span{margin-left:4px}.tabs [aria-selected=true]{color:var(--ink);font-weight:800;box-shadow:inset 0 -5px 0 var(--ink)}
.split{flex:1;display:grid;grid-template-columns:minmax(0,444px) minmax(0,1fr);gap:28px;min-height:0;padding-top:18px}
.list h2{font-size:16px;letter-spacing:-.01em;margin-bottom:8px}.list h2 span{font-weight:500;color:var(--ink-2);margin-left:4px}.list ul{list-style:none;padding:0;margin-bottom:20px}
.row{display:flex;align-items:center;gap:14px;height:72px;padding:0 14px 0 8px;border-bottom:1px solid var(--line);transition:background-color 120ms ease}
.row:hover{background:var(--sheet)}.row[aria-current]{background:var(--g);border-color:transparent;margin-right:-28px;padding-right:42px}
.who{flex:1;min-width:0;color:var(--ink-2);font-size:14px;line-height:1.45}.who b{font-size:17px;font-weight:800;color:var(--ink);letter-spacing:-.015em;margin-right:4px}
.st{text-align:right;font-size:14px;color:var(--ink-2);display:grid;gap:4px;justify-items:end}.row[aria-current] *{color:var(--ink)}
.status{display:inline-flex;align-items:center;gap:6px;font-weight:700;color:var(--ink)}
article{background:var(--sheet);min-height:0;overflow:hidden}
.hero{position:relative;height:168px;background:var(--fut-g);padding:24px 28px}.hero>svg{position:absolute;inset:0;width:100%;height:100%}.hero>*:not(svg){position:relative}
.hero h2{font-size:46px;font-stretch:84%;letter-spacing:-.025em}.hero p{font-weight:600;margin-top:6px}
.chip{height:32px;padding:0 12px 0 10px;background:var(--sheet);margin-top:14px}
h3{font-size:18px;letter-spacing:-.015em}
.next{padding:20px 28px 22px;border-bottom:2px solid var(--ink)}.next p{font-size:16px;margin-top:6px;max-width:62ch}
.seats{display:flex;align-items:center;gap:4px;white-space:nowrap;margin:16px 0 18px}.seats i{flex:none;width:19px;height:19px;border-radius:50%}.seats .f{background:var(--fut)}.seats .h{background:var(--fut-g);box-shadow:inset 0 0 0 3px var(--fut)}.seats .e{border:2px dashed var(--ink-2)}.seats span{margin-left:10px;font-size:14px;font-weight:600}
.acts{display:flex;gap:10px}.acts .t{padding:0 12px}
dl{display:grid;grid-template-columns:1.2fr 1fr;gap:12px 24px;padding:20px 28px;margin:0;border-bottom:1px solid var(--line)}dt{font-size:13px;color:var(--ink-2)}dd{margin:0;font-weight:600}
.hist{padding:18px 28px}.hist p{display:grid;grid-template-columns:210px 1fr;margin-top:8px;font-size:14px}.hist time{color:var(--ink-2)}.hist span{color:var(--ink-2)}.hist b{color:var(--ink)}
'''
open("../staff.html","w").write(page("Aplikimet, Qyteza e Fëmijëve",css,body))
