// id, Chinese name, English name, two captions and a motion indicator
export const LESSONS={
 motor:{
 title:['电动汽车电驱','Electric drive'],sub:['永磁同步电机 · 单挡减速器','Permanent-magnet motor · Fixed reduction'],
 intro:['电池送来的直流电，怎样让两根半轴转起来？试试下面三个演示，也可以直接点选模型。','How does DC power turn the two axles? Start a demonstration or select parts on the model.'],
 views:['windings','rotor','inverter','counter','diff','output'],
 demos:[
 ['磁场驱动','Magnetic drive','windings stator rotor phases','三相电流在定子里形成旋转磁场，牵引带有磁极的转子。红蓝表示交替的磁极。','Three phase currents create a rotating field in the stator. The rotor follows it. Red and blue mark opposite poles.',-.59,.29],
 ['两级减速','Gear reduction','input counter diff output','18 齿带 54 齿，再由 20 齿带 60 齿。两次外啮合使转向反转两次，输出转速降至九分之一。','18 drives 54 teeth, then 20 drives 60. Two reversals give the original direction at one ninth of the speed.',-1.52,.155],
 ['能量回收','Regeneration','supply inverter phases windings rotor input counter diff output','松开加速踏板时，车轮可反拖电机发电。扭矩方向改变，电能经逆变器送回电池，车轮仍向前转。','During regenerative braking the wheels drive the motor. Torque reverses as energy returns through the inverter to the battery. The car still rolls forward.',-.78,.47]
 ],
 list:[
 ['supply','高压直流接口','DC terminals','两根橙色高压线接到画面外的动力电池组。驱动时直流电进入逆变器，回收时电能沿相反方向流动。','The orange high-voltage pair connects to the battery pack outside this view. Energy flows to the inverter in drive and back to the pack in regeneration.'],
 ['inverter','逆变器','Inverter','上方盒内的功率开关把直流电变成可调的三相交流电。控制器改变电流大小与相位来调节扭矩，回收时整流。','Power switches turn DC into three-phase AC. Adjusting current and phase controls torque. The bridge rectifies generated current during braking.'],
 ['phases','三相母排','Phase conductors','三组铜导体连接逆变器和定子绕组，分别承载 U、V、W 三相电流。光点表示能量传递方向。','Three copper conductors carry the U, V and W phase currents between inverter and stator. Dots illustrate energy transfer.'],
 ['body','冷却机壳','Motor housing','带加强筋的机壳定位定子，端盖内的轴承支撑转子。机壳也把绕组与铁芯产生的热传走。','The ribbed housing locates the stator and carries bearing supports. Heat from the winding and core passes into the housing.'],
 ['stator','定子铁芯','Stator core','静止的薄钢片叠压成环形，内侧槽容纳铜绕组。铁芯引导磁通，叠片有助于减小涡流损耗。','A stack of thin steel sheets provides a magnetic path. Slots hold the windings and insulated laminations reduce eddy currents.'],
 ['windings','三相绕组','Stator windings','依次变化的三相电流让合成磁场旋转。铜线固定在槽里，转动的是磁场。亮度表示相电流变化的示意。','Alternating currents produce a rotating magnetic field while the copper stays fixed in the slots. Brightness illustrates the phase sequence.'],
 ['rotor','永磁转子','PM rotor','转子有四对交替磁极，隔着很小的气隙跟随定子的旋转磁场。每转一圈，电流完成四个电周期。','Four pole pairs follow the stator field across a narrow air gap. One mechanical revolution takes four electrical cycles.',1],
 ['case','减速器壳体','Gear housing','壳体固定各轴轴承的位置，维持齿轮中心距，并将润滑油留在齿轮箱中。切换外观可看端盖。','Bearing seats keep the gear centres aligned. The case retains lubricant. Choose Exterior to see the cover.'],
 ['input','输入小齿轮','Input pinion','转子与这个 18 齿小齿轮同速旋转。小齿轮推着 54 齿大齿轮转动，开始第一级减速。','This 18-tooth pinion turns with the rotor. Its teeth drive the 54-tooth gear in the first reduction stage.',1],
 ['counter','中间轴齿轮组','Countershaft','同一根轴上固定了 54 齿大齿轮和 20 齿小齿轮。两轮同速，转向与输入轴相反，转速是它的三分之一。','The 54-tooth gear and 20-tooth pinion turn together on one shaft, opposite the input and at one third its speed.',1],
 ['diff','主减速齿轮与差速器','Final drive & differential','60 齿大齿轮带动差速器壳。差速器允许弯道内外轮转速不同。这里演示直行，两侧等速，内部锥齿轮简化。','The 60-tooth gear turns the differential carrier. It allows unequal wheel speeds in turns. This straight-line example has equal speeds. Internal bevel gears are simplified.',1],
 ['output','左右半轴','Output axles','半轴将差速器的扭矩传给两侧车轮。直行时电机转九圈，半轴各转一圈。两端只展示到接头。','Axles take torque to the wheels. In straight-line motion each makes one turn for every nine motor turns. The model ends at the joints.',1]
 ]},
 turbo:{
 title:['涡轮增压发动机','Turbo engine'],sub:['直列四缸 · 四冲程汽油机','Inline four · Four-stroke gasoline'],
 intro:['废气离开气缸后还能做什么？转动模型看看增压器的两端，或在下方逐步查看 1 缸的四个冲程。','What happens after exhaust leaves the cylinders? Turn the model to view both sides of the turbo, or step through cylinder 1 below.'],
 views:['pistons','crank','intake','compressor','turbine','cooler'],
 demos:[
 ['四冲程','Four strokes','pistons rods crank valves plugs block','跟踪最左侧的 1 缸。曲轴转两圈，活塞依次完成进气、压缩、做功和排气。点下方阶段可定格。','Watch cylinder 1 on the left. Two crank revolutions complete intake, compression, power and exhaust. Select a stage below to pause.',.06,.08],
 ['废气驱动','Exhaust drive','manifold turbine shaft compressor','废气进入涡轮并膨胀做功。涡轮通过同一根轴带动压气机，两侧转速相同，气体彼此隔开。','Expanding exhaust spins the turbine. The shaft turns the compressor at the same speed. The waste gas stays separate from the intake air.',2.52,.27],
 ['增压进气','Charge air','compressor cooler intake valves','新鲜空气先被压气机压缩，温度随之升高。中冷器散热后，较冷的空气经进气歧管分配给各缸。','The compressor raises air pressure and temperature. The intercooler removes heat before the manifold distributes the charge to each cylinder.',.34,.23]
 ],
 list:[
 ['block','气缸体与缸套','Cylinder block','四个缸筒引导活塞运动。示例缸径和行程均为 86 mm，总排量约 2.0 L。剖面移去近侧缸壁，颜色表示缸内阶段。','Four bores guide the pistons. An 86 mm bore and stroke give about 2.0 L in total. The near wall is cut away to show the gas phase.'],
 ['pan','油底壳','Oil sump','位于曲轴下方，收集回流的润滑油。机油泵从此处吸油，向轴承等摩擦表面供油。','Below the crankshaft, the sump collects returning oil. A pump draws it from here and feeds bearings and other sliding surfaces.'],
 ['head','气缸盖','Cylinder head','封闭气缸上部，容纳进排气通道、气门机构和火花塞。凸轮轴支承在上方。','The head closes each cylinder and carries intake and exhaust passages, valves, spark plugs and camshaft supports.'],
 ['pistons','活塞与活塞环','Pistons & rings','燃气膨胀时向下推动活塞，压缩时曲轴反过来推动它上行。活塞环密封气体、控制缸壁上的油膜。','Expansion drives the piston down. During compression the crank pushes it back up. Rings seal the gas and control the oil film.',1],
 ['rods','连杆','Connecting rods','小头绕活塞销摆动，大头跟随曲柄销转动。连杆长度固定，改变了力的方向，把往复运动变成旋转。','The small end pivots at the piston pin while the big end follows the crankpin. A fixed-length rod converts reciprocation into rotation.',1],
 ['crank','曲轴','Crankshaft','偏心曲柄把连杆传来的力转为扭矩。1、4 缸同向运动，2、3 缸同向运动，两组相差半圈。','Offset crankpins turn rod force into torque. Pistons 1 and 4 move together, half a revolution out of phase with 2 and 3.',1],
 ['flywheel','飞轮','Flywheel','飞轮固定在曲轴输出端，储存旋转动能，使间歇的做功冲程更平稳地带动传动系统。','The flywheel stores rotational energy at the crank output, smoothing the torque pulses delivered to the transmission.',1],
 ['timing','正时传动','Timing drive','曲轴通过正时传动带动两根凸轮轴。曲轴转两圈，凸轮轴转一圈，使气门按四冲程顺序开启。','The timing drive links both cams to the crank. Two crank revolutions produce one cam revolution, timing the valves over four strokes.',1],
 ['cams','双凸轮轴','Camshafts','两根凸轮轴分别控制进气门和排气门。凸起的轮廓周期性压下气门升程机构，基圆经过时气门关闭。','The intake and exhaust cams run at half crank speed. Each lobe depresses its valve train. The valve closes as the base circle returns.',1],
 ['valves','气门与弹簧','Valves & springs','进气门放入新鲜空气，排气门放出废气。弹簧帮助气门回座。这里按理想四冲程显示，省略真实机型的气门重叠。','Intake valves admit air and exhaust valves discharge spent gas. Springs reseat them. Ideal timing here omits real valve overlap.',1],
 ['plugs','火花塞','Spark plugs','压缩末期火花点燃油气混合物，燃烧使压力迅速上升，推动活塞做功。供油机构在此省略。','A spark near the end of compression ignites the mixture. Rising pressure drives the power stroke. Fuel delivery is omitted.'],
 ['manifold','排气歧管与排气管','Exhaust path','各缸的高温废气汇入歧管，在涡轮中膨胀后沿排气管流走。转到背面看气路。「外观」显示涡轮出口的排气管。','Hot exhaust from each cylinder merges in the manifold. After expanding through the turbine it exits the exhaust pipe. Choose Exterior to see the outlet pipe behind the engine.'],
 ['turbine','废气涡轮','Exhaust turbine','热端蜗壳将废气导向涡轮叶片。废气膨胀，把一部分能量传给叶轮。独立查看时转到背面看叶片。','The hot-side scroll directs exhaust onto the turbine blades. Expansion transfers energy to the wheel. View from the rear to see the blades.',1],
 ['shaft','增压器共轴','Turbo shaft','这根短轴连接涡轮与压气机，中间轴承支撑高速旋转。它与发动机曲轴没有固定的转速比。','This bearing-supported shaft couples the turbine to the compressor. There is no fixed gear ratio to the crankshaft.',1],
 ['compressor','压气机','Compressor','叶轮从轴向吸入新鲜空气并向外加速。扩压通道把一部分速度转为压力，再由蜗壳收集。','The impeller draws in fresh air axially and accelerates it outwards. Diffusion converts some velocity to pressure before the scroll collects it.',1],
 ['cooler','中冷器','Intercooler','压缩后的空气变热。空气通过中冷器时放热，在相近压力下密度提高。此处把中冷器放在发动机旁方便观察。','Compression heats air. Cooling it increases density at similar pressure. The cooler is shown beside the engine to expose the flow path.'],
 ['intake','进气歧管','Intake manifold','分配管把冷却后的增压空气送到各缸的进气口。每一缸只在进气门开启时吸入空气。','The plenum and runners deliver cooled charge air to each intake port. Flow enters a cylinder when its intake valve opens.']
 ]}}

