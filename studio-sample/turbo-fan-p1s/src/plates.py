"""Layout for A4 landscape sheets. Render the second page with pdftoppm for the standalone plate."""
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4,landscape
from pathlib import Path
import sys
root=Path(__file__).resolve().parents[1]
img=root/'pictures'
W,H=1500,1060
font_dir=Path('C:/Windows/Fonts')
for n,f in [('zh','msyh.ttc'),('b','msyhbd.ttc'),('a','arial.ttf'),('ab','arialbd.ttf')]:
    fm.registerFont(TTFont(n,str(font_dir/f),subfontIndex=0))
paper=landscape(A4)
c=Canvas(str(root/'P1S-design.pdf'),pagesize=paper,pageCompression=1)
c.setTitle('高速手持风扇  /  Pro1 S 复刻设计研究')
c.setAuthor('图铸  ·  结构研究')
black='#152436';muted='#506174';teal='#007b75';pale='#ecf3f4';line='#cad4d9';orange='#b65328'
def rect(x,y,w,h,color):
    c.setFillColor(HexColor(color));c.rect(x,H-y-h,w,h,fill=1,stroke=0)
def txt(x,y,s,sz=21,f='zh',color=black,align='left',maxw=None):
    if maxw and fm.stringWidth(s,f,sz)>maxw:sz=maxw/fm.stringWidth(s,f,1)
    c.setFillColor(HexColor(color));c.setFont(f,sz)
    getattr(c,dict(left='drawString',center='drawCentredString',right='drawRightString')[align])(x,H-y,s)
def rule(x,y,u,v,cl=line,lw=1.3,dot=False):
    c.setStrokeColor(HexColor(cl));c.setLineWidth(lw);c.setDash([6,6] if dot else []);c.line(x,H-y,u,H-v);c.setDash([])
def pic(f,x,y,w,h):
    path=img/(f+'.png')
    assert path.exists(),path
    c.drawImage(str(path),x,H-y-h,w,h,mask='auto')
def start(bg='#ffffff'):
    c.scale(paper[0]/W,paper[1]/H);rect(0,0,W,H,bg)
def end(n,desc):
    rule(60,997,1440,997)
    txt(60,1033,'TUZHU    /    P1S     +     REV A',16,'ab',teal)
    txt(311,1033,desc,17,'zh',muted)
    txt(1440,1033,f'{n:02d}    /    05',17,'ab',black,'right')
    c.showPage()
def h(x,y,text):txt(x,y,text,30,'b')
def title(s):txt(60,95,s,46,'b')
def para(x,y,lines,size=23,spacing=40,width=700):
    for j,s in enumerate(lines):txt(x,y+j*spacing,s,size,'zh',muted,maxw=width)
def bubble(x,y,i,r=16):
    c.setFillColor(HexColor(teal));c.circle(x,H-y,r,stroke=0,fill=1)
    txt(x,y+5.8,'%02d'%i,16,'ab','#ffffff','center')
labels=['镜片与显示窗','驱动与数显','导流座','定子与轴承','九叶转子','风筒与护筒','后进气网',
        '金属握柄','按压滚轮','编码器小板','内支架','双电芯与保护','充电与锁键','挂绳底盖']

def cover():
    start()
    txt(62,87,'TUZHU    /    PRODUCT STUDY                                      01',18,'ab',teal)
    txt(57,200,'高速手持风扇',65,'b')
    txt(60,255,'Pro1 S  金属版复刻研究',34,'b',muted)
    rule(60,302,518,302)
    para(60,354,['从原图辨识出环形出风口、圆形数显、','单滚轮与深灰色短风筒。结合品牌规格','和公开拆机，重建风头与手柄两组结构。'],22,37,460)
    txt(60,531,'60 × 62 × 160',51,'ab')
    txt(408,531,'mm',26,'a',muted)
    txt(60,572,'总装宽度、深度与高度',21,'zh',muted)
    rule(60,620,518,620)
    txt(60,687,'14',43,'ab',teal);txt(130,684,'模块',23)
    txt(289,687,'65',43,'ab',teal);txt(362,684,'CAD 零件项',23)
    txt(60,781,'设计边界',22,'b',orange)
    para(60,826,['型号根据来图推定。内部尺寸、材料和连接','按结构空间设计，待样机测绘后修订。','品牌标识仅用于来图对照。'],21,35,462)
    for i,(name,label) in enumerate([('hero','正面   /   按压调速滚轮'),('rear','背面   /   进气网与充电口')]):
        x=560+i*450
        c.saveState();p=c.beginPath();p.rect(x,H-875,430,806);c.clipPath(p,stroke=0)
        pic(name,x-87,69,604.5,806);c.restoreState()
        txt(x+215,926,label,20,'zh',muted,'center')
    end(1,'结构概念评审稿     /     以用户来图为外观基准')
def exploded():
    start('#f5f8fa')
    txt(60,59,'P1S    /    ASSEMBLY',18,'ab',teal)
    title_y=123
    txt(57,title_y,'整机爆炸图',49,'b')
    txt(60,166,'风头沿轴线展开，握柄分列于下方。',20,'zh',muted)
    # Orthographic plate. Centers in the same coordinate system as the render.
    ox,oy=36,104
    def axis(x):return 476-3.5*73-.18*(x-714)
    rule(ox+37,oy+axis(37),ox+1388,oy+axis(1388),'#83adae',1.35,True)
    rule(ox+1004,oy+144,ox+1004,oy+863,'#83adae',1.35,True)
    for u,v in [(120,358),(394,510),(600,749),(768,944),(1068,1287)]:
        rule(ox+u,oy+583-(u-160)*.047,ox+v,oy+583-(v-160)*.047,'#aac0c4',1.15,True)
    pic('axis',ox,oy,1428,952)
    for i,(x,y,top) in enumerate([(108,264,168),(231,247,110),(410,166,58),(591,199,18),(734,119,-16),(1004,47,-36),(1256,17,-36)],1):
        x+=ox;y+=oy;top+=oy
        if i==1:top=244
        if i==2:top=212
        if i==3:top=193
        rule(x,top+12,x,y-9,'#719296',1.25)
        bubble(x,y-9,i)
        txt(x,top,labels[i-1],20,'b',black,'center')
    for i,x,y,base in [(9,196,616,741),(10,364,609,704),(11,564,777,858),(12,764,773,858),(14,1004,852,878),(13,1218,575,691)]:
        x+=ox;y+=oy;base+=oy
        if i==14:
            rule(x+68,y-23,x+138,y-23,'#719296')
            bubble(x+76,y-23,i);txt(x+149,y-16,labels[i-1],20,'b')
        else:
            rule(x,y+10,x,base-26,'#719296');bubble(x,y+9,i)
            txt(x,base,labels[i-1],20,'b',black,'center')
    rule(1115,oy+393,1184,oy+393,'#719296')
    bubble(1115,oy+393,8);txt(1196,oy+401,labels[7],20,'b')
    rule(58,908,445,908)
    txt(60,946,'气流方向     后网   →   叶轮   →   环形出风口',19,'b',teal)
    end(2,'编号与 CAD 树、零件索引一致     /     展开位移仅用于辨识部件')
heads=[
('镜片与显示窗','烟黑镜片 Ø34.64，前缘配亮边压圈。','数显取 100 档，光标为外观表达。','复核透光率、胶层及镜片止口。'),
('驱动与数显','Ø33.40 圆板，板厚 1.13，双螺钉定位。','正面数码管和遮光片，背面控制器与桥臂。','核对器件高度、散热和插座方向。'),
('导流座','六筋连接中心座与风道，喉部内径 Ø52.50。','下筋加宽，预留 Ø3.36 过线通道。','测量导流筋角度和线束弯曲空间。'),
('定子与轴承','九齿铁芯与铜线包，双轴承孔 Ø3.14。','三相无刷架构，绕组按外包络表达。','槽极配比、绕线规格与轴承选型待定。'),
('九叶转子','九片扭曲叶面与杯形轮毂合并，转轴 Ø3。','叶尖 Ø53.10，磁环套于定子外侧。','复核材料、动平衡、离心强度和噪声。'),
('风筒与护筒','筒外径 Ø60，内径 Ø57.90，内衬孔 Ø54.72。','前后饰圈间总深 62，底部留走线和固定孔。','确认同心度、装配偏心和壳体变形。'),
('后进气网','22 根径向筋，外圈 Ø57.42，背面中心盖。','周边六处定位凸台表示卡接位置。','按实物重画弹扣，验证防触及和进气阻力。')]
grip=[
('金属握柄','30.60 × 40.20 长圆截面，壁厚 1.00。','上端按 Ø60.20 风筒相贯面切口。','测量握柄截面及与风筒交界处的缝隙。'),
('按压滚轮','装饰框 9.07 × 22.57，滚轮宽 4.69。','42 条凸纹，轴心距底面 87.40。','复核拇指触感、按压行程与回弹。'),
('编码器小板','18.50 × 21.54 小板，旋转检测与按压分置。','面向前窗，插座朝握柄内部。','测定编码器脚位和轴端联接方式。'),
('内支架','双纵梁夹持电芯，两上螺柱中心距 14。','顶部框体托住两块板，底部留螺钉位置。','实测螺纹、锁附深度及线束避让。'),
('双电芯与保护','两节 18650 前后排列，中心距 18.56。','保护板、绝缘环与蓝色包膜分别表达。','核对实际包厚、极耳、绝缘和保护参数。'),
('充电与锁键','USB-C 中心高 91.55，锁键槽中心高 81.50。','同板放置充电器、电感、取电芯片与插座。','复核插拔余量、锁止行程和充电温升。'),
('挂绳底盖','两处 6.71 × 2.34 穿绳孔，上方连通。','底面有胶垫，盖板预留两处沉孔。','验证绳桥强度、底垫摩擦及螺钉咬合。')]
def sheet(data,n):
    start()
    title('风头组件' if n==3 else '手柄组件')
    txt(1440,85,('01 – 07     /     AIR PATH' if n==3 else '08 – 14     /     GRIP'),21,'ab',teal,'right')
    startx=[-209,-151,-82,-13,52,131,212] if n==3 else [-205,-139,-75,0,68,139,207]
    c.saveState();p=c.beginPath();p.rect(50,H-383,1400,267);c.clipPath(p,stroke=0)
    rect(50,116,1400,267,'#f3f6f8')
    width=1117 if n==4 else 1300
    delta=750-0.5*width
    pic('index',delta,246-(67 if n==3 else 177)*width/504,width,width/2)
    c.restoreState()
    for i,x in enumerate(startx):
        bubble(750+x*width/504,382,i+1+(n-3)*7)
    for x,s in [(61,'编号   /   模块'),(360,'结构与配合尺寸  ·  mm'),(929,'下一轮验证')]:
        txt(x,447,s,20,'b',teal)
    rule(60,464,1440,464,teal,1.65)
    for j,(title_,l1,l2,l3) in enumerate(data):
        y=464+j*73
        txt(62,y+43,f'{j+1+(n-3)*7:02d}',21,'ab',teal)
        txt(119,y+44,title_,22,'b')
        txt(359,y+30,l1,20,'zh',black,maxw=545);txt(359,y+58,l2,19,'zh',muted,maxw=545)
        txt(929,y+43,l3,20,'zh',black,maxw=507)
        if j<6:rule(60,y+73,1440,y+73)
    end(n,'尺寸来自本版模型，供布置复核。板件与芯片采用外形包络，未定义电路。')
def review():
    start();title('依据与实测计划')
    rect(1014,56,429,904,pale)
    pic('internal',952,136,552,736)
    txt(1229,918,'去壳视图   /   未绘线束',19,'b',muted,'center')
    h(60,177,'01   型号取舍')
    para(60,222,['来图只有单滚轮。品牌页给出约 60 × 62 × 160 mm，另一版说明书给出','59 × 61 × 157 mm，部分示意图还多出独立按键。首版采用前一组外廓，','前面按来图保留单滚轮。优先测量样机的总高、筒径、筒深与滚轮中心高。'],22,36,910)
    h(60,376,'02   电池标称口径')
    para(60,421,['拆机样品为两节 3.7 V、2500 mAh 电芯串联。按 7.4 V × 2.5 Ah 计算，','总能量为 18.5 Wh，与品牌按 3.7 V 折算的 5000 mAh 一致。','充电板参照 USB-C 18 W 架构布置。电气连接、固件和保护阈值均待设计。'],22,36,910)
    h(60,577,'03   几何检查')
    para(60,622,['STEP 回读得到 14 个模块、65 个零件项。总装静态干涉检查未检出重叠。','叶尖至护筒的名义间隙为 0.81 mm，未计入公差、热变形和旋转偏摆。','实际试制前需验证叶轮防护、电池保护、温升、风量和噪声，当前未放行生产。'],22,36,910)
    rule(60,747,954,747)
    txt(60,795,'资料来源  /  点击打开',21,'b',teal)
    for j,(name,url) in enumerate([
        ('JisuLife 官网  ·  Pro1 S 规格、叶数及容量口径','https://jisulife.co.jp/pages/pro1-s'),
        ('JisuLife 产品说明书  ·  进出风方向、接口与按键图','https://cdn.shopify.com/s/files/1/0646/7046/6111/files/Manual_HandheldFan_Pro1_S.pdf?v=1775706950'),
        ('充电头网  ·  2024 年 7 月 3 日实物拆解，风机、板件与电芯','https://www.chongdiantou.com/archives/342168.html'),
        ('多语言版说明书  ·  第 48 至 51 页，分件关系及另一组尺寸','https://manuals.plus/m/fb0f9253ab1113b5d0458ac5e4d114b14731674b1482d3ea28c407b1dc0bf36d_optim.pdf#page=48')]):
        y=839+39*j
        txt(60,y,'%02d'% (j+1),17,'ab',teal);txt(107,y,name,20,'zh',muted)
        c.linkURL(url,(60,H-y-6,945,H-y+24),relative=1,thickness=0)
    end(5,'调研采用用户来图与公开资料，未取得原厂工程图或实物样机。')
cover();exploded();sheet(heads,3);sheet(grip,4);review();c.save()
