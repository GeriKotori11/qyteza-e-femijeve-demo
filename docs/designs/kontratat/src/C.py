"""C. Time and place. One row per place, the contracts as bands over the season, the record at the side. What waits
for whom stands above in three sentences. Better when the question is "what is free, what ends, what clashes"."""
import sys
from common import *
CSS_C="""
.cols{display:grid;grid-template-columns:minmax(0,1fr) 460px;column-gap:24px;margin-top:4px;align-items:start}
.wait{display:grid;row-gap:0;margin-top:18px}
.wait li{display:grid;grid-template-columns:32px 200px 1fr;column-gap:10px;align-items:center;padding:7px 8px;border-radius:12px;line-height:20px}
.wait .ic{width:32px;height:32px;border-radius:26%;background:var(--tint);color:var(--main);display:grid;place-items:center}
.wait b{font-weight:600}
.tl{margin-top:22px}
.tl h2{padding-left:4px}
.grid{position:relative;margin-top:10px;display:grid;grid-template-columns:104px minmax(0,1fr)}
.yr,.mo{grid-column:2;display:grid;grid-template-columns:repeat(10,1fr);font-size:13px;color:var(--muted)}
.yr{grid-template-columns:4fr 6fr;font-weight:600;color:var(--text)}.yr span+span{border-left:1.5px solid var(--border);padding-left:6px}
.mo span{padding:2px 0 6px 4px;border-left:1px solid var(--border)}
.pl{display:contents}.pl>.n{padding:10px 8px 0 4px;font-weight:600;line-height:20px;border-top:1px solid var(--border)}.pl>.n small{display:block;font-weight:400;font-size:13px;color:var(--muted)}
.pl>.lanes{position:relative;border-top:1px solid var(--border);padding:6px 0;background:repeating-linear-gradient(90deg,transparent 0 calc(10% - 1px),var(--border) calc(10% - 1px) 10%)}
.lane{position:relative;height:48px;margin:2px 0}
.band{position:absolute;z-index:2;top:0;bottom:0;border-radius:10px;padding:5px 9px;overflow:hidden;line-height:18px;white-space:nowrap}
.band strong{display:block;font-size:14px;overflow:hidden;text-overflow:ellipsis}.band small{display:block;font-size:13px;color:var(--on-ground-muted)}
.band.active{background:var(--contract)}
.band.approved,.band.check{background:var(--contract-soft);box-shadow:inset 0 0 0 1.5px var(--main)}
.band.prep{background:#fff;border:1.5px dashed var(--main)}
.band.ghost{background:transparent;border:1.5px dashed var(--input);color:var(--main);display:flex;align-items:center;gap:6px;font-weight:600;font-size:14px}
.band[aria-current]{box-shadow:inset 0 0 0 2.5px var(--text)}
.band .neq{position:absolute;right:6px;top:6px;height:20px;border-radius:10px;background:var(--text);color:#fff;font-size:12px;font-weight:700;padding:0 7px;line-height:20px}
.today{position:absolute;top:46px;bottom:-6px;width:0;border-left:2px solid var(--main);z-index:1}
.today span{position:absolute;bottom:-22px;left:-15px;white-space:nowrap;font-size:12px;font-weight:700;color:var(--main);background:var(--background);padding:0 3px}
.empty{height:48px;display:flex;align-items:center;color:var(--muted);padding-left:10px}
.lg{display:flex;gap:18px;flex-wrap:wrap;margin-top:34px;padding-left:4px;font-size:14px;color:var(--muted)}.lg span{display:inline-flex;align-items:center;gap:7px}
.lg i{display:block;width:22px;height:14px;border-radius:5px}
.mrow{grid-template-columns:70px 1fr auto}.mrow .sq{gap:4px}.mrow .d{width:28px;height:28px}.steps li:not(.now){font-size:0;gap:0}.steps li+li::before{width:14px;margin:0 5px}.rhead h2{font-size:28px;line-height:34px}
"""
S0,S1=D(2026,9,1),D(2027,6,30); SPAN=(S1-S0).days+1
def pc(d): return (d-S0).days/SPAN*100
ROWS=[("Palestra 1",[["K-2026-004","ghost"],["K-2026-013"]]),("Palestra 2",[["K-2026-007"],["K-2026-017"]]),("Sporti i Vogël",[["K-2026-009"]]),
      ("Fusha 2",[["K-2026-010"],["K-2026-016"]]),("Fusha e Qytezës",[])]
def band(no,cur):
    if no=="ghost":
        a,b=D(2027,1,1),S1
        return f'<span class="band ghost" style="left:{pc(a)}%;width:{pc(b)-pc(a)+.1}%">{icon("plus",16,2.4)}Rinovimi, pa përgatitur</span>'
    k=BY[no]; a,b=k["start"],k["end"]
    neq='<span class="neq">≠ 2</span>' if k["conflicts"] else ""
    return f'<span class="band {k["step"]}"{" aria-current=true" if no==cur else ""} style="left:{pc(a)}%;width:{pc(b)-pc(a)+.3}%"><strong>{k["party"]}</strong><small>{short(k)}</small>{neq}</span>'
def timeline(cur):
    rows=""
    for name,lanes in ROWS:
        n=sum(len([x for x in l if x!="ghost"]) for l in lanes)
        inner="".join(f'<div class="lane">{"".join(band(x,cur) for x in l)}</div>' for l in lanes) or '<div class="empty">Pa kontrata</div>'
        rows+=f'<div class="pl"><div class="n">{name}<small>{plural(n,"kontratë","kontrata") if n else "&nbsp;"}</small></div><div class="lanes">{inner}</div></div>'
    mo="".join(f"<span>{MONTH[m-1]}</span>" for m in (9,10,11,12,1,2,3,4,5,6))
    today=f'<span class="today" style="left:calc(104px + (100% - 104px) * {pc(TODAY)/100})"><span>Sot, 14 dhjetor</span></span>'
    lg=('<p class="lg"><span><i style="background:var(--contract)"></i>Aktive</span><span><i style="background:var(--contract-soft);box-shadow:inset 0 0 0 1.5px var(--main)"></i>Në kontroll ose e miratuar</span>'
        '<span><i style="border:1.5px dashed var(--main)"></i>Në përgatitje</span><span><i style="background:var(--text);width:auto;height:auto;color:#fff;font-size:11px;font-weight:700;padding:0 6px;border-radius:8px;font-style:normal">≠</i>Me konflikt</span></p>')
    return f'''<section class="tl"><h2>Sezoni<span>shtator 2026 – qershor 2027</span></h2><div class="grid"><div class="yr"><span>2026</span><span>2027</span></div><div class="mo">{mo}</div>{rows}{today}</div>{lg}</section>'''
L=lambda t:f'<a class="ln" href="#">{t}</a>'
WAIT=f"""<ul class="wait" aria-label="Çfarë pret, dhe kë">
<li><span class="ic">{icon("user-round",17)}</span><b>Stafi i QSK-së</b><span>{L("Klubi i veteranëve të futbollit")}: 2 konflikte, nis më 16 dhjetor · {L("Klubi i volejbollit")}: rinovimi, mbaron më 31 dhjetor</span></li>
<li><span class="ic">{icon("stamp",17)}</span><b>Përgjegjësi i autorizuar</b><span>{L("Klubi i hendbollit të vajzave")}: akti i nënshkruar, për aktivizim</span></li>
<li><span class="ic">{icon("users-round",17)}</span><b>Pala</b><span>{L("Shkolla e vallëzimit “Ritmi”")}: autorizimi i përfaqësueses</span></li></ul>"""
CSS_W="""
.wk{margin-top:30px}.wk header{display:flex;align-items:center;justify-content:space-between}.wk header .sb{display:flex;gap:4px;color:var(--main)}
.wk header .sb span{width:40px;height:40px;border-radius:10px;display:grid;place-items:center;background:#fff;border:1px solid var(--input)}
.wk header .sb span.t{width:auto;padding:0 12px;font-weight:600}
.wk .note{margin-top:6px;color:var(--muted)}
.wg{position:relative;display:grid;grid-template-columns:48px repeat(7,1fr);margin-top:12px}
.wg .dh{font-size:14px;line-height:18px;text-align:left;padding:0 0 8px 6px;color:var(--muted)}.wg .dh b{display:block;font-size:16px;color:var(--text)}.wg .dh.now b{color:var(--main)}
.wg .col{position:relative;height:270px;border-left:1px solid var(--border);background:repeating-linear-gradient(180deg,var(--border) 0 1px,transparent 1px 54px)}
.wg .hrs{position:relative;height:270px}.wg .hrs span{position:absolute;right:8px;font-size:12px;color:var(--muted);transform:translateY(-50%)}
.wg .e{position:absolute;left:3px;right:3px;border-radius:8px;padding:5px 6px;font-size:12px;line-height:15px;font-weight:500;overflow:hidden}
.wg .e .i{margin-bottom:2px}
.wg .mt{background:repeating-linear-gradient(-45deg,color-mix(in oklab,var(--no-ground) 45%,#fff) 0 7px,var(--no-ground) 7px 14px)}
.wg .bk{background:var(--tint)}.wg .ct{background:var(--contract)}
.wg .pr{left:34%;right:2px;background:var(--contract-soft);box-shadow:inset 0 0 0 2px var(--text);color:var(--text);font-weight:600;z-index:2}
.wg .pr .q{display:inline-block;background:var(--text);color:#fff;border-radius:8px;padding:0 5px;font-weight:700;margin-bottom:2px}
.wg .fr{border:1.5px dashed var(--main);color:var(--main);font-weight:600;background:#fff}
"""
def week():
    lo=8; px=54
    def y(t): h,m=map(int,t.split(":")); return (h+m/60-lo)*px
    days=[("hën",14),("mar",15),("mër",16),("enj",17),("pre",18),("sht",19),("die",20)]
    E={16:[("mt","08:00","12:00","wrench","Riparimi i ndriçimit"),("pr","10:00","11:30",None,"")],
       17:[("fr","10:00","11:30","plus","I lirë")],
       19:[("ct","10:00","12:00","file-pen-line","Shkolla e futbollit, kontratë")],
       20:[("bk","10:00","11:00","ticket",""),("pr","10:00","11:30",None,"")]}
    def ev(c,a,b,i,t):
        inner='<span class="q">≠</span>' if c=="pr" else f'{icon(i,14)}{t}'
        return f'<span class="e {c}" style="top:{y(a)}px;height:{y(b)-y(a)-2}px">{inner}</span>'
    head='<span></span>'+"".join(f'<span class="dh{" now" if d==14 else ""}">{n}<b>{d}</b></span>' for n,d in days)
    hrs='<div class="hrs">'+"".join(f'<span style="top:{(h-lo)*px}px">{h:02d}:00</span>' for h in range(9,13))+'</div>'
    cols="".join(f'<div class="col">{"".join(ev(*e) for e in E.get(d,[]))}</div>' for _,d in days)
    return f"""<section class="wk"><header><h2>Fusha 2, java e 14–20 dhjetorit</h2><span class="sb"><span>{icon("chevron-left",18)}</span><span class="t">Sot</span><span>{icon("chevron-right",18)}</span></span></header>
<p class="note">Datat e kësaj kontrate kanë kornizë, me ≠ kur përplasen. Me vija të ndërprera: koha e lirë ku mund të zhvendoset.</p>
<div class="wg">{head}{hrs}{cols}</div></section>"""
which=sys.argv[1] if len(sys.argv)>1 else "C"
if which=="C": page("C",CSS_C,f'{WAIT}<div class="cols"><div>{timeline("K-2026-004")}</div>{record_active(glyph=False,compact=True)}</div>',1560,TOOLS)
else: page("C-conflicts",CSS_C+CSS_W,f'{WAIT}<div class="cols"><div>{timeline("K-2026-016")}{week()}</div>{record_check(glyph=False,compact=True)}</div>',1790,TOOLS)
