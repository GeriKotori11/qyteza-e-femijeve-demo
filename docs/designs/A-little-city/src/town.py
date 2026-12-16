"""Little geometry kit: every building is a front profile pushed back along one oblique depth axis."""
import math, re, json, os
K=0.5  # depth -> screen: right K, up K
ICONS="/Users/gerikotori/Documents/PROJECTS/Side Quests/Qyteza e Femijeve/node_modules/lucide-react/dist/esm/icons/"

# ---- palette (the CSS variables in shared.css carry the same names) ----
C=dict(night="#0E1B57",dusk="#18308A",blue="#2450C4",rose="#FF9DB0",ember="#F2502E",sun="#FFC93C",
 teal="#16A39A",pitch="#17A567",snow="#F4F6FF",plum="#7A2C6B",sky="#8FB4FF",ground="#153A6B")
def rgb(h): h=h.lstrip('#'); return [int(h[i:i+2],16) for i in (0,2,4)]
def mix(a,b,t):
    a,b=rgb(C.get(a,a)),rgb(C.get(b,b)); return "#%02X%02X%02X"%tuple(round(x+(y-x)*t) for x,y in zip(a,b))
def col(c): return C.get(c,c)
def f(n): return ("%.1f"%n).rstrip('0').rstrip('.')
def pts(ps): return " ".join(f(x)+","+f(y) for x,y in ps)
def poly(ps,fill,extra=""): return f'<polygon points="{pts(ps)}" fill="{col(fill)}" {extra}/>'
def rect(x,y,w,h,fill,extra=""): return f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" fill="{col(fill)}" {extra}/>'
def circ(x,y,r,fill,extra=""): return f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="{col(fill)}" {extra}/>'
def icon(name,size=20,cls="",sw=2):
    s=open(ICONS+name+".mjs").read()
    out=""
    for tag,attrs in re.findall(r'\[\s*"(path|circle|rect|line|polyline)",\s*\{(.*?)\}\s*\]',s,re.S):
        a=re.findall(r'(\w+):\s*"([^"]*)"',attrs)
        out+=f"<{tag} "+" ".join(f'{k}="{v}"' for k,v in a if k!="key")+"/>"
    assert out,name
    return f'<svg class="i {cls}" width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{out}</svg>'

def solid(sx,sy,prof,d,c,front=None,side=None,roof=None,lit=.25):
    """prof: clockwise-on-screen outline [(x right, z up)] from bottom-left, up, over, down to bottom-right."""
    side=side or mix(c,"night",.52); roof=roof or mix(c,"snow",.42)
    o=K*d; P=[(sx+x,sy-z) for x,z in prof]; n=len(P); faces=[]
    for i in range(n):
        a,b=P[i],P[(i+1)%n]; dx,dy=b[0]-a[0],b[1]-a[1]; L=math.hypot(dx,dy)
        if L<.01: continue
        nx,ny=dy/L,-dx/L           # outward normal (screen, y down) for clockwise outline
        if nx-ny<=0.02: continue   # faces away from the depth direction (right, up)
        t=max(0,min(1,math.atan2(max(nx,0),max(-ny,0))/(math.pi/2)))
        if nx<0: shade=mix(roof,"snow",lit)
        else: shade=mix(roof,side,t)
        faces.append(((a[0]+b[0])/2,poly([a,b,(b[0]+o,b[1]-o),(a[0]+o,a[1]-o)],shade,f'stroke="{shade}" stroke-width=".7" stroke-linejoin="round"')))
    faces.sort(key=lambda q:q[0])
    return "".join(q[1] for q in faces)+poly(P,front or c)
def flat(w,h): return [(0,0),(0,h),(w,h),(w,0)]
def gable(w,h,r): return [(0,0),(0,h),(w/2,h+r),(w,h),(w,0)]
def vault(w,h,r,n=14): return [(0,0)]+[(w/2-w/2*math.cos(math.pi*i/n),h+r*math.sin(math.pi*i/n)) for i in range(n+1)]+[(w,0)]
def saw(w,h,r,n=3):
    out=[(0,0)]; s=w/n
    for i in range(n): out+=[(s*i,h+r),(s*(i+1),h)]   # steep glazed face on the left of each tooth
    return out+[(w,0)]
def crown(w,h,r=12,n=4):
    out=[(0,0),(0,h+r)]; u=w/(2*n-1)
    for i in range(n):
        out+=[(u*(2*i+1),h+r)]
        if i<n-1: out+=[(u*(2*i+1),h),(u*(2*i+2),h),(u*(2*i+2),h+r)]
    return out+[(w,0)]
def shadow(sx,sy,w,d,l=40,c="night",o=.35):
    k=K*d; return poly([(sx+w,sy),(sx+w+l,sy),(sx+w+l+k,sy-k),(sx+w+k,sy-k)],c,f'opacity="{o}"')

def win(x,y,w,h,state="on",frame="night"):
    if state=="on":
        return rect(x,y,w,h,"sun")
    if state=="held":
        return rect(x,y,w,h,"night")+rect(x,y+h/2,w,h/2,"sun")
    if state=="free":
        return rect(x-1,y-1,w+2,h+2,"none",f'stroke="{C["night"]}" stroke-width="2" stroke-dasharray="4.5 3.5"')+rect(x+5,y+5,w-10,h-10,"night")
    return rect(x,y,w,h,"night")
def person(x,y,s,c,head="#F3C7A4",sh=True):
    """pawn: x centre, y feet, s height"""
    r=s*.2; w=s*.27
    o=f'<ellipse cx="{f(x+s*.16)}" cy="{f(y)}" rx="{f(s*.36)}" ry="{f(s*.07)}" fill="{C["night"]}" opacity=".4"/>' if sh else ""
    o+=f'<path d="M{f(x-w)},{f(y)} L{f(x-w*.62)},{f(y-s*.5)} A{f(w*.62)},{f(w*.62)} 0 0 1 {f(x+w*.62)},{f(y-s*.5)} L{f(x+w)},{f(y)} Z" fill="{col(c)}"/>'
    return o+circ(x,y-s+r,r,head)
def tree(x,y,r,c="teal"):
    dk=mix(c,"night",.45)
    return f'<ellipse cx="{f(x+r*.5)}" cy="{f(y)}" rx="{f(r*.95)}" ry="{f(r*.2)}" fill="{C["night"]}" opacity=".35"/>'+rect(x-r*.09,y-r*1.1,r*.18,r*1.1,"night")+circ(x,y-r*1.7,r,c)+f'<path d="M{f(x)},{f(y-r*2.7)} A{f(r)},{f(r)} 0 0 1 {f(x)},{f(y-r*.7)} Z" fill="{dk}"/>'
def poplar(x,y,w,h,c="teal"):
    dk=mix(c,"night",.45); r=w/2
    return rect(x-1.5,y-8,3,8,"night")+f'<path d="M{f(x-r)},{f(y-6)} V{f(y-h+w)} Q{f(x-r)},{f(y-h+r*.6)} {f(x)},{f(y-h)} V{f(y-6)} Z" fill="{col(c)}"/><path d="M{f(x+r)},{f(y-6)} V{f(y-h+w)} Q{f(x+r)},{f(y-h+r*.6)} {f(x)},{f(y-h)} V{f(y-6)} Z" fill="{dk}"/>'
def G(sx,sy,x,y): return (sx+x+K*y, sy-K*y)
def ground(sx,sy,x,y,w,d,fill,extra=""): return poly([G(sx,sy,x,y),G(sx,sy,x+w,y),G(sx,sy,x+w,y+d),G(sx,sy,x,y+d)],fill,extra)
def pitch(sx,sy,w,d,c="pitch",n=8,court=False):
    lt,dk=mix(c,"sun",.16),c; line=f'fill="none" stroke="{C["snow"]}" stroke-width="2.4" stroke-linejoin="round"'
    o=ground(sx,sy,-14,-14,w+28,d+28,mix(c,"night",.35))
    for i in range(n): o+=ground(sx,sy,w*i/n,0,w/n+.4,d,lt if i%2 else dk)
    m=14
    o+=ground(sx,sy,m,m,w-2*m,d-2*m,"none",line)
    a,b=G(sx,sy,w/2,m),G(sx,sy,w/2,d-m)
    o+=f'<path d="M{f(a[0])},{f(a[1])} L{f(b[0])},{f(b[1])}" {line}/>'
    R=d*.17; ring=[G(sx,sy,w/2+R*math.cos(t*math.pi/24),d/2+R*math.sin(t*math.pi/24)) for t in range(48)]
    o+=poly(ring,"none",line)
    bd,bw=d*.5,w*.13
    for x0 in (m,w-m-bw): o+=ground(sx,sy,x0,d/2-bd/2,bw,bd,"none",line)
    return o
def goal(sx,sy,x,y0,y1,h,dirn):
    a,b=G(sx,sy,x,y0),G(sx,sy,x,y1); u=lambda p:(p[0],p[1]-h); e=lambda p:(p[0]+dirn*12,p[1])
    s=f'fill="none" stroke="{C["snow"]}" stroke-width="3" stroke-linejoin="round"'
    return poly([u(a),u(b),e(b),e(a)],"snow",'opacity=".28"')+f'<path d="M{f(a[0])},{f(a[1])} L{pts([u(a)])} L{pts([u(b)])} L{pts([b])}" {s}/>'
def mast(x,y,h,tx,ty,rx,ry):
    """floodlight: mast foot x,y; light pool centre tx,ty radius rx,ry"""
    hx,hy=x,y-h
    beam=f'<path d="M{f(hx-13)},{f(hy)} L{f(tx-rx)},{f(ty)} A{f(rx)},{f(ry)} 0 0 0 {f(tx+rx)},{f(ty)} L{f(hx+13)},{f(hy)} Z" fill="{C["sky"]}" opacity=".2"/>'
    m=rect(x-2,y-h,4,h,"night")+rect(hx-16,hy-10,32,12,"night")+"".join(circ(hx-10+i*10,hy-4,3.6,"#FFF1C4") for i in range(3))
    return beam,m
def mountains(y,w,seed):
    o=""
    for x,wd,h,c in seed:
        base=mix(c,"night",0); o+=poly([(x,y),(x+wd*.46,y-h),(x+wd,y)],c)
        # shaded right flank and a cut of snow
        px,py=x+wd*.46,y-h; t=.3
        o+=poly([(px,py),(x+wd,y),(x+wd*.58,y)],mix(c,"night",.35))
        l=(px-(wd*.46)*t,py+h*t); r=(px+(wd*.54)*t,py+h*t)
        o+=poly([(px,py),l,(px-wd*.04,py+h*t*.72),(px+wd*.035,py+h*t*1.12),(px+wd*.09,py+h*t*.78),r],"snow",'opacity=".92"')
    return o

def battlement(sx,sy,w,h,d,c,n=5,m=15,**k):
    """flat block with merlons standing on the back, right and front edges"""
    u=w/(2*n-1); o=solid(sx,sy,flat(w,h),d,c,**k); t=12
    side=k.get("side") or mix(c,"night",.52); kw=dict(side=k.get("side"),roof=k.get("roof"))
    b=K*(d-t)
    for i in range(n): o+=solid(sx+2*i*u+b,sy-h-b,flat(u,m),t,mix(c,"night",.25),**kw)
    nd=max(2,round(d/44)); 
    for j in range(nd-1,0,-1):
        q=K*(d-t)*j/nd; o+=solid(sx+w-t*.6+q,sy-h-q,flat(t*.6,m),t*1.4,c,**kw)
    for i in range(n): o+=solid(sx+2*i*u,sy-h,flat(u,m),t,c,**kw)
    return o
def door(x,y,w,h,c="sun",arch=False):
    g=poly([(x,y),(x+w,y),(x+w+10,y+12),(x-6,y+12)],"#E3A02C")
    if arch: return g+f'<path d="M{f(x)},{f(y)} V{f(y-h+w/2)} A{f(w/2)},{f(w/2)} 0 0 1 {f(x+w)},{f(y-h+w/2)} V{f(y)} Z" fill="{col(c)}"/>'
    return g+rect(x,y-h,w,h,c)
def easel(ex,ey,s=1):
    return f'<g transform="translate({ex} {ey}) scale({s})"><path d="M-18,0 L-2,-62 M18,0 L2,-62" stroke="#FFD3A0" stroke-width="4" stroke-linecap="round"/>'+rect(-21,-58,42,34,"snow")+circ(-6,-42,8,"ember")+poly([(-2,-30),(9,-48),(18,-30)],"blue")+rect(-23,-25,46,4,"#FFD3A0")+'</g>'
def hoop(x,y,s=1):
    return rect(x-23*s,y-34*s,46*s,32*s,"snow")+rect(x-9*s,y-21*s,18*s,13*s,"none",f'stroke="{C["ember"]}" stroke-width="{2.5*s}"')+f'<ellipse cx="{x}" cy="{f(y-3*s)}" rx="{f(11*s)}" ry="{f(3.6*s)}" fill="none" stroke="{C["ember"]}" stroke-width="{f(3.2*s)}"/><path d="M{f(x-10*s)},{f(y)} L{f(x-6*s)},{f(y+14*s)} M{f(x+10*s)},{f(y)} L{f(x+6*s)},{f(y+14*s)} M{f(x-3*s)},{f(y+1)} L{f(x+5*s)},{f(y+13*s)} M{f(x+3*s)},{f(y+1)} L{f(x-5*s)},{f(y+13*s)}" stroke="{C["snow"]}" stroke-width="{f(1.6*s)}"/>'
def ball(x,y,r=5): return f'<ellipse cx="{x+4}" cy="{y+r}" rx="{r*1.2}" ry="{r*.4}" fill="{C["night"]}" opacity=".35"/>'+circ(x,y,r,"snow")
def clock(tx,ty,R=32):
    k=R/32; ang=lambda h,r:(tx+k*r*math.sin(h),ty-k*r*math.cos(h)); o=circ(tx,ty,38*k,"night")+circ(tx,ty,32*k,"snow")
    for i in range(12):
        p,q=ang(i*math.pi/6,28),ang(i*math.pi/6,24); o+=f'<path d="M{pts([p])} L{pts([q])}" stroke="{C["night"]}" stroke-width="{2.4*k}"/>'
    hh,mm=ang((4+40/60)*math.pi/6,15),ang(40*math.pi/30,22)
    return o+f'<path d="M{f(tx)},{f(ty)} L{pts([hh])} M{f(tx)},{f(ty)} L{pts([mm])}" stroke="{C["night"]}" stroke-width="{4.6*k}" stroke-linecap="round"/>'
def wins(sx,sy,x0,z0,cols,rows,w,h,gx,gy,off=()):
    s="";k=0
    for r in range(rows):
        for c in range(cols):
            s+=win(sx+x0+c*(w+gx),sy-z0-h-r*(h+gy),w,h,"off" if k in off else "on");k+=1
    return s
def board(x,y,w,t,bg="sun",size=16):
    """hoarding at the side of a pitch, the place's name on it"""
    return rect(x+10,y-6,4,12,"night")+rect(x+w-14,y-6,4,12,"night")+rect(x,y-28,w,26,bg)+f'<text x="{x+w/2}" y="{y-9.5}" text-anchor="middle" font-family="Gabarito" font-weight="700" font-size="{size}" fill="{C["night"]}">{t}</text>'

def hop(curve,tip):
    """dotted path to the free window; a night casing keeps it readable on any wall"""
    x,y=tip; head=f"M{x+11},{y-10} L{x},{y} L{x+12},{y+8}"; o=""
    for c,w in (("night",8),("sun",3.4)):
        o+=f'<path d="{curve}" fill="none" stroke="{C[c]}" stroke-width="{w}" stroke-linecap="round" stroke-dasharray="0.1 9.5"/><path d="{head}" fill="none" stroke="{C[c]}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
    return o
