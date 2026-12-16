from common import *
# place marks: the plan of the place itself, same drawing as the opening screen, 34 x 20
def plan(kind):
    if kind=="field": d='<path d="M1 1H33V19H1ZM17 1V19M1 5.5H6V14.5H1M33 5.5H28V14.5H33"/><circle cx="17" cy="10" r="3.2"/>'
    elif kind=="gym": d='<path d="M1 1H33V19H1ZM17 1V19M1 7H8.5V13H1M33 7H25.5V13H33M8.5 7A3 3 0 0 1 8.5 13M25.5 7A3 3 0 0 0 25.5 13"/><circle cx="17" cy="10" r="2.4"/>'
    else: d='<path d="M6 1H28V19H6ZM17 1V19"/><circle cx="17" cy="10" r="3.2"/>'
    return f'<svg class="plan" width="41" height="24" viewBox="0 0 34 20" fill="none" stroke="currentColor" stroke-width="1.1" aria-hidden="true">{d}</svg>'
H=72; T0=13
places=[("Fusha e Qytezës","field"),("Fusha 2","field"),("Palestra 1","gym"),("Palestra 2","gym"),("Sporti i Vogël","small")]
# col, name, from, to, label, state class, icon
B=[(0,"Endrit Kaso",20,21,"Pagesë në verifikim","pay","landmark"),(1,"Altin Gega",18,19,"Konfirmuar","ok","check"),(1,"Florian Duka",19,20,"Paguar · Në pritje të Recepsionit","wait","stamp"),
(2,"Saimir Lleshi",18.5,20,"Konfirmuar","ok","check"),(3,"Klubi i basketbollit",19,20.5,"Kontratë","con","file-pen-line"),(4,"Marsela Ziu",16,17,"Konfirmuar","ok","check")]
hh=lambda t:f"{int(t)}:{int(t%1*60):02d}"
def ev(b): 
    c,n,a,z,l,k,i=b
    return f'<a href="#" class="ev {k}" style="top:{(a-T0)*H+1:.0f}px;height:{(z-a)*H-2:.0f}px"><b>{n}</b><span>{hh(a)}–{hh(z)}</span><span class="l">{l}</span>{icon(i,16,2)}</a>'
cols="".join(f'<div class="col">{"".join(ev(b) for b in B if b[0]==k)}</div>' for k in range(5))
req=[("Fusha 2","field","E hënë, 14 dhjetor, ora 19:00–20:00","Florian Duka","069 000 00 61"),("Sporti i Vogël","small","E martë, 15 dhjetor, ora 19:00–20:00","Jonida Pano","069 000 00 66"),("Fusha 2","field","E premte, 18 dhjetor, ora 18:00–19:30","Ardit Mulla","069 000 00 71")]
body=f'''<div class="app">{side(2)}<main>
<header><h1>Kalendari i ambienteve</h1><div class="tools"><time>E hënë, 14 dhjetor 2026, ora 16:40</time><span class="demo">Të dhëna demo</span></div></header>
<div class="sub"><p>Oraret e fushave dhe palestrave: kurse, kontrata, mësim shkollor dhe rezervime në një vend.</p><button class="btn p">{icon("plus",18,2)}Rezervim i ri</button></div>
<div class="bar"><div class="step"><button aria-label="Dita e mëparshme">{icon("chevron-left",18,2)}</button><button>Sot</button><button aria-label="Dita tjetër">{icon("chevron-right",18,2)}</button></div><h2>E hënë, 14 dhjetor 2026</h2>
<div class="seg" role="group" aria-label="Pamja"><button aria-pressed="true">Dita</button><button aria-pressed="false">Java</button></div><button class="sw" role="switch" aria-checked="false"><i></i>Si e sheh publiku</button></div>
<div class="split"><section class="cal" aria-label="Kalendari">
<div class="head"><span></span>{"".join(f"<h3>{plan(k)}{n}</h3>" for n,k in places)}</div>
<div class="body"><div class="hours">{"".join(f'<time style="top:{(h-T0)*H+7}px">{h}:00</time>' for h in range(13,22))}</div>{cols}
<div class="now" style="top:{(16+40/60-T0)*H:.0f}px"><time>16:40</time></div></div></section>
<section class="req"><div class="rh"><h2>Kërkojnë konfirmim <span>3</span></h2><p>Rezervime të paguara që presin Recepsionin.</p></div>
<ul>{"".join(f'<li><h3>{plan(k)}{p}{icon("stamp",18,1.75)}</h3><p class="w">{w}</p><p>{n} · {t}</p><button class="btn s">Konfirmo rezervimin</button></li>' for p,k,w,n,t in req)}</ul></section></div></main></div>'''
css=f'''
.sub{{display:flex;justify-content:space-between;align-items:center;gap:24px;margin-top:6px}}.sub p{{color:var(--ink-2)}}
.bar{{display:flex;align-items:center;gap:16px;margin-top:12px}}.bar h2{{font-size:19px;margin-right:auto}}
.step,.seg{{display:flex;border-radius:var(--r);box-shadow:inset 0 0 0 1px var(--line-2);background:var(--sheet);overflow:hidden}}.step button,.seg button{{height:38px;min-width:40px;display:grid;place-items:center;padding:0 10px;font-weight:600;color:var(--main-2)}}.step button+button,.seg button+button{{box-shadow:inset 1px 0 0 var(--line-2)}}.step button:hover{{background:var(--tint)}}.seg button{{padding:0 16px}}.seg [aria-pressed=true]{{background:var(--main);color:#fff}}
.sw{{display:flex;align-items:center;gap:10px;height:40px}}.sw i{{width:34px;height:20px;border-radius:10px;background:#71857f;position:relative}}.sw i::after{{content:"";position:absolute;left:2px;top:2px;width:16px;height:16px;border-radius:50%;background:#fff}}
.split{{flex:1;display:grid;grid-template-columns:minmax(0,1fr) 292px;gap:20px;min-height:0;margin-top:16px}}
.cal{{display:flex;flex-direction:column;min-height:0;background:var(--sheet);border:1px solid var(--line);border-bottom:0;border-radius:8px 8px 0 0;overflow:hidden}}
.head{{display:grid;grid-template-columns:56px repeat(5,1fr);border-bottom:2px solid var(--main);height:70px;background:var(--paper)}}.head h3{{font-size:15px;display:flex;flex-direction:column;justify-content:center;gap:6px;padding:0 10px;letter-spacing:-.005em;white-space:nowrap}}.plan{{color:var(--main);flex:none}}
.body{{position:relative;flex:1;display:grid;grid-template-columns:56px repeat(5,1fr);min-height:0;overflow:hidden}}
.hours{{position:relative}}.hours time{{position:absolute;right:10px;font-size:13px;line-height:1;color:var(--ink-2)}}
.col{{position:relative;border-left:1px solid var(--line);background:repeating-linear-gradient(to bottom,transparent 0 {H-1}px,var(--line) {H-1}px {H}px)}}
.ev{{position:absolute;left:4px;right:4px;border-radius:5px;padding:4px 8px;font-size:13px;line-height:1.25;display:flex;flex-direction:column;overflow:hidden;z-index:2;transition:box-shadow 120ms ease}}
.ev b{{font-size:14px;font-weight:600;line-height:1.25;white-space:nowrap}}.ev .l{{line-height:1.2;margin-top:1px}}.ev .i{{position:absolute;right:7px;top:21px}}
.ev:hover{{box-shadow:0 2px 8px -2px rgb(23 52 58/.3)}}
.ok{{background:var(--fut-g);color:#173d2b}}.ok .i{{color:var(--fut)}}
.wait{{background:var(--sun);color:var(--ink)}}
.pay{{background:var(--sheet);box-shadow:inset 0 0 0 1.5px var(--mat);color:var(--ink)}}.pay .i{{color:var(--mat)}}
.con{{background:var(--main);color:#fff}}.con .i{{color:var(--sun)}}
.now{{position:absolute;left:52px;right:0;height:0;border-top:2px solid var(--pik);z-index:1}}.now time{{position:absolute;left:-46px;top:-12px;height:22px;width:46px;display:grid;place-items:center;font-size:13px;font-weight:700;color:#fff;background:#b3472f;border-radius:4px}}
.req{{min-height:0;align-self:start;background:var(--sheet);border:1px solid var(--line);border-radius:8px;overflow:hidden}}
.rh{{background:var(--sun);padding:14px 18px 14px}}.rh h2{{font-size:18px}}.rh h2 span{{font-weight:500;margin-left:4px}}.rh p{{margin-top:3px;color:#34474a;line-height:1.35}}
.req ul{{list-style:none;padding:0 18px}}.req li{{padding:16px 0 18px;color:var(--ink-2)}}.req li+li{{border-top:1px solid var(--line)}}.req h3{{display:flex;align-items:center;gap:10px;font-size:16px;color:var(--ink)}}.req h3 .i{{margin-left:auto;color:var(--ink-2)}}.req .w{{color:var(--ink);font-weight:500;margin-top:8px;white-space:nowrap;letter-spacing:-.005em}}.req .btn{{margin-top:12px}}
'''
open("../calendar.html","w").write(page("Kalendari i ambienteve, Qyteza e Fëmijëve",css,body))
