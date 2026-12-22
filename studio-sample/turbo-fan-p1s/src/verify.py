"""Read the exported STEP back; report solid counts, measured interfaces and the part index."""
import build123d as bd
import csv,struct
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
names="""烟黑镜片 亮边压圈 镜片座 档位和电量光标
驱动圆板 固定螺钉 LED显示块 匀光片 遮光泡棉 控制器及桥臂 插座 测试焊盘
六筋导流座 前口内唇
定子铁芯 绕组包 绕组线纹 轴承外形 绝缘座
一体九叶轮 磁环 转轴 轴端盖
金属风筒 前唇饰边 叶轮护筒
后进气格栅 定位凸台 中心盖 后饰圈
相贯口手柄
高光面框 防尘衬圈 防滑拨轮 编码器轴
按压调速板 编码器 按压开关 信号插座 端子 阻容包络
内支架 鞍座螺钉
电芯 正极盖 绝缘垫圈 蓝色包膜 绝缘纸 保护板 保护器件 接触片
充电板 USB-C外壳 接口衬圈 插座舌片 触点 锁键框 锁键 开关 电感 充电及取电芯片 电池插座
挂绳底盖 底部胶垫 底盖螺钉""".splitlines()
modules='镜片与显示窗 驱动与数显 导流座 定子与轴承 九叶转子 风筒与护筒 后进气网 金属握柄 按压滚轮 编码器小板 内支架 双电芯与保护 充电与锁键 挂绳底盖'.split()
p=bd.import_step(ROOT/'assemblies'/'turbo_fan.step')
dims=tuple(p.bounding_box().size)
assert all(abs(a-b)<0.001 for a,b in zip(dims,(60,62,160))),dims
assert len(p.children)==len(names)==14
rows=[]; items={}
for i,g in enumerate(p.children):
    batch=names[i].split()
    assert len(g.children)==len(batch)
    for k,(q,name) in enumerate(zip(g.children,batch)):
        assert q.is_valid and len(q.solids())>0,q.label
        items[q.label]=q
        rows.append([f'{i+1:02d}.{k+1:02d}',modules[i],name,g.label+'/'+q.label,len(q.solids())])
assert len(rows)==65
with (ROOT/'part-index.csv').open('w',encoding='utf-8-sig',newline='') as f:
    writer=csv.writer(f, lineterminator='\n')
    writer.writerow(['编号','模块','零件项','STEP 路径','几何实体数（非采购数量）'])
    writer.writerows(rows)
print('STEP',dims,'mm',len(p.children),'modules',len(rows),'items',len(p.solids()),'solids')
print('sum of solids in mm3',sum(s.volume for s in p.solids()))
for left,right,target in [('nine_swept_blades','rotor_shroud',.81),('magnet_ring','laminated_core',None),
                          ('spindle','ball_bearings',.07),('blue_sleeves','saddle_cut_handle',None),
                          ('ribbed_thumbwheel','key_seal',None),('rotor_shroud','twenty_two_spokes',None)]:
    distance=items[left].distance_to(items[right])
    print(left,right,round(distance,5),'mm',flush=True)
    if target is not None:assert abs(distance-target)<.004
    assert distance>0
stl=(ROOT/'STL/P1S-preview.stl').read_bytes()
n=struct.unpack_from('<I',stl,80)[0]
assert n<200000 and len(stl)==84+50*n
print('STL',n,'facets')
