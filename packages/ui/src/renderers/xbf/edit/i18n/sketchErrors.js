/** Exact messages from cad.edit. Engine details containing model data pass through unchanged. */
export const sketchErrorsZh = {
  // sketch_tools.py
  "Those entities branch. Offset Entities takes one chain of lines and arcs at a time.":
    "所选实体存在分支。“等距实体”一次只能处理一条由直线和圆弧组成的无分支链。",
  "Those entities are not one chain. Offset Entities takes one connected chain at a time.":
    "所选实体未连成一条链。请一次只选择一条连续的实体链进行等距。",
  "Select a line, an arc or a circle to offset.": "请选择要等距的直线、圆弧或圆。",
  "Type the offset as a number.": "请输入数值作为等距距离。",
  "An offset must be more than zero.": "等距距离必须大于 0。",
  "Offset a circle on its own, or one chain of lines and arcs.":
    "请单独选择一个圆，或选择一条由直线和圆弧组成的连续链进行等距。",
  "Mirror about a line: a centerline, usually.": "请选择一条直线作为镜向轴，通常选用中心线。",
  "Select the entities to mirror, then the line to mirror about.":
    "请先选择要镜向的实体，再选择作为镜向轴的直线。",
  "Select edges or a face on the model to convert.": "请在模型上选择要转换的边线或一个面。",
  "Click the part of a curve to trim.": "请单击曲线上要剪裁的部分。",
  "Click a line near the end to extend.": "请在要延伸的端点附近单击直线。",
  "Select the entities to pattern.": "请选择要阵列的实体。",
  "A pattern has 2 to 100 instances.": "阵列的实例数必须在 2 到 100 之间。",

  // sketching.py
  "This sketch is not made on a line of its own (sketch1 = Sketch(...)), so edit mode cannot change it. Ask the agent to change it.":
    "此草图未在脚本中单独占一行（如 sketch1 = Sketch(...)），无法在编辑模式下修改。请让 AI 助手修改。",
  "A point is an existing point or a place.": "请选择现有草图点，或指定新点的位置。",
  "A point needs a place.": "请指定草图点的位置。",
  "A dimension needs a value.": "请输入尺寸值。",
  "A circle needs a radius more than zero.": "圆的半径必须大于 0。",
  "A polygon has 3 to 64 sides.": "多边形的边数必须在 3 到 64 之间。",
  "A slot needs a width more than zero.": "槽口宽度必须大于 0。",
  "A spline passes through two points at least, three when it is closed.":
    "样条曲线至少需要 2 个点，闭合样条曲线至少需要 3 个点。",
  "Symmetric takes two points and a line to mirror them about.":
    "添加对称关系时，请选择两个点和一条作为对称轴的直线。",
  "Pick what to dimension again.": "请重新选择要标注尺寸的实体。",
  "Copy Entities needs how far to copy them.": "请指定复制实体的位移。",
  "Select the sketch entities to copy first.": "请先选择要复制的草图实体。",
  "The sketch's origin cannot be deleted.": "无法删除草图原点。",
};
