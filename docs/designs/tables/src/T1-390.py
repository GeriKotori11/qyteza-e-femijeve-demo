"""T1 on a phone: each row of the table is a row of the list, with the same twenty children."""
from common import *
def row(k):
    m=k["marks"]; g="".join(group(x,20) for x in k["groups"]) or '<span class="sub">Pa grup</span>'
    a=f'<span><span class="sub">Prezenca</span> <b>{m[0]}</b> <span class="sub">nga {sum(m)}</span></span>' if sum(m) else ""
    return f'<li><div class="l"><span class="n">{k["name"]}<span class="age">{k["age"]} vjeç</span></span>{a}</div><div class="gg">{g}</div><div class="l sub"><span>{k["parent"]}</span><span>{k["phone"]}</span></div></li>'
H=2330
phone("T1-390","Fëmijët",".gg{display:flex;gap:2px 14px;line-height:24px}.gg .g{gap:6px}",f'{mbar()}<div class="m"><h1>Fëmijët</h1><p class="when2">{TIME}</p>{mtools("Fëmija, prindi, telefoni ose grupi","Emri","up")}<p class="count"><b>{len(KIDS)}</b> fëmijë</p><ul class="cards">{"".join(map(row,KIDS[:20]))}</ul>{pager(f"1–20 nga {len(KIDS)} fëmijë",3)}</div>',H)
