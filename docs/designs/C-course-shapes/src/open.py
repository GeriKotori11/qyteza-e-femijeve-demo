from common import *
W=692
scene=f'''<svg class="scene" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<path d="{C(862,262,250)}" fill="var(--kit-g)"/>
<path d="M1034 0H1440V{W}H1022Z" fill="var(--pik-g)"/>
<path d="M392 344L800 336V{W}H398Z" fill="var(--mat-g)"/>
<g transform="translate(398 248) scale(4.44)">{maths()}</g>
<path d="M1276 540H1330L1338 {W}H1268Z" fill="var(--pik)"/>
<g transform="translate(984 -66) scale(6.4)">{palette()}</g>
<g transform="translate(648 154) scale(4.8)">{guitar()}</g>
<g transform="translate(-58 426) scale(4.7)">{ball("o")}</g>
<g class="cap"><text x="160" y="566" fill="var(--sheet)">Futboll</text><text x="414" y="382">Matematikë</text><text x="938" y="82">Kitarë</text><text x="1096" y="664">Pikturë</text></g>
</svg>'''
doors=[("Stafi i Qytezës","Aplikimet"),("Instruktori","Prezenca"),("Recepsioni","Kalendari i ambienteve"),("Prindi","Fëmijët e mi")]
body=f'''<main>{scene}
<header><h1>Qyteza e<br>Fëmijëve</h1><p>Korçë<span class="demo">Të dhëna demo</span></p></header>
<nav aria-label="Hyrjet">{"".join(f'<a href="#"><span><b>{a}</b>{b}</span><i>{icon("arrow-right",30,2.25)}</i></a>' for a,b in doors)}</nav></main>'''
css='''
main{position:relative;width:100%;height:100vh;min-height:760px;overflow:hidden}
.scene{position:absolute;inset:0;width:100%;height:100%}
header{position:absolute;left:52px;top:36px}
h1{font-size:152px;line-height:.92;letter-spacing:-.025em;font-stretch:84%}
header p{font-size:34px;font-weight:700;line-height:1;margin-top:20px;letter-spacing:-.02em}
.cap text{font-size:22px;font-weight:700;letter-spacing:-.01em;fill:var(--ink)}.cap text[fill]{fill:var(--sheet)}
header p{display:flex;align-items:center;gap:18px}.demo{letter-spacing:0}
nav{position:absolute;left:0;right:0;bottom:0;height:208px;background:var(--ink);color:var(--sheet);display:grid;grid-template-columns:repeat(4,1fr)}
nav a{position:relative;padding:34px 24px 0 52px;transition:background-color 140ms ease,color 140ms ease}
nav a+a{padding-left:28px;border-left:2px solid #4a3c61}
nav span{display:block;font-size:19px;font-weight:500;line-height:1.3}
nav b{display:block;font-size:36px;font-weight:800;letter-spacing:-.025em;line-height:1;margin-bottom:8px}
nav i{position:absolute;right:28px;bottom:0;width:72px;height:92px;border-radius:36px 36px 0 0;background:var(--paper);color:var(--ink);display:grid;place-items:center;transform-origin:50% 100%;transition:transform 200ms var(--ease-out)}
@media (hover:hover) and (pointer:fine){nav a:hover i{transform:scale(1.12)}}
nav a:focus-visible{outline-color:var(--kit-g);outline-offset:-8px}
'''
open("../open.html","w").write(page("Qyteza e Fëmijëve, Korçë",css,body))
