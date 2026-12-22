# 暴力风扇 · Pro1 S 结构研究

## What it is

A handheld fan with a nine-blade rotor and a thumbwheel. Explore the 14 modules in the exploded view or adjust the blade radius and grip wall in the assembly.

这款高速手持风扇参照几素 Pro1 S 的外观与公开拆机资料设计。先看[整机渲染](pictures/hero.png)，再按[爆炸图](pictures/exploded.png)里的编号查阅[设计册](P1S-design.pdf)第 3、4 页。图中的位置用于区分各模块，实际拆装顺序仍需验证。

![暴力风扇的 14 个模块](pictures/exploded.png)

## Decisions

- A 版外廓为 60 × 62 × 160 mm，保留圆形数显和单滚轮。风筒中心高 130 mm，前方为 −Y。
- 风头 01–07 包含显示窗、驱动板、导流座、定子、九叶转子、风筒与进气网。
- 手柄 08–14 包含握柄、滚轮、编码器、支架、双电芯与保护板、充电与锁键、底盖。
- A 版总装的 65 个零件项在静态检查中未检出体积重叠。叶尖与护筒的名义间隙为 0.81 mm，尚未计入制造误差和运行偏摆。

## Open actions

- 实测样机并复核壁厚、卡扣、螺柱、线束路径和公差。
- 验证动平衡、防触及、风量噪声、充电温升和电池保护。当前模型仅供外观和空间评审。

## In this project

- 在 Studio 中打开副本，展开「方程式」。Tip radius 控制叶尖半径，默认 26.55 mm。Grip wall 控制握柄壁厚，默认 1.00 mm。修改后需复核干涉、间隙和图册。
- [参数化总装](assemblies/turbo_fan.py) · [风头](assemblies/airflow.py) · [手柄](assemblies/grip.py) · [共用几何](assemblies/geometry.py)
- [总装 STEP](assemblies/turbo_fan.step) · [零件明细](part-index.csv) · [四秒分解动画](GLB/P1S.glb) · [STL 预览](STL/P1S-preview.stl)
- [背面](pictures/rear.png) · [去壳](pictures/internal.png) · [模块对照](pictures/index.png) · [轴向分解](pictures/axis.png)
- [总装检查](checks/studio-interference.txt) · [STEP 回读](checks/studio-step.txt) · [复建步骤](REBUILD.md)
