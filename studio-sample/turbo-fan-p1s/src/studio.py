"""One render per invocation. python studio.py hero|rear|index|internal [draft|final] [directory]"""
from pathlib import Path
import math,sys
from math import pi
import bpy
from cad.blender import load
from mathutils import Vector,Matrix
ROOT=Path(__file__).resolve().parents[1]
shot=sys.argv[1]
draft=sys.argv[2]=='draft'
output=Path(sys.argv[3]) if len(sys.argv)>3 else ROOT/'pictures'
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
model=load(ROOT/'GLB'/'P1S.glb')
print(model.box,model.clips)
def mat(name,rgb,metal,rough,emit=0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    node=m.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value=(*rgb,1)
    node.inputs['Metallic'].default_value=metal
    node.inputs['Roughness'].default_value=rough
    if emit:
        node.inputs['Emission Color'].default_value=(*rgb,1)
        node.inputs['Emission Strength'].default_value=emit
    return m

def assign(o,m):
    o.data.materials.clear()
    o.data.materials.append(m)

al=mat('Carbon graphite',(.071,.07,.076),.78,.371)
surf=mat('Piano black',(.004,.005,.008),.53,.132)
edge=mat('Machined edge',(.44,.479,.547),.86,.194)
anod=mat('Lip',(.235,.26,.31),.89,.237)
led=mat('White segments',(.81,.94,1),.04,.21,2)
solid=mat('Duct polymer',(.021,.024,.030),.12,.32)
impeller=mat('Vanes',(.042,.048,.063),.27,.27)
nickel=mat('Nickel',(.245,.26,.291),.81,.338)
copper=mat('Copper',(.63,.182,.046),.69,.25)
ink=mat('Graphic',(.021,.023,.031),.54,.3)
for path,o in model.objects.items():
    if o.type!='MESH':continue
    key=path.split('/')[-1]
    if key in ('graphite_shell','saddle_cut_handle'): assign(o,al)
    elif key in ('smoke_lens','hub_badge'):assign(o,surf)
    elif key in ('illuminated_segments',):assign(o,led)
    elif key in ('back_trim','nozzle_bevel'):assign(o,anod)
    elif key in ('diamond_edge','polished_surround','USB_C_shell','slide_lock','shaft_cap'):assign(o,edge)
    elif key in ('six_vanes_and_wire_bridge','twenty_two_spokes','rotor_shroud','ribbed_thumbwheel','lanyard_cap'):assign(o,solid)
    elif key=='nine_swept_blades':assign(o,impeller)
    elif key in ('laminated_core','ball_bearings','spindle','saddle_screws','retaining_pair','cap_screws','rotary_pickup'):assign(o,nickel)
    elif key=='copper_windings':assign(o,copper)

def place(o,x,y,z):
    sc.collection.objects.link(o)
    o.location=(x,y,z)
    return o
def aim(o,target):
    o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
def softbox(name,power,xyz,w,h,tint=(1,.987,.972)):
    d=bpy.data.lights.new(name,'AREA')
    d.shape='RECTANGLE'
    d.size=w; d.size_y=h; d.energy=power
    d.color=tint
    o=place(bpy.data.objects.new(name,d),*xyz)
    aim(o,(0,0,.098))
    return o
def legend(text,x,y,z,size,m,side=False):
    curve=bpy.data.curves.new(text,'FONT')
    curve.body=text
    curve.size=size
    curve.align_x='CENTER';curve.align_y='CENTER'
    curve.space_character=1.07
    f=Path('C:/Windows/Fonts/arial.ttf')
    if f.is_file():curve.font=bpy.data.fonts.load(str(f))
    curve.materials.append(m)
    obj=place(bpy.data.objects.new(text,curve),x,y,z)
    obj.rotation_euler=(pi/2,0,pi/2 if side else 0)
    return obj

cam=place(bpy.data.objects.new('Camera',bpy.data.cameras.new('Camera')),0,0,0)
cam.data.clip_start=.001;cam.data.clip_end=60
cam.data.type='ORTHO'
sc.camera=cam
sc.world=bpy.data.worlds.new('Soft daylight')
sc.world.use_nodes=True
sky=sc.world.node_tree.nodes.get('Background')
sky.inputs['Color'].default_value=(.88,.921,1,1)
sky.inputs['Strength'].default_value=.38
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.render.engine='CYCLES';sc.cycles.device='CPU'
sc.cycles.samples=8 if draft else 36
sc.cycles.use_denoising=True;sc.cycles.max_bounces=5
sc.cycles.diffuse_bounces=2;sc.cycles.glossy_bounces=3
sc.cycles.adaptive_threshold=.075 if draft else .035
sc.render.threads_mode='FIXED';sc.render.threads=10
sc.render.resolution_percentage=100
sc.render.image_settings.file_format='PNG'
sc.render.film_transparent=shot in ('index','internal','axis')
sc.render.image_settings.color_mode='RGBA' if sc.render.film_transparent else 'RGB'
if shot in ('index','axis'):
    wid,hei=(1440,720) if draft else (3276,1638)
    cam.data.ortho_scale=.504
    if shot=='axis':
        wid,hei=(1428,952) if draft else (3213,2142)
        cam.data.ortho_scale=.408
    cam.location=(.674,-.62,.338) if shot=='index' else (.817,-.575,.349)
    target=Vector((0,0,.081))
    aim(cam,target)
    bpy.context.view_layer.update()
    right=cam.matrix_world.to_3x3() @ Vector((1,0,0))
    up=cam.matrix_world.to_3x3() @ Vector((0,1,0))
    # Exploded view with a common scale, local turns to expose the component interface.
    model.play('Module_index')
    sc.frame_set(96)
    bpy.context.view_layer.update()
    for path,ob in model.objects.items():
        if '/' in path or path=='P1S':continue
        i=int(path[:2])-1
        pts=[c.matrix_world @ Vector(co) for c in ob.children_recursive if c.type=='MESH' for co in c.bound_box]
        def ctr(points):return Vector([.5*(max(pt[k] for pt in points)+min(pt[k] for pt in points)) for k in range(3)])
        center=ctr(pts)
        dx=[-209,-151,-82,-13,52,131,212,-205,-139,-75,0,68,139,207][i]
        dz=(59 if i<7 else -51)
        turn=[17,5,4,190,18,8,2,5,12,8,14,12,198,-18][i]
        if shot=='axis':
            dx=[-173,-138,-87,-35,6,83,155,83,-148,-100,-43,15,144,83][i]
            dz=(73+dx*.18) if i<7 else [-17,-28,-26,-37,-48,-16,-100][i-7]
            turn=0
        destination=target+right*(dx/1000)+up*(dz/1000)
        transform=Matrix.Translation(destination) @ Matrix.Rotation(math.radians(turn),4,'Z') @ Matrix.Translation(-center)
        ob.animation_data_clear()
        ob.matrix_world=transform @ ob.matrix_world
    bpy.context.view_layer.update()
    softbox('Key',1.28,(-.19,-.36,.415),.42,.35)
    softbox('Face',.78,(.35,-.2,.25),.25,.51,(.81,.9,1))
    softbox('Edge',1.9,(.12,.4,.31),.37,.36)
    softbox('Top',.74,(-.13,.12,.35),.49,.1)
    softbox('Fill',.39,(.12,-.24,-.11),.4,.15)
else:
    wid,hei=(810,1080) if draft else (1500,2000)
    target=Vector((0,0,.081))
    cam.location=(.421,-.485,.103) if shot!='rear' else (-.32,.565,.216)
    if shot=='internal':
        for k,o in model.objects.items():
            if o.type=='MESH' and k[:2] in ('01','03','06','07','08'):o.hide_render=True
        cam.location=(.534,.30,.178)
    else:
        # Printed markings are for the reference appearance study only.
        legend('AIR VOLUME',0,-.029903,.1414,.00192,led)
        legend('POWER',0,-.029903,.1187,.00187,led)
        legend('JisuLife',.030035,-.009,.13,.00538,ink,True)
        for side in [-1,1]:
            curve=bpy.data.curves.new('Mark','CURVE')
            curve.dimensions='3D';curve.bevel_depth=.00056;curve.bevel_resolution=4
            spl=curve.splines.new('BEZIER');spl.bezier_points.add(2)
            for pt,(x,z) in zip(spl.bezier_points,[(.00105,.0163),(.0011,.0119),(.00255,.01035)]):
                pt.co=(side*x,-.02006+x*x/.0303,z)
                pt.handle_left_type=pt.handle_right_type='AUTO'
            curve.materials.append(ink)
            place(bpy.data.objects.new('Mark',curve),0,0,0)
    cam.data.ortho_scale=.193
    aim(cam,target)
    softbox('Long key',.83,(-.216,-.18,.207),.142,.34)
    softbox('Top card',.56,(.081,-.059,.342),.37,.12)
    softbox('Cool strip',.22,(.162,.183,.158),.048,.38,(.90,.92,1))
    softbox('Front fill',.17,(.215,-.165,.099),.25,.19)
    softbox('Kicker',.55,(-.183,.121,.213),.10,.21)
    if shot!='internal':
        bpy.ops.mesh.primitive_plane_add(size=18,location=(0,0,-.0001))
        worldmat=mat('Pale floor',(.77,.785,.82),.03,.69,.84)
        assign(bpy.context.object,worldmat)
sc.render.resolution_x=wid;sc.render.resolution_y=hei
sc.render.filepath=str(output/(shot+'.png'))
bpy.ops.render.render(write_still=True)
