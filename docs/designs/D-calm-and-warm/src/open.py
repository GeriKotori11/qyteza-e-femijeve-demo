from common import *
# the four symbols stand on the panel like toys on a shelf; baseline y=600
B=600
def stand(art,x,s,foot=100): return f'<g transform="translate({x} {B-foot*s:.1f}) scale({s})">{art}</g>'
scene=f'''<svg class="scene" viewBox="0 0 850 {B}" aria-hidden="true">
<path d="{C(492,300,172)}" fill="var(--kit-g)"/>
{stand(palette(),566,2.75)}{stand(maths(),190,3)}{stand(guitar(),335,3.15,112.5)}{stand(ball(),26,1.64)}
</svg>'''
doors=[("Stafi i Qytezës","Aplikimet"),("Instruktori","Prezenca"),("Recepsioni","Kalendari i ambienteve"),("Prindi","Fëmijët e mi")]
body=f'''<main>{scene}
<header><h1>Qyteza e<br>Fëmijëve</h1><p>Korçë<span class="demo">Të dhëna demo</span></p></header>
<nav aria-label="Hyrjet">{"".join(f'<a href="#"><span><b>{a}</b>{b}</span><i>{icon("arrow-right",22,2.25)}</i></a>' for a,b in doors)}</nav></main>'''
css='''
main{position:relative;width:100%;height:100vh;min-height:760px;overflow:hidden}
.scene{position:absolute;right:64px;bottom:204px;width:850px;height:600px}
header{position:absolute;left:72px;top:204px}
h1{font-size:108px;line-height:.98;letter-spacing:-.025em;font-weight:700;color:var(--main)}
header p{display:flex;align-items:center;gap:18px;font-size:30px;font-weight:500;line-height:1;margin-top:26px}
nav{position:absolute;left:40px;right:40px;bottom:40px;height:164px;border-radius:28px;background:var(--main);color:var(--on-main);display:grid;grid-template-columns:repeat(4,1fr);padding:12px}
nav a{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 20px;border-radius:18px;transition:background-color 140ms ease}
nav span{font-size:17px;line-height:1.3;color:var(--on-main-2)}
nav b{display:block;font-size:26px;font-weight:600;letter-spacing:-.01em;line-height:1.1;margin-bottom:6px;color:var(--on-main)}
nav i{flex:none;width:44px;height:44px;border-radius:50%;background:var(--paper);color:var(--main);display:grid;place-items:center;transition:transform 200ms var(--ease-out)}
@media (hover:hover) and (pointer:fine){nav a:hover{background:var(--main-2)}nav a:hover i{transform:translateX(4px)}}
nav a:focus-visible{outline-color:var(--kit-g);outline-offset:-4px}
'''
open("../open.html","w").write(page("Qyteza e Fëmijëve, Korçë",css,body))
