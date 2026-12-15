// The four fields on a detail are its Chinese and English names, its displacement
// in mm in the component's own coordinates, and its two captions.
const wheel={
  tire:['轮胎','Tire',[0,0,418],'充气外胎包住轮圈，接触路面，提供抓地力和缓冲。','The inflated tire seats on the rim. Its contact patch provides grip and absorbs bumps.'],
  body:['轮圈','Rim',[0,0,131],'轮圈固定轮胎，并把轮胎受到的力分散到各根辐条上。','The rim seats the tire and distributes loads across the spokes.'],
  spokes:['辐条','Spokes',[0,0,-154],'两侧交叉排列的辐条在张力下连接轮圈和花鼓，传递扭矩。','Crossed spokes connect the hub to the rim under tension and transfer torque.'],
  hub:['花鼓','Hub',[0,0,-384],'花鼓位于轮心。轴承让轮体相对固定的车轴转动。','Bearings inside the hub allow the wheel to spin around the fixed axle.']
}
const brake={
  body:['碟片','Rotor',[0,0,45],'碟片随车轮旋转，外圈的两个平面供刹车片夹紧。','The rotor spins with the hub. Pads grip both sides of its outer track.'],
  pad:['刹车片','Brake pads',[0,0,-11],'两片摩擦材料从碟片两侧靠近，夹紧后把动能转为热量。','Two friction pads press against the rotor, converting motion into heat.'],
  caliper:['卡钳','Caliper',[0,0,-59],'卡钳固定在车架或前叉上，内部活塞推动刹车片。','The caliper stays on the frame or fork and pushes the pads inward using pistons.']
}
export const details={
  frame:{
    body:['下管','Down tube',[95,-64,0],'连接头管与五通，承受前轮和踩踏带来的载荷。','Joins the head tube and bottom bracket, carrying steering and pedaling loads.'],
    top:['上管','Top tube',[0,130,0],'上管把头管与座管连成车架前部的三角结构。','Ties the head and seat tubes together to complete the front triangle.'],
    head:['头管与碗组','Headset',[155,36,0],'头管内的轴承让前叉舵管沿固定轴线转动。','The head tube houses bearings that guide the steerer around one axis.'],
    seat:['座管','Seat tube',[-65,35,0],'座管夹持座杆，把骑手的重量传给车架。','The seat tube holds the seatpost and transfers the rider’s weight.'],
    bearing:['五通与中轴轴承','Bottom bracket',[0,-117,0],'中轴轴承支撑贯穿五通的曲柄轴。','The bottom bracket supports the rotating crank spindle.'],
    rear:['后叉','Rear triangle',[-180,-25,0],'后上叉和后下叉共同定位后轴，支撑后轮。','Seatstays and chainstays locate the rear axle and support the wheel.']
  },
  fork:{
    body:['舵管','Steerer',[-23,75,0],'穿过头管轴承，接受把立传来的转向力矩。','Passes through the headset and receives steering torque from the stem.'],
    blades:['叉肩与叉腿','Crown & blades',[0,0,0],'叉肩连接左右叉腿，把轮轴载荷传给舵管。','The crown joins the blades and carries axle loads into the steerer.'],
    axle:['叉端与轴头','Dropouts',[23,-65,0],'两侧叉端把前轮轴固定在同一条轴线上。','Both dropouts locate the two ends of the front axle.']
  },
  bars:{
    body:['把立','Stem',[-125,25,0],'把立夹紧舵管和车把，传递转向力矩。','The stem clamps the bars to the steerer and transmits steering torque.'],
    grips:['弯把与手变套','Drops & hoods',[0,0,0],'弯把提供多种握位，手变套支撑双手。','Curved bars give multiple riding positions. The hoods support the hands.'],
    lever:['刹车手柄','Brake levers',[113,0,0],'手柄绕上方的小轴转动，将握力传给液压系统。','Each lever pivots at the hood and applies pressure to the hydraulic circuit.']
  },
  saddle:{
    body:['鞍面与底壳','Shell',[0,23,0],'两侧较宽的后部支撑坐骨，中间凹槽减轻局部压力。','The wider rear supports the sit bones. A central channel relieves pressure.'],
    rails:['座弓','Rails',[0,-34,0],'两根金属导轨被座杆夹头固定，可调整座垫的前后位置。','Two rails attach to the seatpost clamp and allow fore-and-aft adjustment.']
  },
  post:{
    body:['杆身','Post',[0,-18,0],'杆身插入车架座管，外侧刻度帮助重复设定高度。','The shaft slides into the seat tube. Marks help reproduce a height setting.'],
    clamp:['夹头','Clamp',[-16,48,0],'夹头锁住两根座弓，保持座垫位置与角度。','The clamp locks both saddle rails in position and sets the saddle angle.']
  },
  frontWheel:wheel,rearWheel:wheel,frontBrake:brake,rearBrake:brake,
  crank:{
    body:['曲柄轴','Spindle',[0,0,-155],'曲柄轴穿过中轴轴承，使两侧曲柄保持相差半圈。','The spindle runs through the bearings and keeps the two arms half a turn apart.'],
    arms:['曲柄臂','Crank arms',[0,0,-36],'踏板施加的力通过曲柄臂转化为绕轴的力矩。','Crank arms turn pedal force into torque around the spindle.'],
    spider:['盘爪','Spider',[0,0,79],'盘爪把来自曲柄的力矩分配到牙盘的固定点。','The spider carries torque from the crank to the chainring bolts.'],
    ring:['牙盘','Chainring',[0,0,208],'46 个齿依次啮合链条滚子，每转一圈带动 46 节链条。','Its 46 teeth engage the rollers and pull 46 pitches of chain per turn.']
  },
  pedals:{
    body:['踏板轴','Pedal spindles',[0,0,0],'踏板轴旋入曲柄末端，承受踩踏载荷。','The spindles thread into the crank arms and carry the rider’s load.'],
    platform:['踏面','Platforms',[0,0,97],'踏面通过轴承绕踏板轴转动，脚可以保持水平。','Bearings let the platforms turn on the spindles so the feet can stay level.']
  },
  chain:{
    body:['内链板','Inner plates',[0,0,-133],'窄链节的两侧链板连接相邻滚子，承受链条的拉力。','The paired inner plates hold adjacent rollers and carry chain tension.'],
    roller:['滚子','Rollers',[0,0,0],'滚子依次进入齿槽，在链条绕过齿轮时减小摩擦。','Rollers engage the tooth gaps and reduce friction as the chain wraps around a sprocket.'],
    outer:['外链板与销轴','Outer plates & pins',[0,0,133],'外链板和销轴连接相邻内链节。金色快拆扣标记了一节链条。','Outer plates and pins join the inner links. The gold master link marks one position.']
  },
  cassette:{
    large:['大齿片组','Large cogs',[0,0,-64],'较大的后齿片让爬坡更省力，每次踩踏时后轮转得更少。','Larger rear cogs trade wheel speed for climbing torque.'],
    body:['19 齿工作片','19-tooth cog',[0,0,-4],'本演示中链条正在啮合的齿片，每通过 19 节链条转一圈。','The engaged cog completes one turn for every 19 chain pitches.'],
    small:['小齿片组','Small cogs',[0,0,39],'较小的后齿片在相同踏频下可以获得更高车速。','Smaller cogs give more wheel turns at the same cadence.'],
    lock:['锁环','Lockring',[0,0,88],'锁环沿塔基轴线压紧齿片组，防止轴向松动。','The lockring holds the sprockets against the freehub body.']
  },
  derailleur:{
    body:['连杆与弹簧座','Linkage',[0,30,28],'连杆决定导轮横向位置，弹簧机构对导板施加张力。','The linkage locates the upper pulley. The spring loads the cage.'],
    cage:['导板','Cage',[0,-9,-55],'两侧导板保持两个导轮的间距。','The cage holds the two pulley axles a fixed distance apart.'],
    upper:['上导轮','Guide pulley',[37,15,0],'上导轮紧靠飞轮，控制链条进入哪一片后齿轮。','The guide pulley lines the chain up with the selected sprocket.'],
    lower:['下张力轮','Tension pulley',[41,-28,0],'下轮随导板摆动，收紧回程链条，补偿链长变化。','The lower pulley takes up slack as the cage pivots.']
  }
}

export const demos={
  drive:{ids:['pedals','chain','rearWheel'],zh:'踩踏传动',en:'Pedal drive',icon:'bike'},
  steer:{ids:['bars','fork','frontWheel'],zh:'车把转向',en:'Steering',icon:'move-horizontal'},
  brake:{ids:['bars','frontBrake','rearBrake','frontWheel','rearWheel'],zh:'碟刹制动',en:'Braking',icon:'disc-3'}
}

// Name, specification, principle, and the consequences of losing the function.
export const notes={
  frame:['车架','座管角 73° · 头管角 72.5°','车架连接车轮、车座和转向机构。前后三角结构分散骑手的重量，抵抗踩踏时的弯曲和扭转。','车架若失去刚度，两轮的相对位置可能改变，操控就会不稳定。','Loss of frame stiffness can affect wheel alignment and handling.'],
  fork:['前叉','前叉偏移量 46 mm','前叉夹持前轮轴。转动车把，舵管在头管轴承内旋转，带着前轮改变方向。','舵管转动受阻会让车把难以改变前轮方向。','If the steerer binds, steering becomes difficult.'],
  bars:['弯把与刹把','手变套处约宽 400 mm','双手通过把立带动前叉转向。握紧刹把，液压系统就会推动卡钳里的刹车片。','把立松动时，车把的转角可能无法准确传给前轮。','If the stem slips, the front wheel may not follow the bars.'],
  saddle:['车座','长 259 mm · 宽 144 mm','鞍面支撑骨盆，两根座弓固定在座杆夹头里。前后调节座弓可以改变骑行姿势。','座弓失去支撑时，骑手难以保持稳定坐姿。','A failed rail can make the saddle unstable.'],
  post:['座杆','气动截面 · 7 mm 座弓夹头','座杆在座管内调节高度，将骑手的重量从车座传到车架。','夹紧力不足时，座杆可能下滑，腿部伸展角度也会改变。','A slipping post changes saddle height and leg extension.'],
  frontWheel:['前轮','700 × 29C · 24 根辐条','前轮通过花鼓轴承自由滚动，并跟随前叉转向。辐条支撑轮圈，充气轮胎保持抓地力。','轮胎失压会削弱转向稳定性，辐条张力不均会让轮圈偏摆。','Low pressure reduces steering stability. Uneven spoke tension can pull the rim out of true.'],
  rearWheel:['后轮','700 × 29C · 24 根辐条','飞轮通过塔基驱动花鼓，辐条把扭矩传到轮圈和轮胎。停止踩踏后，单向机构允许后轮继续滚动。','塔基无法啮合时，飞轮随链条转动，后轮却得不到驱动力。','A freehub that fails to engage lets the cassette turn without driving the wheel.'],
  frontBrake:['前碟刹','碟片直径 160 mm','碟片随前轮旋转，卡钳固定在前叉上。制动时两片刹车片夹住碟片，较大的碟片提供更长的力臂。','前刹失效会显著降低减速能力，尤其在重心前移时。','A failed front brake reduces stopping power, especially as weight shifts forward.'],
  rearBrake:['后碟刹','碟片直径 140 mm','后碟片随花鼓转动，固定在车架上的卡钳让刹车片压向碟片，将动能转化为热量。','后刹失效会削弱整体制动力，也会影响低速控车。','Loss of the rear brake reduces total braking force and low-speed control.'],
  crank:['曲柄与牙盘','曲柄长 170 mm · 46 齿','两侧曲柄固定在同一根轴上。推下脚踏，牙盘便拉动链条，每转一圈带过 46 节。','牙齿过度磨损会使链条难以稳定啮合。','Worn teeth can cause the chain to skip under load.'],
  pedals:['脚踏','踏面 84 × 73 mm','脚踏把脚掌的力传给曲柄。踏面能绕踏板轴转动，所以在随曲柄绕圈时仍能保持水平。','轴承卡滞会使踏面难以跟随脚掌角度转动。','Seized bearings prevent the platform from following the foot.'],
  chain:['链条','108 节 · 节距 12.7 mm','链条上段将牙盘的拉力传到后飞轮。滚子与齿片啮合，销轴让链节弯折。观察金色快拆扣就能看清运动方向。','链条断开后，脚踏仍可转动，但动力无法传到后轮。','A broken chain disconnects pedal power from the rear wheel.'],
  cassette:['后飞轮','11 速 · 11–36 齿','链条与选定的后齿片啮合。本例使用 19 齿后齿片，搭配 46 齿牙盘，脚踏一圈后轮约转 2.42 圈。','齿片磨损可能导致负载下跳链，影响动力传递。','Worn sprockets may skip under load and interrupt power transfer.'],
  derailleur:['后拨链器','两个 12 齿导轮','上导轮引导链条进入选定的齿片。下导轮与弹簧导板配合，收紧回程链条。','张力不足会增加链条跳动和脱落的风险。','Low tension allows the chain to bounce or drop.']
}
