"""The pictures of spec.md: what drawing C does not show. Same frame and values as common.py; the words follow
docs/fjalori.md, section "Kontratat" (Lëre jashtë kontratës, Rinovimi, ende pa u përgatitur, Në pritje pagese).
Run with ./shot-spec.sh <name> [width]."""
import sys
import common as cm
from common import *

cm.PAID[(2026, 12)] = "Në pritje pagese"
NIGHT_LOGO = "../../../../public/brand/qyteza-logo-night.svg"

# ---- additions to the look -------------------------------------------------------------------------------------------
CSS_S = """
.cols{display:grid;grid-template-columns:minmax(0,1fr) 460px;column-gap:24px;margin-top:4px;align-items:start}
.wait{display:grid;margin-top:18px}
.wait li{display:grid;grid-template-columns:32px 200px 1fr;column-gap:10px;align-items:center;padding:7px 8px;border-radius:12px;line-height:20px}
.wait .ic{width:32px;height:32px;border-radius:26%;background:var(--tint);color:var(--main);display:grid;place-items:center}
.wait b{font-weight:600}
.tl{margin-top:22px}.tl h2{padding-left:4px}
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
.band.approved,.band.check{background:var(--contract-soft);box-shadow:inset 0 0 0 1.5px var(--ring-c)}
.band.prep{background:var(--card);border:1.5px dashed var(--ring-c)}
.band.ghost{background:transparent;border:1.5px dashed var(--input);color:var(--ink);display:flex;align-items:center;gap:6px;font-weight:600;font-size:14px}
.band.pale{opacity:.4}
.band[aria-current]{box-shadow:inset 0 0 0 2.5px var(--text)}
.neq{position:absolute;right:6px;top:6px;height:20px;border-radius:10px;background:var(--text);color:var(--background);font-size:12px;font-weight:700;padding:0 7px;line-height:20px}
.today{position:absolute;top:46px;bottom:-6px;width:0;border-left:2px solid var(--ink);z-index:1}
.today span{position:absolute;bottom:-22px;left:-15px;white-space:nowrap;font-size:12px;font-weight:700;color:var(--ink);background:var(--background);padding:0 3px}
.empty{height:48px;display:flex;align-items:center;color:var(--muted);padding-left:10px}
.lg{display:flex;gap:18px;flex-wrap:wrap;margin-top:34px;padding-left:4px;font-size:14px;color:var(--muted)}.lg span{display:inline-flex;align-items:center;gap:7px}
.lg i{display:block;width:22px;height:14px;border-radius:5px}
.mrow{grid-template-columns:70px 1fr auto}.mrow .sq{gap:4px}.mrow .d{width:28px;height:28px}
.steps li:not(.now){font-size:0;gap:0}.steps li+li::before{width:14px;margin:0 5px}.rhead h2{font-size:28px;line-height:34px}
/* week */
.wk{margin-top:30px}.wk header{display:flex;align-items:center;justify-content:space-between}
.sb{display:flex;gap:4px;color:var(--ink)}.sb span{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;background:var(--tint)}.sb span.t{width:auto;padding:0 16px;font-weight:600}
.wk .note{margin-top:6px;color:var(--muted)}
.wg{position:relative;display:grid;grid-template-columns:48px repeat(7,1fr);margin-top:12px}
.wg .dh{font-size:14px;line-height:18px;padding:0 0 8px 6px;color:var(--muted)}.wg .dh b{display:block;font-size:16px;color:var(--text)}.wg .dh em{display:block;font-style:normal;font-size:12px}
.wg .col{position:relative;height:270px;border-left:1px solid var(--border);background:repeating-linear-gradient(180deg,var(--border) 0 1px,transparent 1px 54px)}
.wg .hrs{position:relative;height:270px}.wg .hrs span{position:absolute;right:8px;font-size:12px;color:var(--muted);transform:translateY(-50%)}
.wg .e{position:absolute;left:3px;right:3px;border-radius:8px;padding:5px 6px;font-size:12px;line-height:15px;font-weight:500;overflow:hidden}
.wg .e .i{margin-bottom:2px}
.wg .mt{background:repeating-linear-gradient(-45deg,color-mix(in oklab,var(--no-ground) 45%,var(--card)) 0 7px,var(--no-ground) 7px 14px)}
.wg .hb{background:var(--card);box-shadow:inset 0 0 0 1.5px var(--ink);right:36%}
.wg .ct{background:var(--contract)}.wg .bk{background:var(--tint)}
.wg .pr{left:34%;right:2px;background:var(--contract-soft);box-shadow:inset 0 0 0 2px var(--text);color:var(--text);font-weight:600;z-index:2}
.wg .pr.ok{box-shadow:inset 0 0 0 1.5px var(--ring-c);left:3px}
.wg .q{display:inline-block;background:var(--text);color:var(--background);border-radius:8px;padding:0 5px;font-weight:700;margin-bottom:2px}
.wg .fr{border:1.5px dashed var(--ink);color:var(--ink);font-weight:600;background:var(--card);right:36%}
/* record parts */
.btn.tinted{color:var(--ink)}
.btn[aria-disabled]{background:var(--no-ground);color:var(--muted)}
.why.note{font-weight:400;color:var(--muted)}.why.note .i{color:var(--muted)}
.d.moved{background:var(--contract-soft);box-shadow:inset 0 0 0 1.5px var(--ring-c)}
.d.moved::after{content:"";position:absolute;right:-6px;top:-7px;width:16px;height:16px;border-radius:50%;background:var(--main) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12h14M13 6l6 6-6 6'/%3E%3C/svg%3E") center/10px no-repeat}
.d.clash::after{background:var(--text);color:var(--background)}
.d.next{background:var(--card);box-shadow:inset 0 0 0 1.5px var(--ring-c)}
.d.prop{box-shadow:inset 0 0 0 1.5px var(--ring-c)}
.d.clash{background:var(--card)}
.legend .d.moved::after{display:none}
.res{margin-top:14px;display:grid;row-gap:6px}.res h4{font-size:15px;font-weight:600;color:var(--muted)}
.res li{display:flex;gap:8px;align-items:flex-start;line-height:20px}.res .i{color:var(--ink);margin-top:1px}
.dnote{display:flex;gap:8px;align-items:flex-start;margin-top:10px;font-size:14px;line-height:20px;color:var(--muted)}.dnote .i{margin-top:1px}
.renew{display:flex;gap:8px;align-items:center;margin-top:12px}.renew .i{color:var(--ink)}
.docs .miss{color:var(--muted)}.docs .miss .i{color:var(--muted)}.docs li.miss{border:1.5px dashed var(--input);border-radius:10px;padding:7px 10px;margin:4px 0}
.cf{background:var(--card);border-color:var(--text)}
.sheet{background:var(--card)}
"""

# night: the values of .dark in globals.css; the grounds of a contract are the ones of KIND_GROUNDS in the calendar
CSS_DARK = """
:root{--text:oklch(.955 .01 190);--main:oklch(.5034 .0798 205.29);--main-strong:oklch(.5561 .088 204.08);--main-muted:oklch(.9216 .0256 187.65);
--ink:oklch(.8205 .0687 191.24);--ring-c:var(--ink);--tint:oklch(.285 .028 210);--tint-strong:oklch(.33 .034 210);--background:oklch(.165 .016 215);--card:oklch(.213 .02 213);
--muted:oklch(.765 .02 200);--on-ground-muted:oklch(.86 .015 195);--border:oklch(.305 .024 211);--input:oklch(.6 .03 205);--no-ground:oklch(.305 .024 211);
--shadow-sheet:0 12px 32px -16px rgb(0 0 0/.7);--sidebar:oklch(.19 .02 214);
--contract:color-mix(in oklab,var(--main) 62%,var(--card));--contract-soft:color-mix(in oklab,var(--main) 22%,var(--card));
--futboll:oklch(.744 .0972 158.36);--futboll-ground:oklch(.3488 .0373 153.11)}
body{background:var(--sidebar)}
.find,.search,.filter{background:var(--card)!important}.find kbd{border-color:oklch(.8205 .0687 191.24/.3)}
.find,.bar,nav .i,.search .i,.filter .i,.st .i,.rhead h2,.why .i,.cf .with .i,.docs .i,.fd .i,.wait .ic,.ln,h1{color:var(--ink)}
.ln{text-decoration-color:oklch(.8205 .0687 191.24/.4)}
.who>span{background:var(--card);color:var(--ink)}
nav [aria-current]{background:var(--main)}
.steps .now .dot{background:var(--card);border-color:var(--ink)}.steps .now .dot::after{background:var(--ink)}.steps .done .dot{background:var(--ink);color:var(--card)}
.steps li+li::before{background:oklch(.8205 .0687 191.24/.35)}
.floor{border-color:var(--ink)}.demo{color:oklch(.3053 .0364 212.78)}
"""
LIGHT_VARS = ":root{--ink:var(--main);--ring-c:var(--main);--card:#fff}"


def frame(name, css, content, height, tools=TOOLS, dark=False, scrim="", after=""):
    page(name, LIGHT_VARS + CSS_S + css + (CSS_DARK if dark else ""), content, height, tools, scrim)
    p = HERE / f"{name}.html"
    t = p.read_text()
    if dark:
        t = t.replace("qyteza-logo.svg", "qyteza-logo-night.svg").replace('<html lang="sq">', '<html lang="sq" class="dark">')
    t = t.replace("</body>", after + "</body>")
    p.write_text(t)


# ---- the season --------------------------------------------------------------------------------------------------------
S0, S1 = D(2026, 9, 1), D(2027, 6, 30)
SPAN = (S1 - S0).days + 1
def pc(d): return (d - S0).days / SPAN * 100

ROWS = [("Palestra 1", [["K-2026-004", "ghost"], ["K-2026-013"]]), ("Palestra 2", [["K-2026-007"], ["K-2026-017"]]),
        ("Sporti i Vogël", [["K-2026-009"]]), ("Fusha 2", [["K-2026-010"], ["K-2026-016"]]), ("Fusha e Qytezës", [])]


def band(no, cur, over):
    if no == "ghost":
        a, b = D(2027, 1, 1), S1
        return f'<span class="band ghost" style="left:{pc(a)}%;width:{pc(b)-pc(a)+.1}%">{icon("plus",16,2.4)}Rinovimi, ende pa u përgatitur</span>'
    k = dict(BY[no], **over.get(no, {}))
    a, b = k["start"], k["end"]
    n = k.get("neq", len(k["conflicts"]))
    neq = f'<span class="neq">≠ {n}</span>' if n else ""
    pale = " pale" if k.get("pale") else ""
    return (f'<span class="band {k["step"]}{pale}"{" aria-current=true" if no==cur else ""} style="left:{pc(a)}%;width:{pc(b)-pc(a)+.3}%">'
            f'<strong>{k["party"]}</strong><small>{short(k)}</small>{neq}</span>')


def timeline(cur, over=None):
    over = over or {}
    rows = ""
    for name, lanes in ROWS:
        n = sum(len([x for x in l if x != "ghost"]) for l in lanes)
        inner = "".join(f'<div class="lane">{"".join(band(x,cur,over) for x in l)}</div>' for l in lanes) or '<div class="empty">Pa kontrata</div>'
        rows += f'<div class="pl"><div class="n">{name}<small>{plural(n,"kontratë","kontrata") if n else "&nbsp;"}</small></div><div class="lanes">{inner}</div></div>'
    mo = "".join(f"<span>{MONTH[m-1]}</span>" for m in (9, 10, 11, 12, 1, 2, 3, 4, 5, 6))
    today = f'<span class="today" style="left:calc(104px + (100% - 104px) * {pc(TODAY)/100})"><span>Sot, 14 dhjetor</span></span>'
    lg = ('<p class="lg"><span><i style="background:var(--contract)"></i>Aktive</span><span><i style="background:var(--contract-soft);box-shadow:inset 0 0 0 1.5px var(--ring-c)"></i>Në kontroll ose e miratuar</span>'
          '<span><i style="border:1.5px dashed var(--ring-c)"></i>Në përgatitje</span><span><i style="background:var(--text);width:auto;height:auto;color:var(--background);font-size:11px;font-weight:700;padding:0 6px;border-radius:8px;font-style:normal">≠</i>Me konflikt</span></p>')
    return f'<section class="tl"><h2>Sezoni<span>shtator 2026 – qershor 2027</span></h2><div class="grid"><div class="yr"><span>2026</span><span>2027</span></div><div class="mo">{mo}</div>{rows}{today}</div>{lg}</section>'


L = lambda t: f'<a class="ln" href="#">{t}</a>'
def wait(vet="2 konflikte, nis më 16 dhjetor"):
    return f"""<ul class="wait" aria-label="Çfarë pret, dhe kë">
<li><span class="ic">{icon("user-round",17)}</span><b>Stafi i QSK-së</b><span>{L("Klubi i veteranëve të futbollit")}: {vet} · {L("Klubi i volejbollit")}: rinovimi, mbaron më 31 dhjetor</span></li>
<li><span class="ic">{icon("stamp",17)}</span><b>Përgjegjësi i autorizuar</b><span>{L("Klubi i hendbollit të vajzave")}: akti i nënshkruar, për aktivizim</span></li>
<li><span class="ic">{icon("users-round",17)}</span><b>Pala</b><span>{L("Shkolla e vallëzimit “Ritmi”")}: autorizimi i përfaqësueses</span></li></ul>"""


def week(title, days, entries, today=None, hol=()):
    lo, px = 8, 54
    def y(t): h, m = map(int, t.split(":")); return (h + m / 60 - lo) * px
    def ev(c, a, b, i, t):
        inner = '<span class="q">≠</span>' if c == "pr" else (f'{icon(i,14)}{t}' if i else t)
        return f'<span class="e {c}" style="top:{y(a)}px;height:{y(b)-y(a)-2}px">{inner}</span>'
    head = '<span></span>' + "".join(f'<span class="dh">{n}<b>{d}</b>{"<em>festë zyrtare</em>" if d in hol else ""}</span>' for n, d in days)
    hrs = '<div class="hrs">' + "".join(f'<span style="top:{(h-lo)*px}px">{h:02d}:00</span>' for h in range(9, 13)) + '</div>'
    cols = "".join(f'<div class="col">{"".join(ev(*e) for e in entries.get(d,[]))}</div>' for _, d in days)
    return f"""<section class="wk"><header><h2>{title}</h2><span class="sb"><span>{icon("chevron-left",18)}</span><span class="t">Sot</span><span>{icon("chevron-right",18)}</span></span></header>
<p class="note">Datat e kësaj kontrate kanë kornizë, me ≠ kur përplasen. Me vija të ndërprera: koha e lirë ku mund të zhvendoset.</p>
<div class="wg">{head}{hrs}{cols}</div></section>"""


# ---- record parts --------------------------------------------------------------------------------------------------------
def head(k, status_icon, status_text, now, extra=""):
    st = f'<span class="st">{icon(status_icon,17)}<span>{status_text}</span></span>'
    out = ""
    for i, s in enumerate(("Përgatitje", "Kontroll dhe miratim", "Aktivizim", "Ndryshim ose mbyllje")):
        c = "done" if i < now else "now" if i == now else "later"
        out += f'<li class="{c}"><span class="dot">{icon("check",11,3.5) if c=="done" else ""}</span>{s}</li>'
    return (f'<div class="rhead"><div class="no"><span>{k["no"]}</span>{st}</div><h2>{k["party"]}</h2>'
            f'<p class="sub">{k["place"]} · {pattern(k)}</p><ol class="steps">{out}</ol>{extra}</div>')


def btn(label, kind="solid", ic=None, disabled=False, chevron=False, sm=False):
    dis = ' aria-disabled="true"' if disabled else ""
    i = icon("lock", 17) if disabled else (icon(ic, 18) if ic else "")
    return f'<button class="btn {kind}{" sm" if sm else ""}"{dis}>{i}{label}{icon("chevron-down",18) if chevron else ""}</button>'


def nextstep(text, buttons="", why="", note="", after=""):
    w = f'<p class="why">{icon("info",18)}<span>{why}</span></p>' if why else ""
    n = f'<p class="why note">{icon("flask-conical",17)}<span>{note}</span></p>' if note else ""
    acts = f'<div class="acts">{buttons}</div>' if buttons else ""
    return f'<section class="rsec next"><h3>Hapi i radhës</h3><p>{text}</p>{acts}{w}{n}{after}</section>'


def conflict_card(when, time, ic, with_, hint, strip_args=None, move=True):
    s = cm.strip(*strip_args) if strip_args else ""
    mv = btn("Zhvendos datën", "tinted", "calendar-arrow-right", sm=True) if move else ""
    return (f'<div class="cf"><div class="when"><strong>{when}</strong><span class="muted">{time}</span></div>'
            f'<p class="with">{icon(ic,17)}<span>{with_}</span></p>{s}<div class="opts">{mv}{btn("Lëre jashtë kontratës","tinted","calendar-x-2",sm=True)}</div>'
            f'<p class="hint">{hint}</p></div>')


DEMO_DATES = "Vetëm në demo: mësimi në shkolla, kurset dhe rezervimet janë deri më 23 dhjetor. Datat pas 23 dhjetorit kontrollohen vetëm me kontratat e tjera."


def squares(ds, kind_of):
    return "".join(f'<span class="d {kind_of(d)}">{d.day}</span>' for d in ds)


def month_rows(rows):
    return '<div class="months">' + "".join(
        f'<div class="mrow"><span class="m">{m}</span><div class="sq">{sq}</div>{f"<div class=amt><b>{a}</b><small>{s}</small></div>" if a else "<span></span>"}</div>'
        for m, sq, a, s in rows) + "</div>"


def legend_of(items):
    return '<p class="legend">' + "".join(f'<span><i class="d {c}"></i>{t}</span>' for c, t in items) + "</p>"


VET = BY["K-2026-016"]; V = BY["K-2026-004"]; HB = BY["K-2026-013"]; RI = BY["K-2026-017"]; BB = BY["K-2026-007"]


def vet_squares(moved=True):
    def kind(d):
        if d == D(2026, 12, 23): return "clash"
        if d == D(2026, 12, 20): return "out"
        if d in VET["holidays"]: return "out"
        return "prop"
    dec = [D(2026, 12, 17), D(2026, 12, 20), D(2026, 12, 23), D(2026, 12, 27), D(2026, 12, 30)]
    dec_html = '<span class="d moved">17</span>' + squares(dec[1:], kind)
    jan = [d for d in VET["all"] if d.month == 1]; feb = [d for d in VET["all"] if d.month == 2]
    return month_rows([("Dhjetor", dec_html, "", ""), ("Janar 2027", squares(jan, kind), "", ""), ("Shkurt", squares(feb, kind), "", "")])


def record_approved_conflict(strip=False):
    k = VET
    s = (8, 13, [("10:00", "11:00", "bk", "Rezervimi"), ("10:00", "11:30", "ct", "Kontrata")]) if strip else None
    return f"""<article class="sheet rec">{head(k,"stamp","Miratuar · Në pritje aktivizimi · 1 konflikt",2)}
{nextstep("Një datë përplaset me një rezervim të ri. Zgjidheni para aktivizimit.", btn("Regjistro aktin","tinted",disabled=True),
          "Nuk mund të aktivizohet ende: 23 dhjetori përplaset me një rezervim të ri.", "Vetëm në demo: aktin e regjistron përgjegjësi i autorizuar.")}
<section class="rsec"><h3>Konfliktet<span>1 i hapur</span></h3>
{conflict_card("E mërkurë, 23 dhjetor","10:00–11:30","ticket",'Përplaset me një rezervim në pritje pagese, 10:00–11:00 <span class="muted">(Elira Daci)</span>.',"I lirë po atë ditë: 11:00–12:30",s)}
<div class="res"><h4>Të zgjidhura</h4><ul>
<li>{icon("calendar-arrow-right",17)}<span>16 dhjetor, zhvendosur te e enjtja, 17 dhjetor, 10:00–11:30</span></li>
<li>{icon("calendar-x-2",17)}<span>20 dhjetor, lënë jashtë kontratës</span></li></ul></div></section>
<section class="rsec"><h3>Datat e gjeneruara<span>57 nga modeli javor</span></h3>
<p style="margin-top:6px">53 data hyjnë në kontratë, gjithsej {lek(53*2700)}. Lënë jashtë: 20 dhjetori, me konflikt, dhe 14 marsi, 28 marsi e 2 maji, festa zyrtare. Detyrimet krijohen në aktivizim.</p>
{legend_of((("prop","E propozuar"),("moved","E zhvendosur"),("clash","Me konflikt"),("out","E lënë jashtë")))}{vet_squares()}
<p style="margin-top:8px"><a class="ln" href="#">Shfaq 4 muaj të tjerë</a></p>
<p class="dnote">{icon("flask-conical",16)}<span>{DEMO_DATES}</span></p></section>
{cm.folded(("Të dhënat","Ilir Tona, 069 000 00 81 · 1 800 lekë në orë"),("Dokumentet","3"),("Historiku","Miratuar sot, 15:40"))}</article>"""


def approved_conflict():
    over = {"K-2026-016": dict(step="approved", neq=1)}
    days = [("hën", 21), ("mar", 22), ("mër", 23), ("enj", 24), ("pre", 25), ("sht", 26), ("die", 27)]
    E = {23: [("hb", "10:00", "11:00", "ticket", ""), ("fr", "11:00", "12:30", "plus", "I lirë"), ("pr", "10:00", "11:30", None, "")],
         26: [("ct", "10:00", "12:00", "file-pen-line", "Shkolla e futbollit, kontratë")],
         27: [("pr ok", "10:00", "11:30", None, "")]}
    content = (f'{wait("1 konflikt i ri, para aktivizimit")}<div class="cols"><div>{timeline("K-2026-016", over)}'
               f'{week("Fusha 2, java e 21–27 dhjetorit", days, E, hol=(25,))}</div>{record_approved_conflict()}</div>')
    frame("C-approved-conflict", "", content, 1720)


# ---- the record in every state: a board ---------------------------------------------------------------------------------
BOARD = """
body{width:1440px;background:var(--background)}main{left:0;top:0;border-radius:0;padding:32px}
.board{display:grid;grid-template-columns:repeat(3,436px);gap:28px 30px;align-items:start;margin-top:20px}
.cap{font-size:13px;line-height:18px;font-weight:600;color:var(--muted);margin:0 0 8px 4px;letter-spacing:.01em}
.cap code{font:600 12px/18px ui-monospace,Menlo,monospace;color:var(--ink);background:var(--tint);border-radius:5px;padding:0 5px}
.rec .rhead{padding:18px 22px 16px}.rec .rsec{padding:16px 22px}.rhead h2{font-size:26px;line-height:31px}
.board h1{font-size:30px;line-height:34px}.board-lead{color:var(--muted);margin-top:6px;max-width:900px}
aside,.bar,.head{display:none}
"""


def card(cap, inner):
    return f'<div><p class="cap">{cap}</p>{inner}</div>'


def states_board():
    renew_line = f'<p class="renew">{icon("refresh-cw",17)}<span>Rinovimi: {L("K-2026-018")}, në përgatitje.</span></p>'
    R18 = dict(V, no="K-2026-018", start=D(2027, 1, 1), end=D(2027, 6, 30))
    docs_missing = ('<section class="rsec"><h3>Dokumentet<span>1 nga 2</span></h3><ul class="docs">'
                    f'<li>{icon("file-text",18)}<span>Kërkesa e palës</span><small>PDF · 9 dhjetor 2026</small></li>'
                    f'<li class="miss">{icon("file-question",18)}<span>Autorizimi i përfaqësueses</span><small>Mungon</small></li></ul></section>')
    prep_dates = ('<section class="rsec"><h3>Datat<span>nga modeli javor</span></h3><p style="margin-top:6px">Modeli jep 48 data, nga 12 janari deri më 25 qershor 2027. '
                  'Gjenerohen dhe kontrollohen për konflikte kur kontrata dërgohet në kontroll.</p></section>')
    items = [
        ("1 · <code>preparation</code>, a document missing · waits for Pala",
         f'<article class="sheet rec">{head(RI,"file-pen-line","Në përgatitje · mungon 1 dokument",0)}'
         + nextstep("Mungon autorizimi i përfaqësueses. Kur pala ta sjellë, kontrata mund të dërgohet në kontroll.",
                    btn("Shëno dokumentin të marrë", "tinted", "file-check"), note="Vetëm në demo: dokumentin e sjell pala.")
         + docs_missing + prep_dates + "</article>"),
        ("2 · <code>preparation</code>, complete · waits for Stafi i QSK-së",
         f'<article class="sheet rec">{head(RI,"file-pen-line","Në përgatitje",0)}'
         + nextstep("Dokumentet janë gati. Dërgojeni në kontroll: datat gjenerohen dhe kontrollohen për konflikte.",
                    btn("Dërgo në kontroll", "solid", "calendar-search"))
         + prep_dates + "</article>"),
        ("3 · <code>preparation</code>, a renewal just prepared (<code>renewalOf</code>)",
         f'<article class="sheet rec">{head(R18,"file-pen-line","Në përgatitje · rinovim",0)}'
         + nextstep("Dokumentet janë gati. Dërgojeni në kontroll: datat gjenerohen dhe kontrollohen për konflikte.",
                    btn("Dërgo në kontroll", "solid", "calendar-search"),
                    after=f'<p class="renew">{icon("history",17)}<span>Rinovim i {L("K-2026-004")}, që mbaron më 31 dhjetor.</span></p>')
         + '<section class="rsec"><h3>Datat<span>nga modeli javor</span></h3><p style="margin-top:6px">Modeli jep 26 data, nga 5 janari deri më 29 qershor 2027. Gjenerohen dhe kontrollohen për konflikte kur kontrata dërgohet në kontroll.</p></section></article>'),
        ("4 · <code>check</code>, conflicts open (drawn in C-conflicts)",
         f'<article class="sheet rec">{head(VET,"calendar-search","Në kontroll · 2 konflikte",1)}'
         + nextstep("Zgjidhni 2 konfliktet: zhvendoseni datën ose lëreni jashtë kontratës. Pastaj kontrata miratohet dhe kalon te përgjegjësi i autorizuar për aktivizim.",
                    btn("Mirato kontratën", disabled=True),
                    "Nuk mund të miratohet ende: 2 data përplasen me një mirëmbajtje dhe me një rezervim. Kontrata nis më 16 dhjetor, pas 2 ditësh.")
         + "</article>"),
        ("5 · <code>check</code>, no conflict",
         f'<article class="sheet rec">{head(VET,"calendar-search","Në kontroll · pa konflikte",1)}'
         + nextstep("Asnjë konflikt. Kontrata mund të miratohet. Pas miratimit, kalon te përgjegjësi i autorizuar për aktivizim.",
                    btn("Mirato kontratën", "solid", "check"))
         + f'<section class="rsec"><h3>Konfliktet<span>asnjë i hapur</span></h3><div class="res"><h4>Të zgjidhura</h4><ul>'
         f'<li>{icon("calendar-arrow-right",17)}<span>16 dhjetor, zhvendosur te e enjtja, 17 dhjetor, 10:00–11:30</span></li>'
         f'<li>{icon("calendar-x-2",17)}<span>20 dhjetor, lënë jashtë kontratës</span></li></ul></div></section></article>'),
        ("6 · <code>approved</code>, no conflict · dates after 23 Dec",
         f'<article class="sheet rec">{head(HB,"stamp","Miratuar · Në pritje aktivizimi",2)}'
         + nextstep("Pret aktin e nënshkruar. Kur akti regjistrohet, 25 data zënë vend në kalendar dhe krijohen detyrimet e 6 muajve.",
                    btn("Regjistro aktin", "tinted", "stamp"), note="Vetëm në demo: aktin e regjistron përgjegjësi i autorizuar.")
         + f'<section class="rsec"><h3>Datat e gjeneruara<span>25 nga modeli javor</span></h3><p style="margin-top:6px">25 data hyjnë në kontratë, gjithsej {lek(25*2250)}. Asnjë konflikt me kontratat e tjera.</p>'
         f'<p class="dnote">{icon("flask-conical",16)}<span>Vetëm në demo: mësimi në shkolla, kurset dhe rezervimet janë deri më 23 dhjetor, prandaj datat nga 7 janari kontrollohen vetëm me kontratat e tjera.</span></p></section></article>'),
        ("7 · <code>approved</code>, a new conflict (a booking made after approval)",
         f'<article class="sheet rec">{head(VET,"stamp","Miratuar · Në pritje aktivizimi · 1 konflikt",2)}'
         + nextstep("Një datë përplaset me një rezervim të ri. Zgjidheni para aktivizimit.", btn("Regjistro aktin", "tinted", disabled=True),
                    "Nuk mund të aktivizohet ende: 23 dhjetori përplaset me një rezervim të ri.", "Vetëm në demo: aktin e regjistron përgjegjësi i autorizuar.")
         + "</article>"),
        ("8 · <code>active</code>, ending, no renewal (drawn in C)",
         f'<article class="sheet rec">{head(V,"file-check","Aktive · mbaron më 31 dhjetor",3)}'
         + nextstep("Kontrata mbaron më 31 dhjetor, pas 17 ditësh. Nëse pala vazhdon, përgatitni rinovimin: datat e reja kontrollohen për konflikte si në një kontratë të re.",
                    btn("Përgatit rinovimin", "solid", "refresh-cw") + btn("Ndrysho kontratën", "tinted", chevron=True))
         + "</article>"),
        ("9 · <code>active</code>, otherwise (here: after the renewal)",
         f'<article class="sheet rec">{head(V,"file-check","Aktive · mbaron më 31 dhjetor",3)}'
         + nextstep("Asnjë hap në pritje.", btn("Ndrysho kontratën", "tinted", chevron=True), after=renew_line)
         + "</article>"),
    ]
    body = ('<h1>Kartela e kontratës në çdo gjendje</h1><p class="board-lead">Koka dhe “Hapi i radhës” për çdo rresht të tabelës së gjendjeve. '
            'Pjesa tjetër e kartelës është si në C dhe C-conflicts. Board for the builders; not a screen.</p>'
            '<div class="board">' + "".join(card(c, i) for c, i in items) + "</div>")
    frame("C-states", BOARD, body, 1900, tools="")


# ---- dialogs, the menu and the toast: a board ------------------------------------------------------------------------------
DLG = """
body{width:1440px}main{left:0;top:0;border-radius:0;padding:32px;background:color-mix(in oklab,var(--background) 66%,oklch(.3053 .0364 212.78))}
aside,.bar,.head{display:none}
.dboard{display:grid;grid-template-columns:500px 500px 356px;gap:20px;align-items:start}
.cap{font-size:13px;line-height:18px;font-weight:600;color:#fff;margin:0 0 8px 4px}
.dlg{background:var(--card);border-radius:16px;padding:24px;box-shadow:0 24px 48px -16px rgb(0 0 0/.35);display:grid;gap:20px}
.dlg h2{font-size:24px;line-height:28px;font-weight:700;letter-spacing:-.02em}.dlg .desc{font-size:16px;line-height:24px;margin-top:8px}
.fl{display:grid;gap:8px}.fl label{font-size:16px;font-weight:500}
.inp{height:44px;border:1px solid var(--input);border-radius:10px;padding:0 12px;display:flex;align-items:center;justify-content:space-between;font-size:16px;background:var(--card)}
.inp.ph{color:var(--muted)}.inp.bad{border-color:oklch(.4927 .1577 32.43);box-shadow:0 0 0 3px oklch(.4927 .1577 32.43/.15)}
.ta{height:96px;align-items:flex-start;padding-top:10px}
.err{color:oklch(.4927 .1577 32.43);font-size:14px;line-height:20px}
.fact{display:flex;gap:10px;align-items:center;background:var(--tint);border-radius:10px;padding:10px 12px}.fact .i{color:var(--ink)}
.foot2{display:flex;justify-content:flex-end;gap:10px}
.menu{background:var(--card);border-radius:12px;box-shadow:0 16px 36px -12px rgb(0 0 0/.35);padding:6px;width:260px;margin-top:8px;border:1px solid var(--border)}
.menu li{display:flex;gap:10px;align-items:center;height:40px;padding:0 10px;border-radius:8px;font-size:15px}.menu li .i{color:var(--ink)}
.menu li.on{background:var(--tint)}.menu li.off{color:var(--muted)}.menu li.off .i{color:var(--muted)}
.menu .lab{font-size:13px;color:var(--muted);padding:8px 10px 4px;font-weight:500}.menu hr{border:0;border-top:1px solid var(--border);margin:6px 0}
.toast{background:var(--card);border:1px solid var(--border);border-radius:10px;box-shadow:0 8px 24px -10px rgb(0 0 0/.3);padding:14px 16px;width:356px;display:flex;gap:10px;align-items:center;font-size:14px;line-height:20px}
.toast .i{color:var(--ink);flex:none}.toast span{flex:1}.toast b{background:var(--text);color:#fff;border-radius:8px;height:44px;display:grid;place-items:center;padding:0 12px;font-size:14px;white-space:nowrap}
.dates{border:1px solid var(--border);border-radius:12px;box-shadow:0 16px 36px -12px rgb(0 0 0/.3);background:var(--card);padding:6px;margin-top:-12px}
.dates .lab{font-size:13px;color:var(--muted);padding:6px 10px 2px;font-weight:600}.dates li{height:40px;display:flex;align-items:center;padding:0 10px;border-radius:8px;justify-content:space-between}.dates li.on{background:var(--tint)}
"""


def dialogs_board():
    act = f"""<div class="dlg"><div><h2>Regjistro aktin e nënshkruar</h2><p class="desc">Klubi i hendbollit të vajzave bëhet kontratë aktive: 25 data zënë vend në kalendarin e Palestrës 1 dhe krijohen detyrimet e 6 muajve.</p></div>
<div class="fl"><label>Numri i aktit ose referenca zyrtare</label><div class="inp ph">p.sh. Nr. prot. 1207</div></div>
<div class="fact">{icon("calendar-check",18)}<span>Data e aktit: sot, 14 dhjetor 2026</span></div>
<p class="why note" style="margin:0">{icon("flask-conical",17)}<span>Vetëm në demo: aktin e regjistron përgjegjësi i autorizuar. Data është ajo e demos.</span></p>
<div class="foot2"><button class="btn tinted">Mos e regjistro</button><button class="btn solid">Regjistro aktin</button></div></div>"""
    exc = f"""<div class="dlg"><div><h2>Shto përjashtim për një datë</h2><p class="desc">Data hiqet nga kalendari dhe Palestra 1 lirohet për atë orë. Datat e tjera të kontratës nuk ndryshojnë.</p></div>
<div class="fl"><label>Data</label><div class="inp">E martë, 22 dhjetor 2026, 17:00–18:00 {icon("chevron-down",18)}</div></div>
<div class="fl"><label>Arsyeja</label><div class="inp ta bad"></div><p class="err">Shkruani arsyen e përjashtimit.</p></div>
<div class="foot2"><button class="btn tinted">Mos e shto</button><button class="btn solid">Shto përjashtimin</button></div></div>
<p class="cap" style="margin-top:24px">The date list, open (only coming dates of the contract that are in the calendar)</p>
<ul class="dates" style="margin-top:0"><li class="lab">Dhjetor 2026</li><li>E martë, 15 dhjetor<span class="muted">17:00–18:00</span></li><li class="on">E martë, 22 dhjetor<span style="display:flex;gap:8px;align-items:center">17:00–18:00{icon("check",16)}</span></li></ul>"""
    menu = f"""<div style="display:flex;gap:8px">{btn("Ndrysho kontratën","tinted",chevron=True)}</div>
<ul class="menu"><li class="on">{icon("calendar-x-2",17)}Shto përjashtim</li><hr><li class="lab">Jo në këtë demo</li>
<li class="off">{icon("file-plus-2",17)}Shto aneks</li><li class="off">{icon("pause",17)}Pezullo kontratën</li><li class="off">{icon("archive",17)}Mbyll kontratën</li></ul>
<p class="cap" style="margin-top:36px">Toast after “Zhvendos datën” (8 s)</p>
<div class="toast">{icon("calendar-arrow-right",18)}<span>16 dhjetori u zhvendos te e enjtja, 17 dhjetor, 10:00–11:30.</span><b>Kthe mbrapsht</b></div>
<p class="cap" style="margin-top:24px">Toast after “Lëre jashtë kontratës”</p>
<div class="toast">{icon("calendar-x-2",18)}<span>20 dhjetori u la jashtë kontratës.</span><b>Kthe mbrapsht</b></div>
<p class="cap" style="margin-top:24px">Toast after “Përgatit rinovimin”</p>
<div class="toast">{icon("refresh-cw",18)}<span>Rinovimi u përgatit: K-2026-018, 1 janar – 30 qershor 2027.</span><b>Hap rinovimin</b></div>"""
    body = (f'<div class="dboard"><div><p class="cap">“Regjistro aktin” (approved, no conflict)</p>{act}</div>'
            f'<div><p class="cap">“Shto përjashtim”, after pressing it with no reason</p>{exc}</div><div><p class="cap">“Ndrysho kontratën”, open</p>{menu}</div></div>')
    frame("C-dialogs", DLG, body, 900, tools="")


# ---- the new contract -------------------------------------------------------------------------------------------------------
NEWC = """
.ns{position:absolute;top:0;right:0;bottom:0;width:512px;background:var(--card);box-shadow:-12px 0 32px -16px rgb(0 0 0/.3);display:flex;flex-direction:column;z-index:5}
.ns header{background:var(--tint);padding:22px 28px 20px;position:relative}.ns header h2{font-size:30px;line-height:34px;font-weight:700;letter-spacing:-.02em}
.ns header p{margin-top:6px;color:var(--on-ground-muted);font-size:16px;line-height:22px;padding-right:40px}.ns .x{position:absolute;right:12px;top:12px;width:44px;height:44px;display:grid;place-items:center;color:var(--ink)}
.ns form{flex:1;overflow:hidden;padding:20px 28px;display:grid;gap:26px;align-content:start}
.ns fieldset{border:0;display:grid;gap:14px}.ns legend{font-size:17px;font-weight:600;margin-bottom:2px}
.ns .two{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.fl{display:grid;gap:6px}.fl label{font-size:16px;font-weight:500}.fl .opt{font-weight:400;color:var(--muted)}
.inp{height:44px;border:1px solid var(--input);border-radius:10px;padding:0 12px;display:flex;align-items:center;justify-content:space-between;font-size:16px;background:var(--card)}
.inp .i{color:var(--ink)}
.days{display:flex;gap:6px}.days span{width:52px;height:44px;border-radius:10px;border:1px solid var(--input);display:grid;place-items:center;font-size:15px}
.days span.on{background:var(--tint);box-shadow:inset 0 0 0 1.5px var(--ink);border-color:transparent;font-weight:600;color:var(--ink)}
.fixed{display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-top:1px solid var(--border)}.fixed dt{color:var(--muted)}.fixed dd{font-weight:500;text-align:right}
.sum{border-radius:14px;background:var(--background);border:1px solid var(--border);padding:14px 16px;display:grid;gap:8px}
.sum h3{font-size:17px;font-weight:600}.sum li{display:flex;gap:8px;align-items:flex-start;line-height:20px}.sum .i{color:var(--ink);margin-top:1px}
.sum .neqi{display:inline-grid;place-items:center;flex:none;width:18px;height:18px;border-radius:50%;background:var(--text);color:var(--background);font-size:11px;font-weight:700;margin-top:1px}
.ns footer{border-top:1px solid var(--border);padding:16px 28px 20px;display:grid;gap:14px}
.ns footer .line{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}.ns footer .big{font-size:24px;line-height:28px;font-weight:700;letter-spacing:-.02em;white-space:nowrap}
.ns footer .acts{display:flex;gap:10px}
.dim{position:absolute;inset:0;background:oklch(.3053 .0364 212.78/.34);z-index:4}
"""


def new_contract():
    days = "".join(f'<span class="{"on" if d in ("hën","mër") else ""}">{d}</span>' for d in "hën mar mër enj pre sht die".split())
    sheet = f"""<div class="dim"></div><div class="ns"><header><h2>Kontratë e re</h2><p>Ruhet në përgatitje. Datat kontrollohen për konflikte kur e dërgoni në kontroll.</p><span class="x">{icon("x",20)}</span></header>
<form>
<dl class="fixed" style="border-top:0;padding-top:0"><dt>Numri</dt><dd>K-2026-018, jepet vetë</dd></dl>
<fieldset><legend>Pala</legend>
<div class="fl"><label>Emri i palës</label><div class="inp">Klubi i tenisit të tavolinës</div></div>
<div class="fl"><label>Lloji</label><div class="inp">Klub sportiv {icon("chevron-down",18)}</div></div>
<div class="two"><div class="fl"><label>Përfaqësuesi</label><div class="inp">Mirela Kote</div></div>
<div class="fl"><label>Telefoni <span class="opt">(nëse e keni)</span></label><div class="inp">069 000 00 88</div></div></div></fieldset>
<fieldset><legend>Ambienti dhe orari</legend>
<div class="fl"><label>Ambienti</label><div class="inp">Palestra 2 {icon("chevron-down",18)}</div></div>
<div class="fl"><label>Ditët e javës</label><div class="days" role="group">{days}</div></div>
<div class="two"><div class="fl"><label>Fillimi</label><div class="inp">18:30 {icon("chevron-down",18)}</div></div><div class="fl"><label>Mbarimi</label><div class="inp">20:00 {icon("chevron-down",18)}</div></div></div>
<div class="two"><div class="fl"><label>Nga</label><div class="inp">11.01.2027 {icon("calendar",18)}</div></div><div class="fl"><label>Deri</label><div class="inp">30.06.2027 {icon("calendar",18)}</div></div></div></fieldset>
<div class="sum" aria-live="polite"><h3>Datat nga modeli javor</h3><ul style="display:grid;gap:6px">
<li>{icon("calendar-days",17)}<span><b>50 data</b>, nga 11 janari deri më 30 qershor 2027.</span></li>
<li>{icon("calendar-x-2",17)}<span>Lënë jashtë: 22 marsi, festë zyrtare.</span></li>
<li><span class="neqi">≠</span><span><b>24 data përplasen</b>, të gjitha të hënave, me kontratën: Klubi i basketbollit, 19:00–20:30. Ndryshoni ditën ose orën që t’i shmangni, ose zgjidhini në kontroll.</span></li>
</ul><p class="dnote" style="margin-top:2px">{icon("flask-conical",16)}<span>{DEMO_DATES}</span></p></div>
<dl><div class="fixed"><dt>Tarifa</dt><dd>1 500 lekë në orë · 2 250 lekë për datë</dd></div><div class="fixed"><dt>Plani i pagesave</dt><dd>Çdo muaj, për datat e muajit</dd></div></dl>
<p class="why note" style="margin:0">{icon("flask-conical",17)}<span>Vetëm në demo: tarifa është ajo e ambientit dhe dokumentet shënohen të marra.</span></p>
</form>
<footer><div class="line"><div><p style="font-weight:600">49 data në kontratë</p><p class="muted">24 me konflikt, zgjidhen në kontroll</p></div><div style="text-align:right"><p class="big">{lek(49*2250)}</p><p class="muted">me tarifën demo</p></div></div>
<div class="acts"><button class="btn solid">Ruaj kontratën</button><button class="btn tinted">Mbyll</button></div></footer></div>"""
    content = f'{wait()}<div class="cols"><div>{timeline("K-2026-004")}</div>{cm.record_active(glyph=False,compact=True)}</div>'
    frame("C-new-contract", NEWC, content, 1500, after=sheet.replace("<div class=\"dim\"></div>", '<div class="dim" style="position:fixed"></div>'))


# ---- dark --------------------------------------------------------------------------------------------------------------------
def dark():
    days = [("hën", 14), ("mar", 15), ("mër", 16), ("enj", 17), ("pre", 18), ("sht", 19), ("die", 20)]
    E = {16: [("mt", "08:00", "12:00", "wrench", "Riparimi i ndriçimit"), ("pr", "10:00", "11:30", None, "")],
         17: [("fr", "10:00", "11:30", "plus", "I lirë")],
         19: [("ct", "10:00", "12:00", "file-pen-line", "Shkolla e futbollit, kontratë")],
         20: [("bk", "10:00", "11:00", "ticket", ""), ("pr", "10:00", "11:30", None, "")]}
    def kind(d):
        if d in VET["conflicts"]: return "clash"
        if d in VET["holidays"]: return "out"
        return "prop"
    rows = []
    for (y, m) in ((2026, 12), (2027, 1), (2027, 2)):
        ds = [d for d in VET["all"] if (d.year, d.month) == (y, m)]
        lab = MONTH[m - 1].capitalize() + (" 2027" if (y, m) == (2027, 1) else "")
        rows.append((lab, squares(ds, kind), "", ""))
    rec = f"""<article class="sheet rec">{head(VET,"calendar-search","Në kontroll · 2 konflikte",1)}
{nextstep("Zgjidhni 2 konfliktet: zhvendoseni datën ose lëreni jashtë kontratës. Pastaj kontrata miratohet dhe kalon te përgjegjësi i autorizuar për aktivizim.",
          btn("Mirato kontratën", disabled=True), "Nuk mund të miratohet ende: 2 data përplasen me një mirëmbajtje dhe me një rezervim. Kontrata nis më 16 dhjetor, pas 2 ditësh.")}
<section class="rsec"><h3>Konfliktet<span>2 të hapura</span></h3>
{conflict_card("E mërkurë, 16 dhjetor","10:00–11:30","wrench","Përplaset me mirëmbajtjen <b>“Riparimi i ndriçimit”</b>, 08:00–12:00.","I lirë: e enjte, 17 dhjetor, 10:00–11:30")}
{conflict_card("E diel, 20 dhjetor","10:00–11:30","ticket",'Përplaset me një rezervim të konfirmuar, 10:00–11:00 <span class="muted">(Taulant Biba)</span>.',"I lirë po atë ditë: 11:00–12:30")}</section>
<section class="rsec"><h3>Datat e gjeneruara<span>57 nga modeli javor</span></h3><p style="margin-top:6px">54 data hyjnë në kontratë, gjithsej {lek(54*2700)}. Lënë jashtë: 14 marsi, 28 marsi dhe 2 maji, festa zyrtare. Detyrimet krijohen në aktivizim.</p>
{legend_of((("prop","E propozuar"),("clash","Me konflikt"),("out","Festë zyrtare, lënë jashtë")))}{month_rows(rows)}
<p style="margin-top:8px"><a class="ln" href="#">Shfaq 4 muaj të tjerë</a></p></section>
{cm.folded(("Të dhënat","Ilir Tona, 069 000 00 81 · 1 800 lekë në orë"),("Dokumentet","3"),("Historiku","Datat u gjeneruan sot, 09:12"))}</article>"""
    content = f'{wait()}<div class="cols"><div>{timeline("K-2026-016")}{week("Fusha 2, java e 14–20 dhjetorit", days, E)}</div>{rec}</div>'
    frame("C-dark", ".wg .hb{right:36%}.rsec{border-color:var(--border)}", content, 1790, dark=True)


# ---- phone -------------------------------------------------------------------------------------------------------------------
PHONE = """
body{width:390px;background:var(--tint)}aside{display:none}
.bar{left:0;right:0;height:56px;padding:0 12px;gap:4px}.bar .find,.bar .who div{display:none}.bar .demo{margin:0 auto 0 4px;order:0}
main{left:0;top:56px;padding:20px 16px 0;border-top-left-radius:20px;border-top-right-radius:20px}
h1{font-size:36px;line-height:36px}.head{align-items:flex-start}.head p{font-size:15px}
.ptools{display:flex;gap:8px;margin-top:16px}.ptools .search{flex:1;width:auto;font-size:16px}.ptools .filter{width:44px;padding:0;justify-content:center}
.wait li{grid-template-columns:32px 1fr;row-gap:2px;padding:8px 0}.wait li>span:last-child{grid-column:2}
.blocks{margin-top:24px;display:grid;gap:22px}.blocks h2 span{margin-left:6px}
.place h3{display:flex;justify-content:space-between;font-size:16px;font-weight:600;padding:0 2px 8px}.place h3 small{font-size:14px;font-weight:400;color:var(--muted)}
.place ul{display:grid;gap:6px}
.row{position:relative;display:block;border-radius:12px;padding:10px 12px 10px;line-height:20px;min-height:64px}
.row strong{display:block;font-size:15px;padding-right:44px}.row small{display:block;font-size:14px;color:var(--on-ground-muted)}
.row .st{font-size:14px;margin-top:4px;gap:6px}.row .st .i{width:15px;height:15px}
.row.active{background:var(--contract)}.row.check,.row.approved{background:var(--contract-soft);box-shadow:inset 0 0 0 1.5px var(--ring-c)}
.row.prep{background:var(--card);border:1.5px dashed var(--ring-c)}.row.ghost{border:1.5px dashed var(--input);color:var(--ink);font-weight:600;display:flex;gap:8px;align-items:center;min-height:52px}
.row .neq{top:10px;right:10px}.row[aria-current]{box-shadow:inset 0 0 0 2.5px var(--text)}
.none{color:var(--muted);padding:2px 2px 0}
.mini{position:relative;height:6px;border-radius:3px;background:var(--border);margin-top:8px}.mini b{position:absolute;top:0;bottom:0;border-radius:3px;background:var(--ink)}.mini i{position:absolute;top:-3px;bottom:-3px;width:2px;background:var(--text);border-radius:1px}
"""


def prow(no, cur=None, over=None):
    k = dict(BY[no], **(over or {}))
    n = k.get("neq", len(k["conflicts"]))
    t, ic = cm.STATUS[k["step"]]
    extra = {"K-2026-004": " · mbaron më 31 dhjetor", "K-2026-016": " · 2 konflikte", "K-2026-017": " · mungon 1 dokument"}.get(no, "")
    neq = f'<span class="neq">≠ {n}</span>' if n else ""
    return (f'<li><a class="row {k["step"]}"{" aria-current=true" if no==cur else ""} href="#"><strong>{k["party"]}</strong>'
            f'<small>{short(k)} · {period(k)}</small><span class="st">{icon(ic,15)}<span>{t}{extra}</span></span>{neq}</a></li>')


def phone_main():
    blocks = ""
    for name, lanes in ROWS:
        nos = [x for l in lanes for x in l if x != "ghost"]
        nos.sort(key=lambda n: BY[n]["start"])
        rows = "".join(prow(n) for n in nos)
        if name == "Palestra 1":
            rows = prow("K-2026-004") + f'<li><a class="row ghost" href="#">{icon("plus",17,2.4)}Rinovimi i volejbollit, ende pa u përgatitur</a></li>' + prow("K-2026-013")
        cnt = plural(len(nos), "kontratë", "kontrata") if nos else ""
        body = f"<ul>{rows}</ul>" if nos else '<p class="none">Pa kontrata</p>'
        blocks += f'<section class="place"><h3>{name}<small>{cnt}</small></h3>{body}</section>'
    tools = f'<div class="ptools">{SEARCH}<button class="filter" aria-label="Filtro">{icon("list-filter",18)}</button></div>'
    newb = f'<button class="btn tinted" style="padding:0 14px">{icon("plus",18)}Kontratë e re</button>'
    content = f'{tools}{wait().replace(" · ", "<br>")}<div class="blocks"><h2>Sezoni<span>shtator 2026 – qershor 2027</span></h2>{blocks}</div>'
    name = "C-phone"
    page(name, LIGHT_VARS + CSS_S + PHONE, content, 1660, newb)
    p = HERE / f"{name}.html"; t = p.read_text()
    t = t.replace(f'<span class="ib">{icon("moon",20)}</span>', "").replace('<div class="find">', f'<span class="ib">{icon("panel-left",20)}</span><div class="find">', 1)
    t = t.replace('<span class="demo">', f'<span class="demo">', 1).replace(f'<span class="ib">{icon("bell",20)}</span>', f'<span class="ib">{icon("search",20)}</span><span class="ib">{icon("bell",20)}</span>', 1)
    p.write_text(t)


PREC = """
body{width:390px;background:oklch(.3053 .0364 212.78)}aside,.bar{display:none}
main{left:0;top:0;padding:0;border-radius:0;background:var(--card)}
.head{display:none}
.rec{border:0;border-radius:0;box-shadow:none}.rhead{padding:18px 20px 16px}.rhead .no{flex-wrap:wrap;row-gap:2px;padding-right:44px}
.rhead h2{font-size:28px;line-height:32px}.rsec{padding:18px 20px}
.x{position:absolute;right:8px;top:8px;width:44px;height:44px;display:grid;place-items:center;color:var(--ink);z-index:3}
.next .acts .btn{flex:1}
.cf{padding:14px 14px 16px}.cf .opts .btn{flex:1 1 auto}
.stripw{padding-left:0;padding-top:26px}.stripw .lb{top:0!important;height:18px;font-size:13px;display:flex;align-items:center;gap:6px}.stripw .lb+.lb{left:130px}.stripw .lb::before{content:"";width:16px;height:10px;border-radius:3px;background:repeating-linear-gradient(-45deg,color-mix(in oklab,var(--no-ground) 45%,#fff) 0 3px,var(--no-ground) 3px 6px)}.stripw .lb+.lb::before{background:var(--contract-soft);box-shadow:inset 0 0 0 1.5px var(--main)}.cf:nth-of-type(2) .stripw .lb:first-child::before{background:var(--tint)}
.mrow{grid-template-columns:1fr auto;row-gap:6px}.mrow .sq{grid-column:1/-1;grid-row:2}
.steps li:not(.now){font-size:0}
"""


def phone_record():
    def kind(d):
        if d in VET["conflicts"]: return "clash"
        if d in VET["holidays"]: return "out"
        return "prop"
    rows = []
    for (y, m) in ((2026, 12), (2027, 1), (2027, 2)):
        ds = [d for d in VET["all"] if (d.year, d.month) == (y, m)]
        n = len([d for d in ds if d not in VET["holidays"]])
        lab = MONTH[m - 1].capitalize() + (" 2027" if (y, m) == (2027, 1) else "")
        rows.append((lab, squares(ds, kind), lek(n * 2700), plural(n, "datë", "data")))
    rec = f"""<span class="x">{icon("x",20)}</span><article class="sheet rec">{head(VET,"calendar-search","Në kontroll · 2 konflikte",1)}
{nextstep("Zgjidhni 2 konfliktet: zhvendoseni datën ose lëreni jashtë kontratës. Pastaj kontrata miratohet dhe kalon te përgjegjësi i autorizuar për aktivizim.",
          btn("Mirato kontratën", disabled=True), "Nuk mund të miratohet ende: 2 data përplasen me një mirëmbajtje dhe me një rezervim. Kontrata nis më 16 dhjetor, pas 2 ditësh.")}
<section class="rsec"><h3>Konfliktet<span>2 të hapura</span></h3>
{conflict_card("E mërkurë, 16 dhjetor","10:00–11:30","wrench","Përplaset me mirëmbajtjen <b>“Riparimi i ndriçimit”</b>, 08:00–12:00.","I lirë: e enjte, 17 dhjetor, 10:00–11:30",(7,13,[("08:00","12:00","mt","Mirëmbajtja"),("10:00","11:30","ct","Kontrata")]))}
{conflict_card("E diel, 20 dhjetor","10:00–11:30","ticket",'Përplaset me një rezervim të konfirmuar, 10:00–11:00 <span class="muted">(Taulant Biba)</span>.',"I lirë po atë ditë: 11:00–12:30",(8,13,[("10:00","11:00","bk","Rezervimi"),("10:00","11:30","ct","Kontrata")]))}</section>
<section class="rsec"><h3>Datat e gjeneruara<span>57 nga modeli javor</span></h3><p style="margin-top:6px">54 data hyjnë në kontratë, gjithsej {lek(54*2700)}. Lënë jashtë: 14 marsi, 28 marsi dhe 2 maji, festa zyrtare. Detyrimet krijohen në aktivizim.</p>
{legend_of((("prop","E propozuar"),("clash","Me konflikt"),("out","Festë zyrtare, lënë jashtë")))}{month_rows(rows)}
<p style="margin-top:8px"><a class="ln" href="#">Shfaq 4 muaj të tjerë</a></p>
<p class="dnote">{icon("flask-conical",16)}<span>{DEMO_DATES}</span></p></section>
{cm.folded(("Të dhënat","Ilir Tona"),("Dokumentet","3"),("Historiku","Sot, 09:12"))}</article>"""
    page("C-phone-record", LIGHT_VARS + CSS_S + PREC, rec, 1960, "")


WHICH = dict(**{"C-approved-conflict": approved_conflict, "C-states": states_board, "C-dialogs": dialogs_board,
                "C-new-contract": new_contract, "C-dark": dark, "C-phone": phone_main, "C-phone-record": phone_record})
if __name__ == "__main__":
    WHICH[sys.argv[1]]()
