from common import *
S=46; CX,CY=688,368   # 46 px = 1 m, so a 5 cm court line is 2.3 px
scene=f'''<svg class="scene" viewBox="0 0 1440 736" aria-hidden="true"><g transform="translate({CX} {CY}) scale({S})">
<path d="M0 -10H20V10H0Z" fill="var(--floor)"/>
<path d="{THREE}Z" fill="var(--sun)"/>
<path d="{goal(6)}Z" fill="var(--fut)"/>
<path d="M0 -1.8A1.8 1.8 0 0 1 0 1.8Z" fill="var(--main)"/>
<g class="l"><path d="{goal(9)}" stroke="var(--fut)" stroke-dasharray="13.8 13.8"/><path d="{ring(3)}" stroke="var(--fut)"/>
<path d="M0 -4.5H9V4.5H0M3 -4.5V4.5" stroke="var(--mat)"/>
<path d="M0 -7.5H14V7.5H0M0 -10V10{ring(1.8)}{THREE}" stroke="var(--main)"/>
<path d="{KEY}Z{FT}Z" fill="var(--pik)"/>
<path d="{KEY}{FT}M8.2 -2.45V2.45M12.8 -.9V.9M{f(HOOP-1.25)} 0A1.25 1.25 0 0 1 {f(HOOP)} -1.25H12.8M{f(HOOP-1.25)} 0A1.25 1.25 0 0 0 {f(HOOP)} 1.25H12.8{ring(.225,HOOP)}" stroke="#fff"/></g>
</g></svg>'''
doors=[("Stafi i Qytezës","Aplikimet"),("Instruktori","Prezenca"),("Recepsioni","Kalendari i ambienteve"),("Prindi","Fëmijët e mi")]
body=f'''<main class="o">{scene}
<div class="t"><h1>Qyteza e<br>Fëmijëve</h1><p>Korçë<span class="demo">Të dhëna demo</span></p></div>
<nav aria-label="Hyrjet">{"".join(f'<a href="#"><span><b>{a}</b>{b}</span>{icon("arrow-right",24,1.75)}</a>' for a,b in doors)}</nav></main>'''
css='''
:root{--floor:#f9efd8}
.o{position:relative;display:block;padding:0}
.scene{position:absolute;left:0;top:0;width:1440px;height:736px}.l{fill:none;stroke-width:2.3}.l path{vector-effect:non-scaling-stroke}
.t{position:absolute;left:72px;top:232px}
.t h1{font-size:104px;line-height:.98;letter-spacing:-.035em}
.t p{display:flex;align-items:center;gap:16px;font-size:26px;font-weight:500;line-height:1;margin-top:28px}
.o nav{position:absolute;left:0;right:0;bottom:0;height:164px;background:var(--main);color:var(--on-main);display:grid;grid-template-columns:repeat(4,1fr);padding:0 48px}
.o nav a{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 24px;transition:background-color 140ms ease}
.o nav a+a{box-shadow:inset 1px 0 0 #ffffff2e}
.o nav span{font-size:17px;line-height:1.3;color:var(--on-main-2)}
.o nav b{display:block;font-size:26px;font-weight:600;letter-spacing:-.015em;line-height:1.1;margin-bottom:8px;color:var(--on-main)}
.o nav .i{color:var(--sun);transition:transform 200ms var(--ease-out)}
@media (hover:hover) and (pointer:fine){.o nav a:hover{background:var(--main-2)}.o nav a:hover .i{transform:translateX(4px)}}
.o nav a:focus-visible{outline-color:var(--sun);outline-offset:-4px}
'''
open("../open.html","w").write(page("Qyteza e Fëmijëve, Korçë",css,body))
