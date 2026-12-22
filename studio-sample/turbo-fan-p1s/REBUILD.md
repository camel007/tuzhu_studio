# Pro1 S · A 版复建

## 设计依据

- [品牌规格](https://jisulife.co.jp/pages/pro1-s)给出约 60 × 62 × 160 mm、三相无刷、九叶、铝合金、100 档和 18.5 Wh。采用此组外廓，来图未显示机身铭牌。
- [品牌说明书](https://cdn.shopify.com/s/files/1/0646/7046/6111/files/Manual_HandheldFan_Pro1_S.pdf?v=1775706950)用于参考进气网、充电口及锁键。按用户照片与拆机样品保留单滚轮。[另一版说明书](https://manuals.plus/m/fb0f9253ab1113b5d0458ac5e4d114b14731674b1482d3ea28c407b1dc0bf36d_optim.pdf#page=48)列出 59 × 61 × 157 mm，需测量实物区分。
- [充电头网拆机](https://www.chongdiantou.com/archives/342168.html)用于判断驱动圆板、LED、无刷风机和手柄两块小板的位置关系。拆机样品采用两节 2500 mAh 电芯串联，电池包按 7.4 V、2.5 Ah 理解。充电与取电芯片只建外形，未定义引脚与电路。

## 复建总装

在图铸 Studio 的项目概览里选「Turbo fan」，展开特征设计树的「方程式」。Tip radius 是叶尖半径，当前 26.55 mm，脚本允许 26.10–26.85 mm。Grip wall 是握柄壁厚，当前 1.00 mm，脚本允许 0.90–1.12 mm。允许范围用于控制模型尺寸，实物能否采用还需重新验证。改动后先看干涉和间隙，再重新导出分件和图册。

参数保存在 [turbo_fan.py](assemblies/turbo_fan.py) 的 TIP_RADIUS 和 GRIP_WALL 两处。风头见 [airflow.py](assemblies/airflow.py)，手柄见 [grip.py](assemblies/grip.py)，共用几何工具见 [geometry.py](assemblies/geometry.py)。

A 版使用 cad 0.11.30 和 build123d 0.13.0 复建。下面的 PowerShell 命令在工程根目录执行。导出会更新同名文件，请先保留当前版本。核对脚本和图册内的尺寸基于 A 版，改型后需同步校对。

```powershell
$bin = Read-Host "输入 Studio 的 text-to-cad 虚拟环境 Scripts 目录"
$python = "$bin\python.exe"
$cad = "$bin\cad.exe"
& $cad server start
& $cad run assemblies/turbo_fan.py
# 将下面的标记换成本次构建输出的文档 ID
$fan = '<document-id>'
& $cad model interference $fan
& $cad model export $fan assemblies/turbo_fan.step
& $cad model export $fan GLB/P1S.glb --tolerance 0.024 --angle 7
& $cad model export $fan STL/preview-raw.stl --tolerance 0.13 --angle 24
& $python -B src/preview.py STL/preview-raw.stl
& $python -B src/verify.py
& $python -B src/modules.py
```

## 渲染和图册

渲染和排版使用单独的 Python 环境，其中安装了 cad、Blender 4.5.3 LTS 的 bpy 模块和 ReportLab。渲染脚本从 GLB 读取装配及 Module_index 动画，加上灯光、材质和外观文字。设计册需要微软雅黑、Arial 和 pdftoppm。

```powershell
$render = Read-Host "输入含 bpy 和 ReportLab 的 Python 解释器路径"
foreach ($view in 'hero','rear','internal','axis','index') {
    & $render src/studio.py $view final
}
& $render src/plates.py
pdftoppm -f 2 -l 2 -singlefile -scale-to 3200 -png P1S-design.pdf pictures/exploded
```

## 验证范围

静态装配未检出零件间体积重叠。叶尖至护筒名义间隙 0.81 mm，包膜至握柄 0.665 mm，滚轮至衬圈 0.315 mm。数值反映当前几何，尚未计入制造误差与运行偏摆。未实拆原机，叶型、磁路、各板件轮廓、紧固件及配合是重建方案，线束、螺纹、卡扣弹性细节、绕组电气参数、固件与实际功能电路暂未定义。当前用于外观和空间评审。动平衡、离心强度、防触及、温升、保护和风量噪声需在试制前另行评估。
