export const parts=[
 ['右心房','Right atrium','接收来自全身的低氧血。舒张时血液经三尖瓣流向右心室，心房收缩为心室补充最后一部分血液。','Receives oxygen-poor blood from the body. Blood passes through the tricuspid valve into the right ventricle. Atrial contraction finishes filling it.',[-38,19,19],[-35,18,-5],-1],
 ['右心室','Right ventricle','把低氧血泵入肺动脉，送往肺部。肺循环所需压力较低，右心室肌壁通常比左心室薄。','Pumps oxygen-poor blood toward the lungs. Its wall is thinner than the left ventricle because the pulmonary circuit requires less pressure.',[-23,-18,29],[-19,-21,-8],-1],
 ['左心房','Left atrium','在心脏后上方，接收由肺静脉送回的富氧血，再经二尖瓣送入左心室。','Located posteriorly. Receives oxygen-rich blood through the pulmonary veins and empties through the mitral valve.',[31,22,15],[27,22,-9],1],
 ['左心室','Left ventricle','收缩时把富氧血经主动脉瓣泵向全身。肌壁较厚，形成心尖，是体循环的主要动力。','Its thick muscular wall generates the pressure to drive oxygen-rich blood into the aorta. It forms the apex of the heart.',[37,-39,20],[29,-38,-7],1],
 ['室间隔','Interventricular septum','两心室之间的肌性隔壁。它参与收缩，并将左、右心室的血液分开。','The muscular partition between the ventricles participates in contraction and keeps the two blood streams separate.',[5,-28,1],[5,-28,1],-1],
 ['腔静脉','Venae cavae','上腔静脉和下腔静脉分别接收来自上、下半身的低氧血，汇入右心房。','The superior and inferior venae cavae bring oxygen-poor blood from the upper and lower body into the right atrium.',[-40,51,6],[-40,50,-6],-1],
 ['肺动脉','Pulmonary arteries','从右心室出发，肺动脉干分为左右两支，把低氧血送到肺。动脉按离开心脏的方向命名。','The pulmonary trunk divides into right and left branches carrying oxygen-poor blood away from the heart and into the lungs.',[32,43,-6],[34,43,-10],1],
 ['肺静脉','Pulmonary veins','来自两肺的富氧血通过通常为四条的肺静脉回到左心房。静脉按回到心脏的方向命名。','Usually four pulmonary veins return oxygen-rich blood from the lungs to the left atrium.',[49,28,-8],[47,26,-9],1],
 ['主动脉','Aorta','从左心室接收富氧血，经主动脉弓的分支和降主动脉输送到全身。弹性管壁帮助维持舒张期血流。','Receives oxygen-rich blood from the left ventricle. Its arch and descending segment distribute blood to the body. Elastic recoil sustains flow during diastole.',[7,69,-6],[7,68,-6],1],
 ['三尖瓣','Tricuspid valve','位于右心房与右心室之间。心室充盈时开启，心室压力升高后关闭，防止血液回流右心房。','Opens to fill the right ventricle. Closes when ventricular pressure rises to prevent backflow to the right atrium.',[-22,0,2],[-22,0,2],-1],
 ['肺动脉瓣','Pulmonary valve','位于右心室流出道。当右心室压力高于肺动脉压力时打开，压力差逆转后关闭。','Opens when right ventricular pressure exceeds pulmonary arterial pressure and closes as the pressure gradient reverses.',[6,23.5,12],[6,23.5,12],1],
 ['二尖瓣','Mitral valve','连接左心房和左心室。心室收缩时关闭，腱索与乳头肌限制瓣叶向心房翻转。','Connects the left atrium and left ventricle. Chordae and papillary muscles limit leaflet prolapse during ventricular contraction.',[16,8,-3],[16,8,-3],1],
 ['主动脉瓣','Aortic valve','连接左心室和主动脉。射血期开放，心室压力降到主动脉压力以下时关闭，阻止血液倒流。','Opens for ejection from the left ventricle. Closes as ventricular pressure falls below aortic pressure to prevent backflow.',[-6,20,-7],[-6,20,-7],-1],
 ['冠状血管','Coronary vessels','冠状动脉从主动脉根部发出，给心肌供氧。心静脉收集回流血液，大部分经冠状窦回右心房。这里简化显示心脏表面分支。','Coronary arteries arise at the aortic root and supply the myocardium. Most cardiac venous blood returns to the right atrium via the coronary sinus. Surface branches are simplified.',[24,-23,30],[24,-23,30],1],
 ['肺部换气','Lung exchange','血液流经肺泡周围的毛细血管时吸收氧、释放二氧化碳。示踪点从低氧色逐渐转为富氧色。','In the lung capillaries, blood picks up oxygen and releases carbon dioxide. The tracers change to the oxygen-rich color.',[55,125,14],[55,125,14],1],
 ['全身组织','Body tissues','血液在体循环毛细血管向组织释放氧，接收二氧化碳，随后经静脉返回右心房。','Systemic capillaries deliver oxygen to tissues and collect carbon dioxide. Venous blood then returns to the right atrium.',[-5,-110,12],[-5,-110,12],-1]
]
export const stages=[
 ['心室充盈','Filling','房室瓣打开，血液从心房流入正在舒张的心室。','The AV valves open as blood flows from the atria into the relaxed ventricles.'],
 ['心房收缩','Atrial systole','心房收缩，把最后一部分血液推入心室。','The atria contract to finish filling the ventricles.'],
 ['等容收缩','Isovol. contraction','四组瓣膜关闭。心室压力快速上升，容积不变。','All four valves close. Ventricular pressure rises at constant volume.'],
 ['心室射血','Ejection','半月瓣打开，右心室向肺动脉、左心室向主动脉射血。','The semilunar valves open. Blood is ejected into the pulmonary trunk and aorta.'],
 ['等容舒张','Isovol. relaxation','四组瓣膜关闭。心室压力下降，准备再次充盈。','All valves close. Ventricular pressure falls before the next filling phase.']
]
export const guides=[
 ['如何观察','Explore the model','拖动旋转，滚轮缩放，右键或双指平移。双指捏合可缩放。聚焦画布时用方向键旋转，按 0 重置视角。','Drag to orbit. Scroll or pinch to zoom. Right-drag or move two fingers to pan. With the model focused, use the arrow keys to orbit and 0 to reset.'],
 ['点选与透视','Select and see through','点击模型、标签或目录可以多选，再点取消。原位透视保留淡轮廓，仅看所选会隐藏背景。按 Esc 清空本层或返回。','Select multiple parts on the model or in the list. Click again to remove. X-ray keeps outlines, Solo hides the rest. Esc clears or returns.'],
 ['时间与结构','Time and layers','拖动剖面滑块渐隐前壁。此处采用经过流出道的教学剖面。另一个时间滑块控制心动周期。空格播放或暂停。','Fade the front wall with the section slider. The teaching cut curves through the outflow tract. Scrub the separate time bar or use Space to play and pause.'],
 ['血液的颜色','Blood color','血液始终呈红色。富氧血较鲜红，低氧血较暗红。蓝色用于教学对比，可在颜色图例旁切换。血氧的主要变化发生在肺和组织的毛细血管。','Blood is always red. Oxygen-rich blood is brighter than oxygen-poor blood. Blue is a convention. Change the palette by the legend. Gas exchange occurs in capillary beds.'],
 ['模型边界','Model limits','成人正常心脏教学示意，非个体扫描。采用 75 次/分、每搏约 70 mL 的示例。读数来自设定曲线，不是测量值。瓣膜按典型压力时序联动，未求解流体或压力。两侧时序、冠脉、腱索和外周路径有简化。循环图的距离、耗时和粒子数量不代表真实比例。','Idealized adult heart, not a scan. Example values are 75 bpm and 70 mL per beat. Readings follow prescribed curves. Valves follow typical pressure timing without fluid or pressure simulation. Timing, coronary vessels, cords and peripheral routes are simplified. Circuit lengths, transit times and particles are schematic.']
]
