import re, math
L="/Users/gerikotori/Documents/PROJECTS/Side Quests/Qyteza e Femijeve/node_modules/lucide-react/dist/esm/icons/"
def icon(n,s=18,w=1.75):
    t=open(f"{L}{n}.mjs").read(); t=t[t.index("node: ["):t.index("__iconData.node")]; out=""
    for tag,attrs in re.findall(r'\[\s*"(\w+)",\s*\{(.*?)\}\s*\]',t,re.S):
        a=dict(re.findall(r'(\w+):\s*"([^"]*)"',attrs)); a.pop("key",None)
        out+=f"<{tag} "+" ".join(f'{k}="{v}"' for k,v in a.items())+"/>"
    return f'<svg class="i" width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{out}</svg>'

# ---- The floor. Real markings, in metres from the centre spot, right half of a 40 x 20 m hall.
def f(v): return f"{v:.3f}".rstrip("0").rstrip(".")
def ring(r,x=0,y=0): return f"M{f(x-r)} {f(y)}a{r} {r} 0 1 1 {2*r} 0a{r} {r} 0 1 1 {-2*r} 0Z"
def goal(r): # arc of radius r from each post (goal 3 m wide) on the goal line x=20
    return f"M20 {-1.5-r}A{r} {r} 0 0 0 {20-r} -1.5V1.5A{r} {r} 0 0 0 20 {1.5+r}"
HOOP=14-1.575; _dx=math.sqrt(6.75**2-6.6**2)
THREE=f"M14 -6.6H{f(HOOP-_dx)}A6.75 6.75 0 0 0 {f(HOOP-_dx)} 6.6H14"
KEY="M14 -2.45H8.2V2.45H14"
FT="M8.2 -1.8A1.8 1.8 0 0 0 8.2 1.8"
HALL="M0 -10V10M-30 -10H20V10H-30"
BASKET="M14 -7.5V7.5M-20 -7.5H14M-20 7.5H14"
VOLLEY="M-9 -4.5H9V4.5H-9M3 -4.5V4.5M-3 -4.5V4.5"

# ---- Course marks: each one is a circle and straight lines, on the 24 grid.
def pent(cx,cy,r,rot=-math.pi/2): return [(cx+r*math.cos(rot+2*math.pi*k/5),cy+r*math.sin(rot+2*math.pi*k/5)) for k in range(5)]
_in=pent(12,12,3.6); _out=pent(12,12,9)
MARK=dict(
 fut=f'<circle cx="12" cy="12" r="9"/><path d="M{"L".join(f"{x:.2f} {y:.2f}" for x,y in _in)}Z{"".join(f"M{a:.2f} {b:.2f}L{c:.2f} {d:.2f}" for (a,b),(c,d) in zip(_in,_out))}"/>',
 mat='<circle cx="12" cy="12" r="9"/><path d="M12 3L19.79 16.5H4.21Z"/>',
 pik='<circle cx="12" cy="8.2" r="5.2"/><circle cx="8.1" cy="15" r="5.2"/><circle cx="15.9" cy="15" r="5.2"/>',
 kit='<path d="M8.743 11.045A5.6 5.6 0 1 0 15.257 11.045A3.9 3.9 0 1 0 8.743 11.045Z"/><circle cx="12" cy="12.4" r="1.7"/><path d="M12 5V.8M9.6 17.4H14.4"/>')
NAMES=dict(pik="Pikturë",mat="Matematikë",kit="Kitarë",fut="Futboll")
def mark(c,s=40,solid=True):
    g=round(s*.64)
    return f'<span class="mark" style="--c:var(--{c});width:{s}px;height:{s}px"><svg width="{g}" height="{g}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true">{MARK[c]}</svg></span>'

CSS="""
:root{
 --paper:#fdfbf6;--sheet:#fff;--ink:#17343a;--ink-2:#4b6367;--line:#e3e4da;--line-2:#82938f;
 --main:#0e5e66;--main-2:#0a4a51;--tint:#e6f0ec;--on-main:#fff;--on-main-2:#c6dfdc;
 --pik:#cf5f47;--pik-g:#fbe6dd; --mat:#3d69b8;--mat-g:#e2ebf8; --kit:#7c3f66;--kit-g:#f3e4ec; --fut:#347a58;--fut-g:#e3efd8;
 --sun:#f4cd74;--sun-g:#fdf1d0;
 --r:6px;--ease-out:cubic-bezier(.23,1,.32,1)}
*{box-sizing:border-box;margin:0}
html{-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
body{font-family:"Hanken Grotesk",sans-serif;color:var(--ink);background:var(--paper);font-size:15px;line-height:1.4;font-variant-numeric:tabular-nums}
::selection{background:var(--sun);color:var(--ink)}
a{color:inherit;text-decoration:none}button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0}
:focus-visible{outline:2px solid var(--main);outline-offset:2px}
.i{flex:none;display:block}
h1,h2,h3{font-weight:600;line-height:1.15;letter-spacing:-.012em;text-wrap:balance}
.mark{flex:none;display:grid;place-items:center;border-radius:var(--r);background:var(--c);color:#fff}.mark svg{display:block}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:40px;padding:0 16px;border-radius:var(--r);font-weight:600;font-size:15px;white-space:nowrap;transition:transform 140ms var(--ease-out),background-color 140ms ease}
.btn:active{transform:scale(.98)}
.btn.p{background:var(--main);color:var(--on-main)}.btn.s{background:var(--sheet);box-shadow:inset 0 0 0 1px var(--line-2);color:var(--main-2)}.btn.t{color:var(--main-2)}
.btn.p:hover{background:var(--main-2)}.btn.s:hover{background:var(--tint)}.btn.t:hover{text-decoration:underline;text-underline-offset:4px}
.demo{display:inline-flex;align-items:center;height:26px;padding:0 10px;border-radius:4px;font-size:14px;font-weight:600;background:var(--sun);color:var(--ink);letter-spacing:0}
/* shell */
.app{display:grid;grid-template-columns:248px 1fr;height:100vh;min-height:760px;overflow:hidden}
aside{position:relative;background:var(--main);color:var(--on-main);display:flex;flex-direction:column;padding:0 12px;overflow:hidden}
.brand{padding:28px 12px 26px}.brand b{display:block;font-size:21px;line-height:1.15;letter-spacing:-.015em;font-weight:600}.brand span{display:block;margin-top:3px;color:var(--on-main-2)}
aside nav{display:grid;gap:2px;position:relative}aside nav a{display:flex;align-items:center;gap:12px;padding:0 12px;height:54px;border-radius:var(--r);transition:background-color 120ms ease}
aside nav span{font-size:14px;line-height:1.3;color:var(--on-main-2)}aside nav b{display:block;font-size:15px;font-weight:600;color:var(--on-main)}
aside nav a:hover{background:var(--main-2)}aside nav a[aria-current]{background:var(--paper)}aside nav a[aria-current] b{color:var(--main-2)}aside nav a[aria-current] .i{color:var(--main)}aside nav a[aria-current] span{color:var(--ink-2)}
aside :focus-visible{outline-color:var(--sun)}
.floor{position:absolute;left:0;bottom:64px;width:248px;height:300px;fill:none;stroke-width:1.25}.floor path{vector-effect:non-scaling-stroke}
.user{position:relative;margin:auto -12px 0;display:flex;align-items:center;gap:12px;padding:0 24px;height:64px;font-weight:500;background:var(--main-2)}.user span{width:32px;height:32px;border-radius:50%;background:var(--sun);color:var(--ink);display:grid;place-items:center;font-size:13px;font-weight:700}
main{padding:26px 32px 0;display:flex;flex-direction:column;min-width:0;height:100vh;overflow:hidden}
header{display:flex;justify-content:space-between;align-items:center}h1{font-size:36px;color:var(--main);letter-spacing:-.022em;line-height:1.1}
.tools{display:flex;align-items:center;gap:16px}.tools time{color:var(--ink-2)}
.status{display:inline-flex;align-items:center;gap:6px;font-weight:500;color:var(--ink)}.status .i{color:var(--main)}
@media (prefers-reduced-motion:reduce){*{transition-duration:.01ms!important;animation:none!important}}
"""
def side(cur):
    nav=[("clipboard-list","Aplikimet","Stafi i Qytezës"),("user-check","Prezenca","Instruktori"),("calendar-days","Kalendari i ambienteve","Recepsioni"),("users-round","Fëmijët e mi","Prindi")]
    return f'''<aside><div class="brand"><b>Qyteza e Fëmijëve</b><span>Korçë</span></div><nav aria-label="Ekranet">{"".join(f'<a href="#"{" aria-current=page" if k==cur else ""}>{icon(i,20)}<span><b>{a}</b>{b}</span></a>' for k,(i,a,b) in enumerate(nav))}</nav>
<svg class="floor" viewBox="0 0 248 300" aria-hidden="true"><g transform="translate(248 300) rotate(-90) scale(20)"><path d="M0 -1.8A1.8 1.8 0 0 1 1.8 0H0Z" fill="#f4cd74" stroke="none"/><path d="{ring(3)}" stroke="#f4cd74"/><path d="M0 -4.5H9V1M3 -4.5V1" stroke="#7fb8b4"/><path d="M0 -7.5H14V1M0 0{THREE}{KEY}{FT}M12.8 -.9V1{ring(.225,HOOP)}" stroke="#ffffff73"/></g></svg>
<div class="user"><span>PD</span>Përdorues demo</div></aside>'''
def page(title,css,body):
    return f"""<!doctype html><html lang="sq"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{title}</title>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400..800&display=block">
<style>{CSS}{css}</style></head><body>{body}</body></html>"""
