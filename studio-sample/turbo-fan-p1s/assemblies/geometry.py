"""Shared datums in mm. Air travels along -Y. The motor is at Z=130."""
import build123d as bd
from math import sin,cos,pi,radians
Z=130.
SHELL='#55565b'
BLACK='#15161b'
DARK='#272930'
BLADE='#383a41'
SILVER='#b6b9be'
STEEL='#767a84'
BRASS='#dfb16a'
COPPER='#c3642c'
PCB='#12665e'
WHITE='#f3f0e6'
LIGHT='#edfbff'
BLUE='#2471ad'
RED='#be4431'

def item(a,name,color):
    a.label=name
    a.color=color
    return a

def group(name,items):
    return bd.Compound(children=items,label=name)

def pack(shapes):
    return bd.Compound(list(shapes))

def rounded(a,r):
    return a.fillet(r,a.edges()) if r else a

def box(x,y,z,dx,dy,dz,r=0):
    return bd.Pos(x,y,z)*rounded(bd.Box(dx,dy,dz),r)

def oblong(x,y,z,dx,dy,dz,r,axis='z'):
    a=bd.Box(dx,dy,dz)
    return bd.Pos(x,y,z)*a.fillet(r,a.edges().filter_by(bd.Axis.Y if axis=='y' else bd.Axis.Z))

def bar(x,y,z,r,h,axis='z',f=0):
    a=bd.Cylinder(r,h)
    if f:a=a.fillet(f,a.edges().filter_by(bd.GeomType.CIRCLE))
    return bd.Pos(x,y,z)*({'x':bd.Rot(Y=90),'y':bd.Rot(X=-90),'z':bd.Rot()}[axis]*a)

def disk(r,y0,y1,f=0):
    return bar(0,(y0+y1)/2,Z,r,y1-y0,'y',f)

def ring(ro,ri,y0,y1,f=0):
    a=disk(ro,y0,y1)-disk(ri,y0-1,y1+1)
    return a.fillet(f,a.edges().filter_by(bd.GeomType.CIRCLE)) if f else a

def spun(points):
    return bd.Solid.revolve(bd.Face(bd.Wire.make_polygon([(r,y,Z) for r,y in points],close=True)),360,bd.Axis((0,0,Z),(0,1,0)))

def orbit(a,deg):
    return a.rotate(bd.Axis((0,0,Z),(0,1,0)),deg)

def repeat(a,n,start=0):
    return [orbit(a,start+i*360/n) for i in range(n)]

def screw(x,y,z,l=4,vertical=False):
    # Unthreaded #0 cross recess, head underside on datum
    a=bar(0,0,l/2,.76,l)+bar(0,0,-.50,1.48,1,'z',.16)
    a=a-box(0,0,-.93,1.93,.39,.7)-box(0,0,-.93,.39,1.93,.7)
    return bd.Pos(x,y,z)*(a if vertical else bd.Rot(X=-90)*a)
