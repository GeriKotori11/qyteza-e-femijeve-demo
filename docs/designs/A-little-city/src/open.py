from town import *
W,H=1440,900
o=[];a=o.append
# sky: flat bands, dusk at 16:40
a(rect(0,0,W,H,"night"))
for y,c in ((268,"#14266E"),(316,"dusk"),(356,"#1F41A8"),(384,"blue"),(404,"#7A8BEB"),(424,"rose"),(446,"#FFC2B0")): a(rect(0,y,W,H-y,c))
# moon
a(circ(1296,362,92,"#213C9C"));a(circ(1296,362,64,"#3255BE"));a(circ(1296,362,38,"snow"))
a(mountains(492,W,[(-160,420,120,"#2546B0"),(560,520,170,"#2546B0"),(380,330,100,"#1C3796"),(960,460,120,"#1C3796"),(1290,360,110,"#2546B0")]))
# ground
a(rect(0,486,W,H,"#12357A"))
a(poly([(0,900),(0,690),(210,486),(1440,486),(1440,900)],"#16408C"))
# roads (parallel to the depth axis and across)
a(poly([(0,716),(1440,716),(1440,764),(0,764)],"#0F2766"))
a(poly([(196,900),(262,900),(676,486),(610,486)],"#0F2766",'opacity="0"'))

# ---------- far blocks in the sky's own blues: depth behind the town
for x,w,h,c in ((-16,74,70,"#2A50BE"),(236,66,150,"#2247B4"),(640,84,170,"#2A50BE"),(1050,74,140,"#2A50BE"),(1392,120,120,"#2247B4")):
    a(solid(x,522,flat(w,h),60,c,roof="#5F86EE",side="#132C80")); a(wins(x,522,14,h-42,max(2,int((w-20)//24)),1,10,16,14,0,off=(1,)))
def facade(x,y,t,size=19,c="night"): return f'<text x="{x}" y="{y}" font-family="Gabarito" font-weight="700" font-size="{size}" fill="{col(c)}">{t}</text>'
# Palestra 1: deep barrel vault
sx,sy=296,612
a(shadow(sx,sy,214,210,50))
a(solid(sx,sy,vault(214,108,60),210,"#3C6BEA",side="#142E86",roof="#A9C2FF"))
a(f'<path d="M{sx+24},{sy-106} A83,42 0 0 1 {sx+190},{sy-106} Z" fill="{C["sun"]}"/>'+"".join(rect(sx+24+41.5*i-2,sy-150,4,45,"#3C6BEA") for i in range(1,4)))
a(facade(sx+46,sy-78,"Palestra 1",21,"#FFFFFF"))
# Palestra 2: behind the gatehouse, rose, with a roof light and a hoop
sx,sy=886,560
a(solid(sx,sy,flat(214,190),150,"rose",side="#A8416E",roof="#FFD3DB"))
a(solid(sx+66,sy-214,flat(116,18),60,"sun",side="#C98A12",roof="#FFE6A3"))
a(facade(sx+18,sy-157,"Palestra 2",21)); a(hoop(sx+172,sy-146,1.1)); a(wins(sx,sy,18,104,4,1,22,32,9,0))
# Sporti i Vogël: small dome
sx,sy=1168,566
a(shadow(sx,sy,160,70,40))
a(solid(sx,sy,vault(160,34,80),70,"sun",side="#B9760F",roof="#FFE9AE"))
a(f'<path d="M{sx},{sy-34} A80,80 0 0 1 {sx+160},{sy-34} Z" fill="{C["sun"]}"/><path d="M{sx+40},{sy-34} A40,80 0 0 1 {sx+120},{sy-34} Z" fill="{C["ember"]}"/>')
a(facade(sx+23,sy-11,"Sporti i Vogël",18))
a(poplar(1400,580,32,112,"#1F7F86")); a(tree(1374,590,24,"#1F9A86"))
# Fusha 2: small court behind the house
px,py=1136,716
a(pitch(px,py,330,210,"ember",n=1))
a(board(1228,610,86,"Fusha 2"))
for x,y,c in ((1206,680,"sun"),(1262,652,"snow"),(1392,668,"night")): a(person(x,y,34,c,head="#FFE0C7" if x%4 else "#C98A63"))
a(ball(1290,664)); a(goal(px,py,316,74,136,28,1))

# ---------- the square: studio and gatehouse look onto the big field
# 2 Salla e pikturës: sawtooth studio
sx,sy=520,660
a(shadow(sx,sy,290,150,60))
a(solid(sx,sy,saw(290,128,50,3),150,"snow",side="#6E86CF",roof="#8FB4FF"))
for i in range(3):
    u=290/3; a(poly([(sx+u*i+8,sy-130),(sx+u*i+8,sy-130-34),(sx+u*i+u-20,sy-130)],"sun"))
a(door(sx+216,sy,52,86))
# 3 Recepsioni: gatehouse
sx,sy=858,664
a(shadow(sx,sy,256,110,60))
a(battlement(sx,sy,256,142,110,"#5B86F5",n=7,side="#1A389C",roof="#B9CEFF"))
a(door(sx+172,sy,62,92,arch=True))

# Fusha e Qytezës: the hero ground
px,py=372,888
a(pitch(px,py,640,400,n=11))
a(board(800,694,168,"Fusha e Qytezës",size=19))
a(goal(px,py,14,150,250,44,-1))
b1,m1=mast(432,800,236,650,812,210,56); b2,m2=mast(1176,720,132,1000,778,150,40)
a(b1);a(b2);a(easel(498,684,.95)); a(person(470,690,40,"sun"))
for x,y,c,s in ((690,732,"rose",42),(846,742,"snow",42),(980,738,"ember",42),(600,776,"ember",48),(760,792,"sun",48),(906,812,"snow",50),(1030,786,"sun",48),(560,846,"snow",54),(716,862,"ember",56)): a(person(x,y,s,c,head="#FFE0C7" if x%4 else "#C98A63"))
a(ball(806,802,8)); a(goal(px,py,626,150,250,44,1))
a(m1);a(m2)

# ---------- front corners
# 1 Stafi i Qytezës: town hall and clock tower
sx,sy=56,868
a(shadow(sx,sy,286,150,50))
a(battlement(sx+26,sy-60,116,386,112,"ember",n=4,m=18,side="#8E1F3A",roof="#FFB08F"))
a(clock(sx+84,sy-60-312,36)); a(wins(sx+26,sy-60,25,126,2,3,24,32,20,12,off=(2,)))
a(solid(sx,sy,flat(286,158),150,"ember",side="#8E1F3A",roof="#FFB08F"))
a(wins(sx,sy,200,108,2,1,24,30,16,0)); a(door(270,868,50,86)); a(tree(26,892,26,"#1F9A86"))
# 4 Prindi: the house
sx,sy=1140,884
a(shadow(sx,sy,250,130,40))
a(solid(sx+186,sy-120,flat(30,108),28,"snow",side="#6E86CF",roof="#FFFFFF"))
a(solid(sx,sy,gable(250,128,76),130,"rose",side="#A8416E",roof="#D63A5C",lit=.12))
a(circ(sx+125,sy-146,20,"sun")+rect(sx+123,sy-166,4,40,"rose")+rect(sx+105,sy-148,40,4,"rose"))
a(door(sx+178,sy,50,84,arch=True))
a(person(1098,890,56,"blue","#C98A63")); a(person(1122,893,38,"sun","#C98A63")); a(tree(1424,894,32,"#1F9A86"))
svg=f'<svg class="town" viewBox="0 0 {W} {H}" width="{W}" height="{H}" aria-hidden="true">'+"".join(o)+'</svg>'
AR=icon("arrow-right",20,sw=2.6)
def way(cls,who,what): return f'<a class="way {cls}" href="#"><b>{who}</b><span>{what}</span>{AR}</a>'
def plate(x,y,t,extra=""): return f'<span class="plate" style="left:{x}px;top:{y}px;{extra}">{t}</span>'
E='<span class="ee">e</span>'
html=f'''<!DOCTYPE html><html lang="sq"><head><meta charset="utf-8"><title>Qyteza e Fëmijëve</title><meta name="viewport" content="width=device-width">
<link href="https://fonts.googleapis.com/css2?family=Gabarito:wght@400..900&family=Figtree:wght@400..800&display=block" rel="stylesheet"><link rel="stylesheet" href="src/shared.css">
<style>body{{background:var(--night);overflow:hidden}}.stage{{position:relative;width:1440px;height:900px;overflow:hidden}}.town{{position:absolute;inset:0}}
h1{{position:absolute;left:56px;top:30px;font:800 165px/1 var(--display);letter-spacing:-.014em;color:var(--snow);white-space:nowrap}}
.place{{position:absolute;left:66px;top:208px;font:700 44px/1 var(--display);color:var(--rose);letter-spacing:-.01em}}
.demo{{position:absolute;right:60px;top:212px;font-weight:600;font-size:15px;color:var(--snow);border:1.5px solid #6E86CF;border-radius:99px;padding:6px 14px}}
.way{{position:absolute;display:flex;flex-direction:column;align-items:flex-start;font-family:var(--display);color:var(--night)}}
.way b{{font-weight:800;font-size:29px;line-height:1.02;letter-spacing:-.015em}}.way span{{font:600 17px/1.2 var(--text);margin-top:6px}}.way .i{{position:absolute}}
.way::after{{content:"";position:absolute;inset:0}}
.w1{{left:56px;top:710px;width:286px;height:158px;padding:22px 22px}}.w1 .i{{left:229px;top:105px}}
.w2{{left:520px;top:532px;width:290px;height:128px;padding:20px 22px}}.w2 .i{{left:232px;top:75px}}
.w3{{left:858px;top:522px;width:256px;height:142px;padding:22px 20px}}.w3 .i{{left:193px;top:86px}}
.w4{{left:1140px;top:756px;width:250px;height:128px;padding:20px 22px}}.w4 .i{{left:193px;top:75px}}
.way .i{{transition:transform 160ms cubic-bezier(.23,1,.32,1)}}@media (hover:hover) and (pointer:fine){{.way:hover .i{{transform:translateX(5px)}}}}@media (prefers-reduced-motion:reduce){{.way .i{{transition:none}}}}.plate{{position:absolute;font:700 15px/1 var(--display);color:var(--night);background:var(--snow);padding:6px 9px 7px;white-space:nowrap;letter-spacing:.005em}}</style></head>
<body><main class="stage">{svg}<h1 aria-label="Qyteza e Fëmijëve"><span aria-hidden="true">Qyteza e F{E}mij{E}ve</span></h1><p class="place" aria-label="Korçë"><span aria-hidden="true">Korç{E}</span></p><p class="demo">Të dhëna demo</p>

<nav aria-label="Qyteza e Fëmijëve">{way("w1","Stafi<br>i Qytezës","Aplikimet")}{way("w2","Instruktori","Prezenca")}{way("w3","Recepsioni","Kalendari<br>i ambienteve")}{way("w4","Prindi","Fëmijët e mi")}</nav></main></body></html>'''
open("../open.html","w").write(html)
