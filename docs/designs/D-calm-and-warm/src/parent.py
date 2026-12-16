from common import *
body=f'''<div class="top"><a href="#">{icon("arrow-left",18,2.25)}Kthehu te paneli</a><span class="demo">Të dhëna demo</span></div>
<main><h1>Fëmijët e mi</h1>
<div class="kids" role="tablist" aria-label="Fëmijët e mi"><button role="tab" aria-selected="true">{tile("pik",44)}<span><b>Ana Hoxha</b>8 vjeç {icon("bell-dot",16,2.25)}</span></button><button role="tab" aria-selected="false">{tile("fut",44)}<span><b>Dion Hoxha</b>5 vjeç</span></button></div>
<h2 class="need">{icon("bell-dot",18,2.25)}Kërkon veprimin tuaj</h2>
<article><div class="pic"><svg viewBox="0 0 100 100" aria-hidden="true">{palette()}</svg><h3>Ofertë:<br>Pikturë<br>7–9 vjeç</h3></div>
<p class="lead">Ka një vend të lirë për fëmijën tuaj.</p>
<dl><div class="w"><dt>Orari</dt><dd>E hënë dhe e enjte, 16:00–17:30</dd></div><div><dt>Vendi</dt><dd>Salla e pikturës</dd></div><div><dt>Tarifa</dt><dd>2 500 lekë</dd></div></dl>
<div class="due">{icon("clock",20,2.25)}<p>Përgjigjuni deri më<b>16 dhjetor 2026, ora 16:40</b></p></div>
<div class="acts"><button class="btn p">Prano ofertën</button><button class="btn t">Refuzo ofertën</button></div></article>
<article><div class="pay"><h3>Pagesa: Matematikë<br>8–10 vjeç</h3><svg viewBox="-3 -2 106 102" aria-hidden="true">{maths()}</svg></div><p class="lead">Paguani në bankë ose me transfertë dhe shënoni referencën.</p><p class="sum">2 000 lekë</p><dl><div><dt>Referenca</dt><dd>P-2026-0136</dd></div><div><dt>Afati i pagesës</dt><dd>16 dhjetor 2026</dd></div></dl><div class="acts" style="padding-bottom:16px"><button class="btn s">Dërgo dokumentin e pagesës</button></div></article></main>'''
css='''
.top{height:48px;background:var(--tint);display:flex;justify-content:space-between;align-items:center;padding:0 16px;font-size:15px;font-weight:500}.top a{display:flex;align-items:center;gap:8px;height:44px;color:var(--main-2)}
main{padding:24px 16px}h1{font-size:34px;font-weight:700;letter-spacing:-.02em;color:var(--main)}
.kids{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:18px 0 24px}.kids button{display:flex;align-items:center;gap:10px;height:64px;padding:0 10px;text-align:left;font-size:15px;line-height:1.3;color:var(--ink-2);border-radius:16px;box-shadow:inset 0 0 0 1px var(--line);background:var(--sheet)}.kids b{display:block;font-size:16px;font-weight:600;color:var(--ink);white-space:nowrap}.kids .i{display:inline-block;vertical-align:-3px;color:var(--main);margin-left:2px}
.kids [aria-selected=true]{box-shadow:inset 0 0 0 2px var(--main)}
.need{display:flex;align-items:center;gap:8px;font-size:18px;margin-bottom:12px}.need .i{color:var(--main)}
article{background:var(--sheet);margin-bottom:16px;border-radius:20px;overflow:hidden;box-shadow:0 0 0 1px var(--line),0 12px 28px -16px rgb(23 52 58/.18)}
.pic{position:relative;height:132px;background:var(--pik-g)}.pic svg{position:absolute;right:24px;bottom:0;width:108px;height:108px}.pic h3{position:absolute;left:20px;bottom:18px;font-size:28px;font-weight:700;line-height:1.08}
.lead{padding:16px 20px 0}
dl{display:grid;grid-template-columns:1fr 1fr;gap:12px 16px;padding:14px 20px 16px;margin:0}.w{grid-column:1/-1}dt{font-size:15px;color:var(--ink-2);line-height:1.3}dd{margin:0;font-weight:600;font-size:17px}
.due{display:flex;gap:12px;align-items:center;margin:0 20px;padding:12px 14px;border-radius:12px;background:var(--tint);font-size:15px;line-height:1.3}.due .i{color:var(--main)}.due b{display:block;font-size:17px;font-weight:600}
.acts{display:grid;gap:2px;padding:16px 20px 10px}.acts .btn{height:50px;font-size:18px}.acts .t{height:46px;font-size:17px}
.pay{position:relative;display:flex;align-items:center;height:84px;background:var(--mat-g);padding-left:20px}.pay svg{position:absolute;right:24px;bottom:0;height:62px}.pay h3{font-size:20px;line-height:1.15}.sum{font-size:28px;font-weight:700;padding:10px 20px 0}
'''
open("../parent.html","w").write(page("Fëmijët e mi, Qyteza e Fëmijëve",css,body))
