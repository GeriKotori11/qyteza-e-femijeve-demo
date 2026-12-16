from town import *
W,SH=390,440; GY=380
o=[];a=o.append
a(rect(0,0,W,SH,"night"))
for y,c in ((190,"#14266E"),(206,"dusk"),(234,"#1F41A8"),(260,"blue"),(284,"#7A8BEB"),(302,"rose")): a(rect(0,y,W,SH-y,c))
a(mountains(358,W,[(200,240,84,"#2546B0")])); a(rect(0,352,W,100,"#16408C")); a(rect(0,388,W,60,"#0F2766"))
a(solid(338,358,flat(60,66),30,"#2A50BE",roof="#5F86EE",side="#132C80")); a(wins(338,358,12,30,2,1,11,16,12,0))
sx=-70; a(shadow(sx,GY,316,90,40))
a(solid(sx,GY,saw(316,124,36,3),90,"snow",side="#6E86CF",roof="#8FB4FF"))
for i,st in enumerate(("on","on","free")): a(win(82+i*50,GY-114,38,46,st))
a(win(32,GY-114,38,46,"on")) ; a(win(-18,GY-114,38,46,"on"))
a(f'<text x="16" y="{GY-20}" font-family="Gabarito" font-weight="700" font-size="19" fill="{C["night"]}">Salla e pikturës</text>'); a(door(184,GY,40,58))
a(easel(316,GY+8,.95))
a(person(274,GY+22,88,"sun",head="#FFE0C7"))
a(hop(f"M272,{GY-76} C270,{GY-106} 258,{GY-113} 243,{GY-106}",(229,GY-99)))
svg=f'<svg class="scene" viewBox="0 0 {W} {SH}" width="{W}" height="{SH}" aria-hidden="true">'+"".join(o)+'</svg>'
def kid(c): return f'<svg width="30" height="38" viewBox="0 0 30 38" aria-hidden="true">{person(15,37,36,c,head="#FFE0C7",sh=False)}</svg>'
html=f'''<!DOCTYPE html><html lang="sq"><head><meta charset="utf-8"><title>Fëmijët e mi · Qyteza e Fëmijëve</title><meta name="viewport" content="width=device-width">
<link href="https://fonts.googleapis.com/css2?family=Gabarito:wght@400..900&family=Figtree:wght@400..800&display=block" rel="stylesheet"><link rel="stylesheet" href="src/shared.css">
<style>body{{width:390px;height:844px;overflow:hidden;background:var(--paper);position:relative}}.scene{{position:absolute;inset:0 auto auto 0}}header{{position:absolute;inset:0 0 auto;padding:0 20px;color:var(--snow)}}
.bar{{display:flex;justify-content:space-between;align-items:center;height:48px;font-size:14px;font-weight:600}}.bar a{{display:flex;gap:7px;align-items:center;height:44px}}.bar em{{font-style:normal;color:#DCE4FF}}
h1{{font:800 38px/1 var(--display);letter-spacing:-.015em;margin-top:4px}}.kids{{display:flex;gap:8px;margin-top:16px}}.kids button{{display:flex;align-items:center;gap:9px;text-align:left;height:56px;padding:0 14px 0 10px;border-radius:12px;background:#213C9C;color:var(--snow);flex:1;line-height:1.2}}.kids b{{display:block;font-size:15px;font-weight:700}}.kids small{{font-size:14px}}.kids [aria-pressed=true]{{background:var(--snow);color:var(--night)}}.kids .bell{{margin-left:auto;color:#B23A12}}
.sheet{{position:absolute;top:418px;left:0;right:0;bottom:0;background:var(--paper);padding:18px 20px 0}}
.ask{{display:flex;gap:8px;align-items:center;font-weight:700;font-size:15px;color:#A8340F}}h2{{font:800 28px/1.1 var(--display);letter-spacing:-.012em;margin-top:5px}}.sub{{color:var(--ink-2);margin-top:3px;font-size:16px}}
dl{{display:grid;grid-template-columns:1.25fr 1fr;gap:10px 14px;margin-top:14px}}dt{{font-size:14px;color:var(--ink-2)}}dd{{margin:0;font-weight:650;font-size:16px;line-height:1.3}}
.due{{display:flex;justify-content:space-between;align-items:center;gap:8px;background:#FFF4D1;margin:14px -20px 0;padding:11px 20px;font-size:15px}}.due b{{font-weight:700}}
.btn{{width:100%;height:52px;font-size:17px;margin-top:14px;border-radius:12px}}.btn.line{{height:48px;margin-top:8px;font-size:16px;border-color:transparent}}</style></head>
<body>{svg}<header><div class="bar"><a href="#">{icon("arrow-left",18)}Kthehu te paneli</a><em>Të dhëna demo</em></div><h1>Fëmijët e mi</h1>
<div class="kids"><button aria-pressed="true">{kid("sun")}<span><b>Ana Hoxha</b><small>8 vjeç</small></span><span class="bell">{icon("bell-dot",20)}</span></button><button aria-pressed="false">{kid("rose")}<span><b>Dion Hoxha</b><small>5 vjeç</small></span></button></div></header>
<main class="sheet"><p class="ask">{icon("bell-dot",18,sw=2.3)}Kërkon veprimin tuaj</p><h2>Ofertë: Pikturë 7–9 vjeç</h2><p class="sub">Ka një vend të lirë për fëmijën tuaj.</p>
<dl><div><dt>Orari</dt><dd>E hënë dhe e enjte,<br>16:00–17:30</dd></div><div><dt>Vendi</dt><dd>Salla e pikturës</dd></div><div><dt>Tarifa</dt><dd>2 500 lekë</dd></div></dl>
<p class="due">Përgjigjuni deri më <b>16 dhjetor 2026, ora 16:40</b></p><button class="btn">Prano ofertën</button><button class="btn line">Refuzo ofertën</button></main></body></html>'''
open("../parent.html","w").write(html)
