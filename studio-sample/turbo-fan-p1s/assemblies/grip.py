"""Grip shells, wheel, charging module and inferred carrier. All coordinates are in mm."""
from geometry import (bd, sin, cos, pi, radians, Z, SHELL, BLACK, DARK, BLADE, SILVER, STEEL,
                      BRASS, COPPER, PCB, WHITE, LIGHT, BLUE, item, group, pack, box, oblong,
                      bar, disk, ring, spun, orbit, repeat, screw)
WHEEL_Y=-15.06
WHEEL_Z=87.4

def sleeve(wall):
    case=oblong(0,0,55,30.6,40.2,106.4,15.15)
    case=case.fillet(.35,case.edges().filter_by_position(bd.Axis.Z,1.79,1.81))
    case-=oblong(0,0,55,30.6-2*wall,40.2-2*wall,109,15.15-wall)
    case-=disk(30.10,-40,40)
    case-=oblong(0,-20,WHEEL_Z,9.21,9,22.80,4.58,'y')
    case-=oblong(0,20,91.55,10.19,9,4.66,2.18,'y')
    case-=oblong(0,20,81.5,6.56,9,9.84,3.19,'y')
    return group('08_Grip',[item(case,'saddle_cut_handle',SHELL)])

def control():
    trim=oblong(0,-19.55,WHEEL_Z,9.07,2.64,22.57,4.50,'y')
    trim=trim.fillet(.32,trim.edges().filter_by_position(bd.Axis.Y,-20.89,-20.85))
    trim-=oblong(0,-19.5,WHEEL_Z,6.28,5,15.46,2.18,'y')
    mask=oblong(0,-19.55,WHEEL_Z,6.18,2.38,15.35,2.06,'y')-oblong(0,-19.55,WHEEL_Z,5.32,4,14.69,1.48,'y')
    wheel=bar(0,WHEEL_Y,WHEEL_Z,7.04,4.69,'x',.43)-bar(0,WHEEL_Y,WHEEL_Z,.89,7,'x')
    ridge=box(0,WHEEL_Y,WHEEL_Z+7.04,3.95,.44,.31,.142)
    wheel=wheel.fuse(*[ridge.rotate(bd.Axis((0,WHEEL_Y,WHEEL_Z),(1,0,0)),i*360/42) for i in range(42)])
    return group('09_Wheel',[item(trim,'polished_surround',SILVER),item(mask,'key_seal',BLACK),
         item(wheel,'ribbed_thumbwheel',DARK),item(bar(0,WHEEL_Y,WHEEL_Z,.84,11.3,'x',.09),'encoder_axle',STEEL)])

def encoder():
    pcb=oblong(0,-6.74,86.44,18.5,1.17,21.54,1.35,'y')
    side=oblong(4.06,-12.45,87.4,1.87,9.95,5.77,.85,'y')-bar(4.06,WHEEL_Y,WHEEL_Z,1.08,3,'x')
    sw=box(-4.2,-9.81,87.4,2.87,4.92,4.6,.33)
    sw+=bar(-4.2,-13.2,87.4,.97,1.79,'y')
    return group('10_Encoder',[item(pcb,'input_board',PCB),item(side,'rotary_pickup',STEEL),
           item(sw,'push_switch',BLACK),item(box(0,-4.85,91.9,9,2.58,3.56,.19),'signal_socket',WHITE),
           item(pack([box(i*1.25,-3.33,91.9,.44,.36,2.15) for i in range(-3,4)]),'terminals',BRASS),
           item(pack([box(x,-7.62,z,1.47,.55,.74,.11) for x in [-6,-3,0,3,6] for z in [79.45,81.36]]),'passives',STEEL)])

def frame():
    rail=oblong(0,0,86.31,23.92,20.40,24.74,4.3)
    rail-=oblong(0,0,87.7,20.38,23.48,24.32,2.2)
    rail-=oblong(0,0,75,17.36,15.44,4,2.3)
    for x in [-7,7]:
        rail+=bar(x,0,99.35,2.18,2.54)
        rail-=bar(x,0,99,1.04,6)
    rail-=disk(30.16,-40,40)
    bolts=[screw(x,0,98.68,3.13,True) for x in [-7,7]]
    rail-=pack([bar(x,0,97,1.66,3.36) for x in [-7,7]])
    rails=[oblong(x,0,39.5,1.6,13.9,69,0.73) for x in [-11.14,11.14]]
    rail=rail.fuse(*rails)
    return group('11_Carrier',[item(rail,'inner_spine',DARK),item(pack(bolts),'saddle_screws',STEEL)])

def battery():
    cells=[];tops=[];shrink=[];rings=[]
    for y in [-9.28,9.28]:
        cells.append(bar(0,y,38.54,9,64.44,'z',.54))
        tops.append(bar(0,y,71,3.56,.47,'z',.16))
        rings.append(bar(0,y,70.95,8.38,.32)-bar(0,y,71,4.16,.9))
        shrink.append(bar(0,y,38.43,9.155,63.76)-bar(0,y,38.43,9.026,65.3))
    return group('12_Energy',[item(pack(cells),'pair_18650',STEEL),item(pack(tops),'positive_caps',SILVER),
        item(pack(rings),'fishpaper_rings','#d6e9c0'),item(pack(shrink),'blue_sleeves',BLUE),
        item(oblong(0,0,71.60,15,26,.38,5.78),'insulation','#bbceb5'),
        item(oblong(0,0,72.35,13.1,23.7,1.08,2.05),'protection_PCB',PCB),
        item(pack([box(0,y,73.34,5,3.05,.85,.13) for y in [-7,0,7]]),'protection_IC',BLACK),
        item(pack([box(x,y,72.95,1.53,2.55,.1) for x in [-4.4,4.4] for y in [-8,0,8]]),'contact_pads',BRASS)])

def charging():
    board=oblong(0,11.28,86.42,18.54,1.22,22.80,1.48,'y')
    hood=oblong(0,15.93,91.55,9.15,8.03,3.51,1.68,'y')-oblong(0,16.91,91.55,8.51,9.21,2.95,1.42,'y')
    seal=oblong(0,19.50,91.55,10.05,1.31,4.53,2.14,'y')-oblong(0,19.50,91.55,9.35,1.86,3.72,1.75,'y')
    lock=oblong(0,18.93,81.5,6.38,2.44,9.61,3.1,'y')-oblong(0,18.93,81.5,4.94,3.2,8.4,2.39,'y')
    slider=bar(0,19.31,80.14,2.28,3.41,'y',.21)
    return group('13_Power',[item(board,'charge_PCB',PCB),item(hood,'USB_C_shell',SILVER),
        item(seal,'receptacle_trim',BLACK),item(box(0,15.81,91.55,6.76,6.59,.68,.19),'USB_C_tongue',BLACK),
        item(pack([box(.5*x,17.65,91.922,.24,2.44,.048) for x in range(-5,6)]),'contact_row',BRASS),
        item(lock,'travel_lock_bezel',BLACK),item(slider,'slide_lock',STEEL),
        item(box(0,14.76,81.47,5.54,5.61,7.50,.38),'lock_switch',DARK),
        item(box(-4.51,9.05,89.34,5.78,3.14,5.74,.46),'inductor',BLADE),
        item(pack([box(3.8,10,z,4.48,1.28,4.47,.23) for z in [83,90]]),'charger_and_PD',BLACK),
        item(box(0,9.25,95,8.13,2.80,3.42,.25),'pack_connector',WHITE)])

def foot():
    pad=oblong(0,0,1.035,29.41,39.07,1.42,14.50)
    pad=pad.fillet(.32,pad.edges().filter_by(bd.Plane.XY))
    pad+=oblong(0,0,2.94,27.82,37.46,2.85,13.79)
    for x in [-10.96,10.96]:
        pad-=bar(x,0,2,1.06,7)
        pad-=bar(x,0,.83,1.79,1.43)
    shoe=oblong(0,0,.15,27.86,37.5,.3,13.81)
    for y in [12.62,16.21]:
        slot=oblong(0,y,1,6.71,2.34,9,1.16)
        pad-=slot
        shoe-=slot
    pad-=oblong(0,14.43,4.03,7.32,6.58,1.47,1.51)
    return group('14_Foot',[item(pad,'lanyard_cap',DARK),item(shoe,'heel_pad',BLACK),
        item(pack([screw(x,0,1.54,3.43,True) for x in [-10.96,10.96]]),'cap_screws',STEEL)])
