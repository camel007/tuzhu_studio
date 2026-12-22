"""Reconstructed Pro1 S, revision A. Z up, front -Y, length in mm."""
import build123d as bd
from cad import model
from cad.build123d import animation
from airflow import window,driver,diffuser,stator,rotor,barrel,inlet
from grip import sleeve,control,encoder,frame,battery,charging,foot

# These plain dimensions are editable in Studio's Equations panel.
TIP_RADIUS = 26.55
GRIP_WALL = 1.00
TIP = model.param("tip_radius",float(TIP_RADIUS),min=26.1,max=26.85,unit="mm")
WALL = model.param("grip_wall",float(GRIP_WALL),min=.90,max=1.12,unit="mm")

# This two-row layout is an illustrated parts index. It is not a service trajectory.
OFFSETS=[(0,-196,30),(0,-143,30),(0,-91,30),(0,-40,30),(0,10,30),
    (0,105,30),(0,164,30),(0,-65,-25),(0,-206,-58),(0,-149,-58),
    (0,0,-25),(0,65,-11),(0,121,-58),(0,192,25)]

@model
def turbo_fan():
    groups=[window(),driver(),diffuser(),stator(),rotor(TIP),barrel(),inlet(),
            sleeve(WALL),control(),encoder(),frame(),battery(),charging(),foot()]
    fan=bd.Compound(children=groups,label='P1S')
    clip=animation(fan,'Module_index',duration=4)
    for index,(g,v) in enumerate(zip(groups,OFFSETS)):
        clip.translation(g.label,by=v,start=.1+(index%7)*.12,end=3.1+(index%7)*.12)
    return fan

if __name__=='__main__':
    turbo_fan()
