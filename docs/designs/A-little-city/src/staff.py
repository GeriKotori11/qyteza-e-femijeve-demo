from town import *
W,SH=1216,520; GY=470
o=[];a=o.append
a(rect(0,0,W,SH,"night"))
for y,c in ((206,"#14266E"),(250,"dusk"),(290,"#1F41A8"),(326,"blue"),(354,"#7A8BEB"),(376,"rose")): a(rect(0,y,W,SH-y,c))
a(mountains(430,W,[(330,330,84,"#2546B0"),(960,360,96,"#2546B0"),(-120,260,80,"#1C3796"),(520,240,70,"#1C3796")]))
a(rect(0,424,W,SH,"#16408C")); a(rect(0,478,W,60,"#0F2766"))
for x,w,h,c in ((392,70,84,"#2A50BE"),(560,56,120,"#2247B4"),(1096,74,96,"#2A50BE")):
    a(solid(x,440,flat(w,h),50,c,roof="#5F86EE",side="#132C80")); a(wins(x,440,12,h-38,2,1,10,15,14,0,off=(1,)) if x!=392 else '')
def building(sx,sy,w,prof,body,cols,states,ww,wh,gx,gy,x0,z0,dx,**k):
    a(shadow(sx,sy,w,110,50)); a(solid(sx,sy,prof,110,body,**k))
    pos=[]
    rows=len(states)//cols
    for i,st in enumerate(states):
        r,c=divmod(i,cols); x=sx+x0+c*(ww+gx); y=sy-z0-wh-(rows-1-r)*(wh+gy); a(win(x,y,ww,wh,st)); pos.append((x+ww/2,y+wh/2))
    a(door(sx+dx,sy,38,58)); return pos
def sign(x,y,t): a(f'<text x="{x}" y="{y}" font-family="Gabarito" font-weight="700" font-size="20" fill="{C["night"]}">{t}</text>')
def who(x,y,s,c,n,ink="night"):
    a(person(x,y,s,c,head="#FFE0C7" if n!="2" else "#C98A63")); a(f'<text x="{x}" y="{y-s*.2}" text-anchor="middle" font-family="Gabarito" font-weight="800" font-size="{s*.27}" fill="{col(ink)}">{n}</text>')
# Pikturë 7-9: 12 windows, 11 lit, 1 free
P=building(32,GY,304,saw(304,172,44,3),"snow",6,["on"]*11+["free"],34,40,12,12,17,72,248,side="#6E86CF",roof="#8FB4FF")
sign(50,GY-26,"Salla e pikturës")
wx,wy=P[11]
a(easel(372,GY+12,.9))
who(440,GY+22,84,"sun","1"); who(508,GY+22,80,"rose","2"); who(574,GY+22,84,"snow","3")
a(hop(f"M434,{GY-72} C428,{GY-150} 384,{wy-34} {wx+42},{wy-7}",(wx+29,wy-2)))
# Kitarë 8-11: 8 windows, 7 lit, 1 held
Q=building(648,GY,262,vault(262,172,46),"rose",4,["on"]*7+["held"],38,40,16,12,31,72,206,side="#A8416E",roof="#FFD3DB")
sign(666,GY-26,"Salla e muzikës")
g=icon("guitar",30,sw=2).replace('<svg class="i "',f'<svg x="{648+131-15}" y="{GY-172-38}" style="color:{C["night"]}"')
a(g)
who(948,GY+18,84,"blue","");a(icon("ticket",22,sw=2.2).replace('<svg class="i "',f'<svg x="937" y="{GY-20}" style="color:{C["sun"]}"'))
who(1040,GY+22,82,"sun","1"); who(1108,GY+22,84,"rose","2")
svg=f'<svg class="scene" viewBox="0 0 {W} {SH}" width="{W}" height="{SH}" aria-hidden="true">'+"".join(o)+'</svg>'

def mini(kind):
    s={"hall":battlement(4,38,16,26,14,"ember",n=2,m=4,side="#8E1F3A",roof="#FFB08F")+clock(12,21,4.5),
       "studio":solid(3,38,saw(26,15,8,2),14,"snow",side="#6E86CF",roof="#8FB4FF")+rect(19,28,6,10,"sun"),
       "gate":battlement(3,38,27,18,13,"#5B86F5",n=3,m=5,side="#1A389C",roof="#B9CEFF")+'<path d="M12,38 V30 A4,4 0 0 1 20,30 V38Z" fill="#FFC93C"/>',
       "house":solid(3,38,gable(26,15,9),14,"rose",side="#A8416E",roof="#D63A5C",lit=.12)+'<path d="M13,38 V31 A3,3 0 0 1 19,31 V38Z" fill="#FFC93C"/>'}[kind]
    return f'<svg width="40" height="42" viewBox="0 0 40 42" aria-hidden="true">{s}</svg>'
def nav(k,t,r,on=False): return f'<a href="#" {"aria-current=page" if on else ""}>{mini(k)}<span><b>{t}</b><small>{r}</small></span></a>'
E='<span class="ee">e</span>'
def glyph(st):
    if st=="free": return f'<svg width="19" height="23" viewBox="0 0 19 23" aria-hidden="true"><rect x="1" y="1" width="17" height="21" fill="none" stroke="{C["night"]}" stroke-width="1.8" stroke-dasharray="3.4 2.6"/><rect x="5" y="5" width="9" height="13" fill="{C["night"]}"/></svg>'
    return f'<svg width="15" height="19" viewBox="0 0 15 19" aria-hidden="true"><rect x=".75" y=".75" width="13.5" height="17.5" fill="{C["sun"] if st=="on" else C["night"]}" stroke="{C["night"]}" stroke-width="1.5" {"stroke-dasharray=3" if st=="free" else ""}/>'+('<rect x="1.5" y="9.5" width="12" height="8" fill="#FFC93C"/>' if st=="held" else "")+(f'<rect x="3" y="3" width="9" height="13" fill="#fff"/>' if st=="free" else "")+'</svg>'
def row(n,c,name,age,guard,t,ref,extra="",cls=""):
    b=f'<span class="n" style="background:{c}">{n}</span>'
    return f'<li class="{cls}">{b}<div class="who"><p><b>{name}</b> <i>{age} vjeç</i></p><p class="g">{guard}</p>{extra}</div><div class="t"><b>{t}</b><span>{ref}</span></div></li>'
tk=icon("ticket",17,sw=2.2)
html=f'''<!DOCTYPE html><html lang="sq"><head><meta charset="utf-8"><title>Aplikimet · Qyteza e Fëmijëve</title>
<link href="https://fonts.googleapis.com/css2?family=Gabarito:wght@400..900&family=Figtree:wght@400..800&display=block" rel="stylesheet"><link rel="stylesheet" href="src/shared.css">
<style>body{{background:var(--paper);width:1440px;height:900px;overflow:hidden;display:grid;grid-template-columns:224px 1216px}}
aside{{background:#0A1547;color:var(--snow);height:900px;display:flex;flex-direction:column;padding:22px 12px 20px}}
.brand{{font:800 27px/1 var(--display);padding:0 10px 26px;letter-spacing:-.01em}}.brand small{{display:block;font:600 17px/1 var(--display);color:var(--rose);margin-top:9px}}
nav a{{display:flex;gap:10px;align-items:center;padding:8px 10px;border-radius:10px;min-height:60px}}nav a+a{{margin-top:4px}}nav b{{display:block;font-weight:650;font-size:15px;line-height:1.2}}nav small{{font-size:13px;color:#B9C6F5}}nav svg{{flex:none}}
nav a[aria-current]{{background:#213C9C}}nav a[aria-current] small{{color:#DCE4FF}}
.user{{margin-top:auto;padding:0 10px;font-weight:600;font-size:14px;display:flex;gap:10px;align-items:center}}.user span{{width:34px;height:34px;border-radius:50%;background:#213C9C;display:grid;place-items:center;font-size:12px}}
main{{position:relative;height:900px}}.scene{{position:absolute;left:0;top:0}}
.top{{position:absolute;inset:0 0 auto;padding:16px 32px 0;color:var(--snow)}}.bar{{display:flex;justify-content:flex-end;gap:16px;align-items:center;font-size:14px;color:#DCE4FF}}.bar em{{font-style:normal;font-weight:600;border:1.5px solid #6E86CF;border-radius:99px;padding:3px 11px;color:var(--snow)}}
.hd{{display:flex;justify-content:space-between;align-items:flex-end;margin-top:2px}}h1{{font:800 52px/1 var(--display);letter-spacing:-.015em}}
.f{{display:flex;gap:10px}}.f>*{{height:40px;border:1.5px solid #6E86CF;border-radius:8px;display:flex;align-items:center;gap:9px;padding:0 13px;background:#14266E;font-size:14px;color:#DCE4FF}}.f>:first-child{{width:262px}}.f>:last-child{{width:176px;justify-content:space-between}}
.tabs{{display:flex;gap:28px;margin-top:20px;font-size:15px;font-weight:600;color:#C6D1FA}}.tabs a{{padding-bottom:9px;border-bottom:4px solid transparent}}.tabs a[aria-selected]{{color:var(--snow);border-color:var(--sun)}}.tabs b{{font-weight:500;margin-left:5px;font-variant-numeric:tabular-nums}}
.cols{{position:absolute;top:520px;left:0;right:0;bottom:0;display:grid;grid-template-columns:616px 600px}}section{{padding:20px 24px 0 32px;position:relative}}section+section{{border-left:1.5px solid var(--line);padding:20px 32px 0 24px}}
.gh{{display:flex;justify-content:space-between;gap:16px;height:87px}}h2{{font:800 25px/1.1 var(--display);letter-spacing:-.01em}}.gh p{{color:var(--ink-2);margin-top:3px}}.gh .r{{text-align:right}}.gh .cnt{{font-weight:650;color:var(--ink)}}.btn{{height:42px;padding:0 18px;font-size:15px}}
ol{{list-style:none;padding:0;margin:0 -12px}}li{{display:flex;align-items:center;gap:14px;padding:0 12px;height:61px;border-top:1.5px solid var(--line)}}li.first{{background:#FFF4D1;border-color:transparent;border-radius:10px}}li.first+li{{border-color:transparent}}
.n{{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font:800 18px/1 var(--display);color:var(--night);flex:none}}.who{{flex:1}}.who b{{font-weight:700;font-size:16px}}.who i{{font-style:normal;color:var(--ink-2);margin-left:5px}}.g{{color:var(--ink-2);font-size:14px}}
.t{{text-align:right;font-variant-numeric:tabular-nums}}.t b{{font-weight:600;display:block}}.t span{{font-size:14px;color:var(--ink-2)}}
.st{{display:inline-flex;align-items:center;gap:6px;font-weight:650;color:#1B3FA8}}
.note{{color:var(--ink-2);font-size:14px;margin-top:9px}}
.key{{position:absolute;left:32px;right:32px;bottom:16px;display:flex;gap:22px;font-size:14px;color:var(--ink-2);align-items:center}}.key span{{display:flex;gap:8px;align-items:center;color:var(--ink)}}.key p{{margin-left:auto}}</style></head>
<body><aside><p class="brand" aria-label="Qyteza e Fëmijëve"><span aria-hidden="true">Qyteza<br>e F{E}mij{E}ve</span><small>Korçë</small></p><nav>{nav("hall","Aplikimet","Stafi i Qytezës",True)}{nav("studio","Prezenca","Instruktori")}{nav("gate","Kalendari i ambienteve","Recepsioni")}{nav("house","Fëmijët e mi","Prindi")}</nav><p class="user"><span>PD</span>Përdorues demo</p></aside>
<main>{svg}<div class="top"><div class="bar">E hënë, 14 dhjetor 2026, ora 16:40<em>Të dhëna demo</em></div><div class="hd"><h1>Aplikimet</h1><div class="f"><div>{icon("search",17)}Fëmija, prindi ose numri</div><div>Të gjitha kurset{icon("chevron-down",17)}</div></div></div>
<div class="tabs" role="tablist"><a>Për shqyrtim <b>6</b></a><a aria-selected="true">Lista e pritjes <b>6</b></a><a>Pagesat <b>4</b></a><a>Për konfirmim <b>1</b></a><a>Të gjitha <b>23</b></a></div></div>
<div class="cols"><section><div class="gh"><div><h2>Pikturë 7–9 vjeç</h2><p>E hënë dhe e enjte, 16:00–17:30</p><p class="cnt">11 nga 12 vende të zëna</p></div><div class="r"><button class="btn">Ofro vendin e lirë</button></div></div>
<ol>{row(1,"var(--sun)","Ana Hoxha",8,"Elira Hoxha","27 nëntor, 08:41","A-2026-0130",cls="first")}{row(2,"var(--rose)","Tea Bello",7,"Edlira Bello","2 dhjetor, 10:15","A-2026-0131")}{row(3,"#DCE4FF","Arvi Lila",8,"Skënder Lila","2 dhjetor, 10:15","A-2026-0132")}</ol><p class="note">Ana Hoxha: vendi i ofrohet gjithmonë familjes së parë në radhë.</p></section>
<section><div class="gh"><div><h2>Kitarë 8–11 vjeç</h2><p>E martë dhe e premte, 17:00–18:00</p><p class="cnt">8 nga 8 vende të zëna, 1 i mbajtur</p></div><div class="r"><p class="cnt" style="padding-top:8px">Nuk ka vend të lirë.</p></div></div>
<ol>{row(icon("ticket",18,sw=2.2).replace("<svg",'<svg style="color:#FFC93C"'),"var(--blue)","Denis Çani",11,'Agron Çani · <span class="st">Ofertë aktive</span> · Afati: 16 dhjetor, 09:30',"18 nëntor, 10:05","A-2026-0126")}{row(1,"var(--sun)","Joel Kristo",8,"Manjola Kristo","20 nëntor, 19:42","A-2026-0127")}{row(2,"var(--rose)","Alba Lako",9,"Sonila Lako","25 nëntor, 14:18","A-2026-0129")}</ol></section></div>
<div class="key"><span>{glyph("on")}Vend i zënë</span><span>{glyph("held")}Vend i mbajtur</span><span>{glyph("free")}Vend i lirë</span><p>Radha renditet sipas kohës së dorëzimit. Në rast barazimi vendos numri i aplikimit.</p></div></main></body></html>'''
open("../staff.html","w").write(html)
