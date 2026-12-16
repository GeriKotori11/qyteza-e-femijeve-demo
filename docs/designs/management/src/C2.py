"""C2. C with one block per question: who it waits for, the groups as houses, two doughnuts, attendance by day, applications by
week, when the places are taken, and the hours of each place. python3 C2.py writes C2.html and C2-hover.html."""
import math
from common import *
# ---- numbers of brief2, checked against each other ---------------------------------------------------------------------
HOURS=[("school",33),("booking",22),("course",15),("contract",7.5),("maintenance",6.25),("event",5)]
assert all(sum(p[k] for p in P)==v for k,v in HOURS) and sum(v for _,v in HOURS)==88.75==sum(p["sum"] for p in P)
DAYS=[("Mër",2,18,0,3),("Enj",3,18,3,0),("Pre",4,12,1,2),("Hën",7,24,1,4),("Mër",9,16,2,3),("Enj",10,21,0,0),("Pre",11,13,2,0),("Hën",14,5,1,1)]
assert [sum(d[i] for d in DAYS) for i in (2,3,4)]==[127,10,13]==[sum(g[k] for g in G) for k in "pae"]
WEEKS=[(2,"nëntor",3),(9,"nëntor",2),(16,"nëntor",2),(23,"nëntor",3),(30,"nëntor",4),(7,"dhjetor",7),(14,"dhjetor",2)]
assert sum(x[2] for x in WEEKS)==23
HEAT=[("Hën","8:2 9:4 10:2 11:2 12:2 13:1 14:2 15:1 16:2 17:1 18:3 19:4 20:2"),("Mar","8:2 9:3 10:2 11:2 16:1 17:3 18:2 19:2"),("Mër","8:3 9:5 10:3 11:3 12:1 13:1 14:2 15:1 17:1 18:1 19:1 20:1 21:1"),
 ("Enj","8:2 9:3 10:2 11:2 16:2 17:2 18:2 19:3 20:2"),("Pre","8:2 9:3 10:1 11:2 12:1 17:2 18:1 19:2 20:1"),("Sht","10:2 11:3 12:1 16:1 17:1"),("Die","10:1 16:1 17:1 18:2")]
CSS_2="""
:root{--s-school:#bf8a2a;--s-booking:#169a92;--s-course:#e2705a;--s-contract:#00628e;--s-maintenance:#5d9f6c;--s-event:#8d531b;--absent:oklch(.64 .0285 200);--excused:oklch(.8 .125 82);
--h1:oklch(.905 .035 188);--h2:oklch(.82 .055 192);--h3:oklch(.715 .07 196);--h4:oklch(.54 .08 201);--h5:var(--main)}
.pick .i:first-child{margin-left:-4px}
.wait{margin-top:20px;display:grid;grid-template-columns:repeat(4,auto);justify-content:space-between;column-gap:24px}.wait a{display:block}.wait h2{display:flex;align-items:center;gap:4px;font-size:20px;line-height:24px;font-weight:700;color:var(--main)}.wait h2 .i,.to .i{opacity:.7}
.sq{display:flex;gap:4px;margin:8px 0}.sq i{width:30px;height:30px;border-radius:9px;background:var(--tint);color:var(--main);display:grid;place-items:center}.sq i.now{background:var(--main);color:#fff}
.wait p{line-height:20px}.wait p b,.wait p span{display:block}.wait p span{color:var(--muted)}.wait em{font-style:normal;font-weight:600;color:var(--text)}
.board{margin-top:20px;display:grid;grid-template-columns:600px 504px;gap:24px;align-items:stretch}.sheet{padding:18px 23px 20px;display:flex;flex-direction:column}.pair{display:grid;gap:24px;grid-template-rows:1fr 1fr}
.hd{display:flex;align-items:baseline;gap:10px;min-height:24px}.hd h2{font-size:20px;line-height:24px;font-weight:700;color:var(--main)}.hd p{color:var(--muted)}.to{display:flex;align-items:center;gap:2px;margin-left:auto;color:var(--main);font-size:15px;font-weight:500;white-space:nowrap}.to:hover{text-decoration:underline;text-underline-offset:4px}
.field{display:grid;align-items:end;border-bottom:2px solid var(--main)}.gs{grid-template-columns:repeat(7,1fr)}.ps{grid-template-columns:repeat(8,1fr)}
.house{width:63px;border-radius:14px 14px 0 0;background:var(--course-ground);padding:9px 8px 6px;display:grid;grid-template-columns:20px 20px;gap:7px;justify-content:space-between}.house i{width:20px;height:20px;border-radius:50%;display:block}
.col{display:flex;align-items:end;gap:1px}.line{display:grid;gap:4px;padding-bottom:2px;color:var(--main)}
.ft{display:grid;margin-top:8px}.ft strong,.ft small,.ft b,.ft span{display:block;white-space:nowrap}.ft strong{font-size:14px;line-height:19px}.ft small{font-size:14px;line-height:18px;color:var(--muted)}.ft b,.ft span{font-size:15px;line-height:18px}.ft span{font-weight:500;margin-top:5px}
.pres{border-top:1px solid var(--border);margin-top:14px;padding-top:14px}.pres .note{margin-top:8px}.pres h3{font-size:15px;line-height:20px;font-weight:600}.pres h3 span{font-weight:400;color:var(--muted);margin-left:6px}.pres .ft{margin-top:6px}.pres strong{font-size:18px;line-height:22px}
.key{display:flex;flex-wrap:wrap;gap:6px 18px;font-size:14px;line-height:20px;color:var(--muted)}.key span{display:flex;align-items:center;gap:7px;white-space:nowrap}.key i{width:14px;height:14px;border-radius:50%;display:block}.key .i{color:var(--main)}
.key i.b{width:20px;height:20px;border-radius:6px;display:grid;place-items:center;color:#fff}.key i.b .i{color:inherit}.key i.t{width:24px;height:22px;border-radius:6px;display:grid;place-items:center}
.ring{display:grid;grid-template-columns:204px 1fr;column-gap:32px;align-items:center;margin-top:8px}.ring svg.o{display:block;margin-left:-6px}.ring text{font-family:Gabarito;fill:var(--text);text-anchor:middle}.ring .n{font-size:15px;font-weight:600}.ring .c{font-size:34px;font-weight:700;fill:var(--main);letter-spacing:-.01em;font-variant-numeric:proportional-nums}.ring .u{font-size:14px;fill:var(--muted)}
.leg{display:grid;gap:7px}.leg li{display:grid;grid-template-columns:22px 1fr auto;gap:8px;align-items:center;line-height:22px;white-space:nowrap}.leg i{width:22px;height:22px;border-radius:7px;display:grid;place-items:center;color:#fff}.leg i.r{width:18px;height:18px;border-radius:50%}.leg b{font-size:16px}
.plot{position:relative;margin-top:14px}.plot .g{position:absolute;left:28px;right:0;height:1px;background:var(--border)}.plot .g span{position:absolute;right:100%;margin-right:8px;top:-9px;font-size:14px;line-height:18px;color:var(--muted)}
.bars{position:absolute;left:28px;right:0;bottom:0;display:grid;align-items:end;border-bottom:2px solid var(--main)}.bars.w{left:0}.bars>a{display:grid;justify-items:center;position:relative;height:100%;align-content:end}
.stk{width:24px;display:flex;flex-direction:column-reverse;gap:2px}.stk span{display:block}.stk span:last-child{border-radius:5px 5px 0 0}.bars b{font-size:15px;line-height:20px}.bars small{font-size:14px;line-height:18px;color:var(--muted)}.stk .p{background:var(--main);color:#fff;font-size:14px;line-height:18px;text-align:center;padding-top:3px;font-weight:500}.stk .a{background:var(--absent)}.stk .e{background:var(--excused)}
.stk .open{background:repeating-linear-gradient(-45deg,var(--tint) 0 4px,#fff 4px 8px);border:1.5px solid var(--main);border-bottom:0}
.x{display:grid;margin-top:6px;text-align:center;font-size:14px;line-height:18px;color:var(--muted)}.x b{display:block;font-weight:500;color:var(--text);font-size:15px;line-height:19px}
.note{font-size:14px;line-height:20px;color:var(--muted);text-wrap:pretty}.sheet>.key,.sheet>.note{margin-top:14px}.sheet>.key:last-child{margin-top:auto;padding-top:14px}
.heat{margin-top:12px;display:grid;grid-template-columns:40px repeat(14,1fr);gap:3px}.heat>*{height:38px;display:grid;place-items:center;border-radius:8px}.heat .d{justify-items:start;font-weight:500}.heat .t{height:20px;font-size:14px;color:var(--muted)}.heat .v0{background:var(--background)}.heat .v{font-weight:500}
.v1{background:var(--h1)}.v2{background:var(--h2)}.v3{background:var(--h3)}.v4{background:var(--h4);color:#fff}.v5{background:var(--h5);color:#fff}
.scale{display:flex;align-items:center;gap:3px;font-size:14px;color:var(--muted)}.scale i{width:26px;height:16px;border-radius:5px}.scale span{margin:0 6px}
.plc{display:grid;justify-items:start;gap:4px}.plc>b{width:46px;text-align:center;font-size:15px;line-height:18px}.pl{width:46px;display:flex;flex-direction:column-reverse;gap:2px}.pl span{display:grid;place-items:center;font-size:14px;line-height:1;font-weight:500;border-radius:4px}.pl span:first-child{border-radius:4px 4px 0 0}.pl span:last-child{border-top-left-radius:11px;border-top-right-radius:11px}
.kk{display:grid!important;grid-template-columns:repeat(3,auto);justify-content:space-between}
.on::before{content:"";position:absolute;inset:-6px 4px 0;background:var(--tint);border-radius:10px 10px 0 0}.on>*{position:relative}
.tip{position:absolute;z-index:3;width:212px;padding:12px 14px;border-radius:12px;background:#fff;border:1px solid var(--border);box-shadow:0 16px 36px -12px oklch(.3053 .0364 212.78/.32)}.tip h3{font-size:15px;line-height:20px;font-weight:600;margin-bottom:6px}.tip li{display:grid;grid-template-columns:20px 1fr auto;gap:8px;align-items:center;line-height:24px}.tip i{width:20px;height:20px;border-radius:6px;display:grid;place-items:center;color:#fff}.tip p{margin-top:6px;padding-top:6px;border-top:1px solid var(--border);color:var(--muted);font-size:14px;line-height:20px}
"""
def to(t): return f'<a class="to" href="#">{t}{icon("chevron-right",16)}</a>'
def sheet(title,sub,link,body,cls=""): return f'<section class="sheet {cls}"><div class="hd"><h2>{title}</h2>{f"<p>{sub}</p>" if sub else ""}{to(link) if link else ""}</div>{body}</section>'
# 1 who it waits for
def sq(i,n,now): return '<div class="sq" aria-hidden="true">'+"".join(f'<i class="{"now" if k<now else ""}">{icon(x,17)}</i>' for k,x in enumerate(x for x,c in zip(i,n) for _ in range(c)))+"</div>"
def w(who,marks,n,now,a,b): return f'<a href="#"><h2>{who}{icon("chevron-right",18)}</h2>{sq(marks,n,now)}<p><b>{a}</b><span>{b}</span></p></a>'
wait=f"""<section class="wait" aria-label="Çfarë pret, dhe kë">
{w("Recepsioni",["ticket"],[3],1,"3 rezervime për konfirmim","njëri <em>sonte, ora 19:00</em>")}
{w("Financa",["ticket","clipboard-list"],[3,2],1,"3 rezervime, 2 regjistrime për verifikim","një rezervim <em>sonte, ora 20:00</em><br>më e vjetra që nga 11 dhjetori")}
{w("Stafi i Qytezës",["clipboard-list"],[6],0,"5 aplikime për shqyrtim, 1 për konfirmim","2 prej tyre kanë ardhur sot<br>1 vend për t’u ofruar, Pikturë 7–9"+N+"vjeç")}
{w("Familjet dhe qytetarët",["clipboard-list","ticket"],[4,2],0,"1 plotësim, 1 ofertë, 4 pagesa","oferta deri më 16 dhjetor<br>plotësimi që nga 11 dhjetori")}
</section>"""
# 2 the houses
def house(g):
    c=["en"]*g["en"]+["held"]*g["held"]+["free"]*g["free"]; rows=[c[i:i+2] for i in range(0,len(c),2)][::-1]
    return f'<a href="#" class="col" style="{cs(g["c"])}"><span class="house">{"".join(f"<i class={x}></i>" for r in rows for x in r)}</span>'+(f'<span class="line">{icon("user-round",15,2.75)*g["q"]}</span>' if g["q"] else "")+"</a>"
def foot(g):
    fr="Plot" if not g["free"] else "1 i lirë" if g["free"]==1 else f'{g["free"]} të lira'
    return f'<div><strong>{g["name"]}</strong><small>{g["age"]} vjeç</small><span>{fr}</span>'+(f'<b>{g["q"]} në radhë</b>' if g["q"] else "")+'</div>'
PET='style="--course:var(--main);--course-ground:#fff"'
houses=sheet("Grupet","5 familje në radhë","Aplikimet",f"""<div class="field gs" style="height:232px">{"".join(map(house,G))}</div><div class="ft gs">{"".join(map(foot,G))}</div>
<div class="pres"><h3>Prezenca<span>të pranishëm · mungesa · të justifikuara</span></h3><div class="ft gs">{"".join(f'<div><strong>{g["pct"]}%</strong><small>{g["p"]} · {g["a"]} · {g["e"]}</small></div>' for g in G)}</div><p class="note">Përqindja: të pranishmit nga të gjitha shënimet, edhe mungesat e justifikuara.</p></div>
<div class="key" {PET}><span><i class="en"></i>i zënë</span><span><i class="held"></i>i mbajtur</span><span><i class="free"></i>i lirë</span><span>{icon("user-round",15,2.75)}familje në radhë</span></div>""")
# 3, 4 doughnuts: the slices have a 2px gap with parallel sides, the number stands outside its slice
def ring(sl,c,u,label):
    R,r,Z=76,48,100; tot=sum(v for v,_ in sl); a=0; out=""
    pt=lambda q,t:f"{Z+q*math.sin(t):.2f} {Z-q*math.cos(t):.2f}"
    for v,look in sl:
        b=a+2*math.pi*v/tot; i={"held":1.25,"free":.75}.get(look,0); RR,rr=R-i,r+i; go=(1+i)/RR; gi=(1+i)/rr; big=int(b-a>math.pi)
        d=f"M{pt(RR,a+go)}A{RR} {RR} 0 {big} 1 {pt(RR,b-go)}L{pt(rr,b-gi)}A{rr} {rr} 0 {big} 0 {pt(rr,a+gi)}Z"
        st={"held":'fill="#fff" stroke="var(--main)" stroke-width="2.5" stroke-linejoin="round"',"free":'fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="4 3.2"'}.get(look,f'fill="{look}"')
        m=(a+b)/2; out+=f'<path d="{d}" {st}/><text class="n" x="{Z+90*math.sin(m):.1f}" y="{Z-90*math.cos(m)+5:.1f}">{h(v)}</text>'; a=b
    return f'<svg class="o" width="210" height="196" viewBox="-5 2 210 196" role="img" aria-label="{label}">{out}<text class="c" x="100" y="{107}">{c}</text><text class="u" x="100" y="124">{u}</text></svg>'
d1=sheet("Vendet në grupe","","",f"""<div class="ring">{ring([(49,"var(--main)"),(6,"held"),(19,"free")],"74","vende","49 të zënë, 6 të mbajtura, 19 të lira")}<ul class="leg" {PET}><li><i class="r en"></i>të zëna<b>49</b></li><li><i class="r held"></i>të mbajtura<b>6</b></li><li><i class="r free"></i>të lira<b>19</b></li></ul></div>""")
d2=sheet("Orët e javës","sipas llojit","Kalendari",f"""<div class="ring">{ring([(v,f"var(--s-{k})") for k,v in HOURS],'<tspan style="font-size:28px">88,75</tspan>',"orë","Orët sipas llojit")}<ul class="leg" style="gap:5px">{"".join(f'<li><i style="background:var(--s-{k})">{icon(KIND[k][1],14)}</i>{KIND[k][0]}<b>{h(v)}</b></li>' for k,v in HOURS)}</ul></div>""")
# 5 attendance by day
def day(d,hover):
    n,x,p,a,e=d; V=6.6; on=hover and x==7
    seg="".join(f'<span class="{k}" style="height:{v*V-(2 if k!="p" else 0):.1f}px">{v if k=="p" else ""}</span>' for k,v in (("p",p),("a",a),("e",e)) if v)
    tip=f'<div class="tip" style="left:calc(50% + 34px);top:8px"><h3>E hënë, 7 dhjetor</h3><ul><li><i style="background:var(--main)">{icon("check",13,3)}</i>të pranishëm<b>24</b></li><li><i style="background:var(--absent)">{icon("x",13,3)}</i>mungesë<b>1</b></li><li><i style="background:var(--excused);color:var(--text)">{icon("file-text",13,2.5)}</i>të justifikuara<b>4</b></li></ul><p>24 nga 29 shënime: 83%</p></div>' if on else ""
    return f'<a href="#" class="{"on" if on else ""}"><b>{p+a+e}</b><span class="stk">{seg}</span>{tip}</a>'
def attendance(hover): return sheet("Prezenca sipas ditëve","2–14 dhjetor","Prezenca",f"""<div class="plot" style="height:226px">{"".join(f'<div class="g" style="bottom:{v*6.6+1:.0f}px"><span>{v}</span></div>' for v in (10,20,30))}<div class="bars" style="grid-template-columns:repeat(8,1fr);height:226px">{"".join(day(d,hover) for d in DAYS)}</div></div>
<div class="x" style="grid-template-columns:repeat(8,1fr);margin-left:28px">{"".join(f'<div><b>{"Sot" if x==14 else n}</b>{x} dhj.</div>' for n,x,*_ in DAYS)}</div>
<div class="key"><span><i class="b" style="background:var(--main)">{icon("check",13,3)}</i>të pranishëm 127</span><span><i class="b" style="background:var(--absent)">{icon("x",13,3)}</i>mungesa 10</span><span><i class="b" style="background:var(--excused);color:var(--text)">{icon("file-text",13,2.5)}</i>të justifikuara 13</span></div>
<p class="note">21 seanca të dorëzuara, asnjë me evidencë të paplotë, 1 e anuluar sot.</p>""")
# 6 applications by week
apps=sheet("Aplikimet sipas javëve","23 gjithsej","Aplikimet",f"""<div class="plot" style="height:226px"><div class="bars w" style="grid-template-columns:repeat(7,1fr);height:226px">{"".join(f'<a href="#"><b>{v}</b><span class="stk"><span class="{"open" if (x,m)==(14,"dhjetor") else ""}" style="height:{v*27}px;{"" if (x,m)==(14,"dhjetor") else "background:var(--main)"}"></span></span></a>' for x,m,v in WEEKS)}</div></div>
<div class="x" style="grid-template-columns:repeat(7,1fr)">{"".join(f'<div><b>nga {x}</b>{m}</div>' for x,m,v in WEEKS)}</div>
<div class="key"><span><i class="b open" style="border:1.5px solid var(--main);background:repeating-linear-gradient(-45deg,var(--tint) 0 4px,#fff 4px 8px)"></i>java nuk ka mbaruar, vetëm aplikimet e sotme</span></div>""")
# 7 when the places are taken
def heat():
    o='<span class="t"></span>'+"".join(f'<span class="t">{t}</span>' for t in range(8,22))
    for n,s in HEAT:
        v={int(a):int(b) for a,b in (x.split(":") for x in s.split())}
        o+=f'<span class="d">{n}</span>'+"".join(f'<span class="v v{v.get(t,0)}">{v.get(t,"")}</span>' for t in range(8,22))
    return o
when_=sheet("Kur janë zënë ambientet","sa nga 8 në çdo orë","Kalendari",f"""<div class="heat">{heat()}</div><div class="key" style="justify-content:space-between;align-items:center"><span class="scale"><span style="margin-left:0">1 ambient</span>{"".join(f'<i class="v{k}"></i>' for k in range(1,6))}<span>5 ambiente</span></span><span>Më së shumti 5 ambiente, të mërkurën në orën 9</span></div>""")
# 8 hours per place, as in C
U=10.6
def pl(p): return f'<a href="#" class="plc"><b>{h(p["sum"])}</b><span class="pl">'+"".join((f'<span class="{ground(k,p)};' if k=="course" else f'<span class="{ground(k)}" style="')+f'height:{p[k]*U-2:.1f}px">{h(p[k]) if p[k]>=1.5 and p[k]!=p["sum"] else ""}</span>' for k in KINDS if p[k])+"</span></a>"
def two(n): a,b=n.rsplit(" ",1); return f"<div><strong>{a}<br>{b}</strong></div>"
halls=sheet("Orët në çdo ambient","14–20 dhjetor","Kalendari",f"""<div class="field ps" style="height:290px">{"".join(map(pl,P))}</div><div class="ft ps">{"".join(two(p["name"]) for p in P)}</div><div class="key kk">{"".join(f'<span><i class="t k-{k}"{" style=--course-ground:var(--futboll-ground)" if k=="course" else ""}>{icon(KIND[k][1],14)}</i>{KIND[k][0]}</span>' for k in KINDS)}</div>""")
PICKS3=f'<div class="picks">{pick("Të gjitha njësitë")}{pick("Të gjitha aktivitetet")}<button class="pick">{icon("calendar-days",18)}14–20 dhjetor{icon("chevron-down",18)}</button></div>'
for name,hover in (("C2",False),("C2-hover",True)):
    page(name,CSS_2,f'{wait}<div class="board">{houses}<div class="pair">{d1}{d2}</div>{attendance(hover)}{apps}{when_}{halls}</div>',1854,PICKS3)
