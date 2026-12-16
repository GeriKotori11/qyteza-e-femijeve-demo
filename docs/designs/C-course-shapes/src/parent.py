from common import *
from common import _n
def avatar(c,ini):
    # the child's initials sit on the symbol of the course
    spot=dict(pik=(57,55,"var(--sheet)"),fut=(50,52,"var(--ink)"))[c]
    g=dict(pik=lambda:f'<mask id="m{nid()}" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><path d="{C(50,50,50)}" fill="#fff"/><path d="{C(14.6,85.4,25)}" fill="#000"/></mask><path d="{C(50,50,50)}" fill="var(--pik)" mask="url(#m{_n[0]})"/><path d="{C(44,16,9)}{C(76,24,9)}{C(16,38,9)}" fill="var(--pik-g)"/>',
           fut=lambda:f'<path d="{C(50,50,50)}" fill="var(--fut)"/><path d="{poly(50,52,38,5,-math.pi/2)}" fill="var(--fut-g)"/>')[c]()
    return f'<svg class="tile" width="58" height="58" viewBox="-8 -8 116 116" aria-hidden="true"><rect x="-8" y="-8" width="116" height="116" fill="var(--{c}-g)"/>{g}<text x="{spot[0]}" y="{spot[1]+10}" text-anchor="middle" font-size="31" font-weight="800" fill="{spot[2]}">{ini}</text></svg>'
body=f'''<div class="top"><a href="#">{icon("arrow-left",18,2.25)}Kthehu te paneli</a><span>Të dhëna demo</span></div>
<main><h1>Fëmijët e mi</h1>
<div class="kids" role="tablist" aria-label="Fëmijët e mi"><button role="tab" aria-selected="true">{avatar("pik","AH")}<span><b>Ana Hoxha</b>8 vjeç {icon("bell-dot",16,2.25)}</span></button><button role="tab" aria-selected="false">{avatar("fut","DH")}<span><b>Dion Hoxha</b>5 vjeç</span></button></div>
<h2 class="need">{icon("bell-dot",18,2.25)}Kërkon veprimin tuaj</h2>
<article><div class="pic"><svg viewBox="0 0 358 176" aria-hidden="true"><g transform="translate(168 -42) scale(2.5)">{palette()}</g></svg><h3>Ofertë:<br>Pikturë<br>7–9 vjeç</h3></div>
<p class="lead">Ka një vend të lirë për fëmijën tuaj.</p>
<dl><div class="w"><dt>Orari</dt><dd>E hënë dhe e enjte, 16:00–17:30</dd></div><div><dt>Vendi</dt><dd>Salla e pikturës</dd></div><div><dt>Tarifa</dt><dd>2 500 lekë</dd></div></dl>
<div class="due">{icon("clock",20,2.25)}<p>Përgjigjuni deri më<b>16 dhjetor 2026, ora 16:40</b></p></div>
<div class="acts"><button class="btn p">Prano ofertën</button><button class="btn t">Refuzo ofertën</button></div></article>
<article><div class="pay"><h3>Pagesa: Matematikë<br>8–10 vjeç</h3>{tile("mat",72)}</div><p class="lead">Paguani në bankë ose me transfertë dhe shënoni referencën.</p><p class="sum">2 000 lekë</p><dl><div><dt>Referenca</dt><dd>P-2026-0136</dd></div><div><dt>Afati i pagesës</dt><dd>16 dhjetor 2026</dd></div></dl><div class="acts" style="padding-bottom:16px"><button class="btn s">Dërgo dokumentin e pagesës</button></div></article></main>'''
css='''
body{font-size:16px}
.top{height:44px;background:var(--ink);color:var(--sheet);display:flex;justify-content:space-between;align-items:center;padding:0 16px;font-size:14px;font-weight:600}.top a{display:flex;align-items:center;gap:8px;height:44px}
main{padding:20px 16px 24px}h1{font-size:44px;line-height:.95;font-stretch:84%;letter-spacing:-.025em}
.kids{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:16px 0 18px}.kids button{display:flex;align-items:center;gap:10px;height:64px;padding:3px;text-align:left;font-size:14px;color:var(--ink-2);box-shadow:inset 0 0 0 2px var(--line)}.kids b{display:block;font-size:15px;line-height:1.25;font-weight:800;letter-spacing:-.02em;color:var(--ink);white-space:nowrap}.kids .i{display:inline-block;vertical-align:-3px;color:var(--ink);margin-left:2px}
.kids [aria-selected=true]{background:var(--sheet);box-shadow:inset 0 0 0 3px var(--ink)}
.need{display:flex;align-items:center;gap:8px;font-size:17px;letter-spacing:-.015em;margin-bottom:10px}
article{background:var(--sheet);margin-bottom:12px}
.pic{position:relative;height:176px;background:var(--pik-g);overflow:hidden}.pic svg{position:absolute;inset:0;width:100%;height:100%}.pic h3{position:absolute;left:16px;bottom:16px;font-size:38px;line-height:.95;font-stretch:84%;letter-spacing:-.02em}
.lead{padding:14px 16px 0;font-weight:500}
dl{display:grid;grid-template-columns:1fr 1fr;gap:10px 16px;padding:12px 16px 14px;margin:0}.w{grid-column:1/-1}dt{font-size:14px;color:var(--ink-2);line-height:1.3}dd{margin:0;font-weight:700}
.due{display:flex;gap:12px;align-items:center;margin:0 16px;padding:12px 0;border-top:2px solid var(--ink);font-size:14px}.due b{display:block;font-size:17px;font-weight:800;letter-spacing:-.015em;line-height:1.2}
.acts{display:grid;padding:2px 16px 8px}.acts .btn{height:50px;font-size:17px}.acts .t{height:46px;font-size:16px}
.pay{display:flex;justify-content:space-between;align-items:center;background:var(--mat-g);padding-left:16px}.sum{font-size:38px;font-weight:800;font-stretch:84%;letter-spacing:-.02em;line-height:1;padding:12px 16px 0}.pay h3{font-size:20px;letter-spacing:-.02em;line-height:1.05}
'''
open("../parent.html","w").write(page("Fëmijët e mi, Qyteza e Fëmijëve",css,body))
