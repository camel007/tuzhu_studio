"""Fan head – independent mechanical and PCBA envelopes. Nominal reconstructed dimensions."""
from geometry import (bd, sin, cos, pi, radians, Z, SHELL, BLACK, DARK, BLADE, SILVER, STEEL,
                      BRASS, COPPER, PCB, WHITE, LIGHT, BLUE, item, group, pack, box, oblong,
                      bar, disk, ring, spun, orbit, repeat, screw)

def window():
    a=[item(disk(17.32,-29.85,-28.78,.38),'smoke_lens','#13151a'),
       item(ring(17.89,17.37,-29.71,-28.52,.115),'diamond_edge',STEEL),
       item(ring(18.42,17.94,-29.56,-28.22,.14),'lens_retainer',BLACK)]
    # The luminous markings represent the "100" state on the optical surface.
    marks=[]
    for cx,kind in [(-5.6,1),(-.7,0),(4.2,0)]:
        for sign in [1,-1]:
            if kind==0: marks.append(oblong(cx,-29.886,Z+sign*3.12,3.34,.056,.39,.16,'y'))
            for h in ([1] if kind==1 else [-1,1]):
                marks.append(oblong(cx+h*1.88,-29.886,Z+sign*1.55,.43,.056,2.73,.16,'y'))
    marks.append(oblong(0,-29.885,Z-8.8,3.25,.055,1.57,.22,'y')-oblong(0,-29.885,Z-8.8,2.85,.3,1.17,.11,'y'))
    marks.append(box(1.8,-29.885,Z-8.8,.22,.05,.68))
    for x in [-.86,0,.86]: marks.append(box(x,-29.885,Z-8.8,.65,.05,.83))
    for i in range(3):
        marks.append(oblong((.34,-.24,0)[i],-29.885,Z+8+i*.65,(2.5,3.65,2.05)[i],.055,.27,.13,'y'))
    a.append(item(pack(marks),'illuminated_segments',LIGHT))
    return group('01_Lens',a)

def driver():
    board=disk(16.7,-23.35,-22.22)
    screws=[]
    for x in [-14.7,14.7]:
        board=board-bar(x,-22.8,Z,.94,2,'y')
        screws.append(screw(x,-23.35,Z,5.5))
    a=[item(board,'controller_FR4',PCB),item(pack(screws),'retaining_pair',STEEL),
       item(oblong(0,-25.84,Z,21.8,4.95,24,2,'y'),'LED_block','#373943'),
       item(oblong(0,-28.40,Z,21.5,.15,23.8,2,'y'),'diffuser','#696c73')]
    foam=ring(16.85,0.5,-28.58,-27.2)-oblong(0,-27.8,Z,22.2,2.5,24.38,2,'y')
    a.append(item(foam,'light_mask',BLACK))
    packages=[box(x,-21.62,Z+1,5.1,1.17,6,.13) for x in [-5.3,5.3]]
    packages += [box(x,-21.62,Z+z,2.1,1.17,2.5,.12) for x in [-6,0,6] for z in [9,-6]]
    a.extend([item(pack(packages),'two_MCUs_and_bridge',BLACK),
       item(oblong(0,-20.71,Z-11.4,8,2.98,3.2,.4,'y'),'wire_header',WHITE),
       item(pack([bar(x,-23.42,Z+z,.47,.12,'y') for x in (-12.4,12.4) for z in (-6,-3,3,6)]),'test_pads',BRASS)])
    return group('02_Driver',a)

def diffuser():
    # Six swept stationary vanes, thicker cable bridge at six o'clock.
    duct=spun([(28.78,-28.75),(28.78,1.1),(27.28,1.1),(26.28,-9),(26.25,-24),(26.71,-27.3),(27.70,-28.75)])
    inner=spun([(18.55,-28.20),(18.55,-20),(17.60,-8),(13.7,-2.3),(12.12,-2.3),
                (12.12,-8.5),(16.22,-16),(16.22,-18.2),(17.15,-18.2),(17.15,-28.2)])
    inner+=ring(16.7,11.33,-18.18,-15.9)
    for x in [-14.7,14.7]:
        boss=bar(x,-20.09,Z,2.07,4.26,'y')-bar(x,-19.6,Z,.85,6.1,'y')
        inner=(inner+boss)-bar(x,-19.4,Z,.85,6.1,'y')
    for i in range(6):
        wires=[]
        width=4.7 if i==3 else .97
        for y,angle,r in [(-26,0,18.12),(-19,1.8,17.7),(-10,7,16.9),(-4,12,14.35)]:
            pts=[(x,y,Z+rr) for x,rr in [(-width/2,r),(width/2,r),(width/2,27.45),(-width/2,27.45)]]
            wires.append(orbit(bd.Wire.make_polygon(pts,close=True),angle*(0 if i==3 else 1)))
        inner+=orbit(bd.Solid.make_loft(wires),60*i)
    inner=(inner+duct)-bar(0,-14,104,1.68,21)
    return group('03_Straightener',[item(inner,'six_vanes_and_wire_bridge',DARK),
           item(ring(28.74,27.98,-29.28,-28.79,.12),'inner_lip',BLACK)])

def stator():
    base=ring(11.99,3.77,-9,-3,.28)
    base+=ring(4.36,3.62,-6,17)
    base+=ring(5.86,3.69,3,16.6)
    teeth=[];coils=[];seams=[]
    for i in range(9):
        deg=i*40
        tooth=box(0,10,Z+7.27,1.86,10,3.78)+box(0,10,Z+9.39,5.31,10,.55)
        teeth.append(orbit(tooth,deg))
        # enamel winding packs around individual pole teeth
        c=oblong(0,10,Z+7.52,3.96,12.4,2.94,1.74)-oblong(0,10,Z+7.52,2.16,10.35,3.5,.16)
        coils.append(orbit(c,deg))
        for dz in [6.52,7.19,7.86,8.53]:
            b=oblong(0,10,Z+dz,4.08,12.52,.128,1.8)-oblong(0,10,Z+dz,3.97,12.41,.6,1.74)
            seams.append(orbit(b,deg))
    base=base.fuse(*teeth)
    return group('04_Stator',[item(base,'laminated_core',STEEL),
        item(pack(coils),'copper_windings',COPPER),item(pack(seams),'turns','#f49955'),
        item(pack([ring(3.55,1.57,j,j+3.4,.19) for j in [-8.9,13.5]]),'ball_bearings',SILVER),
        item(ring(11.97,4.48,-2.98,-1.6,.12),'insulator',BLACK)])

def rotor(tip):
    cup=ring(12.1,11.25,2.7,19.51,.19)+disk(12.1,19.33,21.52,.46)
    cup-=disk(1.54,17,23)
    # Sections are in polar coordinates. Each changes sweep, camber, stagger and thickness.
    sections=[]
    for t in [0,.24,.53,.79,1.]:
        r=11.42+(tip+.35-11.42)*t
        outline=[]
        for u,side in [(v/10,1) for v in range(11)]+[(v/10,-1) for v in range(10,-1,-1)]:
            angle=radians(-14+(29+3*t)*u+11*t*t+3.2*sin(pi*u))
            y=13.5+(u-.5)*(14.4-1.4*t)+1.33*sin(pi*u)+side*(.22+.37*sin(pi*u)**.7)
            outline.append((r*angle,y,Z+r))
        e=[bd.Edge.make_spline(outline[:11]),bd.Edge.make_line(outline[10],outline[11]),
           bd.Edge.make_spline(outline[11:]),bd.Edge.make_line(outline[-1],outline[0])]
        sections.append(bd.Wire(e))
    blade=bd.Solid.make_loft(sections) & disk(tip,0,25)
    assert blade.is_valid and blade.volume>120
    cup=cup.fuse(*repeat(blade,9))
    assert cup.is_valid and cup.bounding_box().size.X>50 and len(cup.solids())==1
    return group('05_Rotor',[item(cup,'nine_swept_blades',BLADE),
        item(ring(11.19,10.16,3.36,19.16,.19),'magnet_ring',BLACK),
        item(disk(1.5,-9.3,22,.16),'spindle',SILVER),
        item(ring(4.25,1.55,21.55,22.6,.18),'shaft_cap',STEEL)])

def barrel():
    shell=ring(30,28.95,-30.62,30.58,.38)
    # Actual feedthrough and two clearance holes where the spine meets the barrel.
    shell-=bar(0,-14,100,2.13,6)
    for x in [-7,7]:shell-=bar(x,0,101,1.14,8)
    lip=spun([(29.39,-30.65),(29.18,-31),(28.14,-31),(27.82,-30.69),(27.82,-29.48),
              (28.85,-29.48),(28.85,-30.65)])
    return group('06_Barrel',[item(shell,'graphite_shell',SHELL),item(lip,'nozzle_bevel',STEEL),
          item(ring(28.78,27.36,1.22,25.4,.38),'rotor_shroud',DARK)])

def inlet():
    grid=ring(28.71,25.37,25.84,30.45,.32)
    cap=disk(6.46,26.21,30.64,.49)
    spoke=box(0,28.74,Z+15.93,1.16,3.11,20.2,.37)
    grid=grid.fuse(*repeat(spoke,22),cap)
    hooks=pack(repeat(box(0,25.625,Z+28.08,3,.41,.95,.11),6,30))
    return group('07_Intake',[item(grid,'twenty_two_spokes',DARK),item(hooks,'snap_lands',BLACK),
        item(disk(5.1,30.68,30.99,.11),'hub_badge',BLACK),
        item(ring(29.43,28.78,30.59,31,.12),'back_trim',STEEL)])
