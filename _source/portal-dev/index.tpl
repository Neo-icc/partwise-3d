<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#f7f8fa">
<title>万物如何运作 · Partwise</title>
<meta name="description" content="选择感兴趣的 3D 互动主题，探索机械结构、生命现象与背后的原理。">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns%3D'http://www.w3.org/2000/svg' viewBox%3D'0 0 36 36'%3E%3Cpath d%3D'M18 1 35 10 18 19 1 10ZM1 14 18 23 35 14 35 20 18 29 1 20ZM1 24 18 33 35 24 35 27 18 36 1 27Z' fill%3D'%23e83f2d'/%3E%3C/svg%3E">
<style>
*{box-sizing:border-box}
:root{--ink:#1b1d21;--muted:#636872;--accent:#e83f2d;--line:#e4e6e9;--page:min(88vw,1200px);--header:78px;font-family:Arial,"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif;color:var(--ink);background:#f7f8fa}
html,body,h1,h2,p{margin:0}
body{min-height:100svh;background:radial-gradient(ellipse at 47% 30%, #fff9,transparent 69%)}
a{color:inherit;text-decoration:none}button,a{cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}button{border:0;background:none;padding:0;color:inherit;font:inherit}
button:focus-visible,a:focus-visible{outline:3px solid #3468c0;outline-offset:4px}
[hidden]{display:none!important}
svg{display:block;width:21px;height:21px;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;fill:none;flex-shrink:0}
header,nav,.brand,.tools,button,.heading,.cardtop,.category,.cardbottom,.open,footer,footer span,.head{display:flex;align-items:center}
header,.heading,.cardtop,.cardbottom,.head{justify-content:space-between}
header{height:var(--header);background:#ffffffc9;border-bottom:1px solid var(--line);padding:0 clamp(26px,3.5vw,70px)}
.brand{font-size:26px;font-weight:760;letter-spacing:-1.15px;gap:10px}
.brand svg{fill:var(--accent);stroke:none;width:31px;height:31px}
.brand span{font-weight:500;font-size:14px;letter-spacing:.02em;color:#616570;margin-left:10px;border-left:1px solid #dee0e4;padding-left:20px}
nav{gap:12px}
nav button{height:40px;border-radius:20px;gap:8px;font-size:14px;min-width:42px;justify-content:center;font-weight:540;padding:0 13px}
nav button:hover,.close:hover{background:#f1f2f5}nav svg{width:18px}
#lang{font-weight:650;font-size:13px}
#bar{width:1px;height:19px;background:#e2e3e8}
main{width:var(--page);margin:0 auto;padding:clamp(42px,7vh,95px) 0 25px}
.heading{align-items:flex-end;margin-bottom:clamp(24px,4vh,48px);gap:20px}
h1{font-size:clamp(38px,3.55vw,58px);letter-spacing:-.052em;line-height:1.18;font-weight:750}
h1 b{color:var(--accent);font-weight:inherit}
.heading p{font-size:clamp(14px,1.1vw,17px);color:var(--muted);margin-top:14px;line-height:1.55}





.gallery{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(18px,2vw,34px)}
.card{--tint:#f7f9fc;--tone:#e5472f;position:relative;display:flex;flex-direction:column;isolation:isolate;overflow:hidden;border-radius:27px;border:1px solid #e0e3e8;background:#fff;box-shadow:0 6px 15px #28344304,0 1px 4px #28344303;transition:box-shadow .3s,transform .3s,border-color .3s}
#heart{--tint:#f7f9fc;--tone:#d83550}
.cardtop{padding:clamp(21px,2vw,32px) clamp(23px,2.2vw,36px) 0;z-index:2}
.category{font-size:13px;letter-spacing:.025em;font-weight:560;gap:8px;color:#515865}
.category svg{width:19px;height:19px;color:var(--tone)}
.id{font-weight:600;font-size:12px;color:#737a87;letter-spacing:.08em}
.art{position:relative;height:clamp(275px,min(27vw,41vh),417px);margin:8px 0 11px;display:grid;place-items:center}
.art:before{content:'';position:absolute;z-index:-1;inset:-90px 0 -23px;background:radial-gradient(ellipse 82% 68% at 50% 55%,var(--tint),#fff)}
.art img{position:absolute;width:86%;height:90%;object-fit:contain;transition:opacity .33s,transform .48s cubic-bezier(.22,.7,.2,1);user-select:none;pointer-events:none}
#heart .art img{height:88%;filter:drop-shadow(0 15px 13px #53233516)}
#heart .art:after{position:absolute;bottom:0;width:35%;height:6%;content:'';background:radial-gradient(ellipse,#45436517,transparent 70%);filter:blur(3px)}

.cardbottom{position:relative;gap:12px;margin:0 clamp(23px,2.2vw,36px);padding:clamp(20px,2vw,31px) 0 clamp(24px,2.1vw,34px);border-top:1px solid #e7e9ed;flex:1}
h2{font-size:clamp(24px,2.1vw,34px);letter-spacing:-.032em;line-height:1.24;font-weight:710}
.cardbottom p{color:var(--muted);font-size:clamp(13px,1.05vw,16px);line-height:1.57;margin-top:9px}
.open{justify-content:center;width:49px;height:49px;flex:none;color:#fff;background:#202328;border-radius:50%;transition:background .24s,transform .24s}
.open svg{width:24px;height:24px}
@media(hover:hover){.card:hover,.card:focus-visible{transform:translateY(-4px);box-shadow:0 16px 35px #27283a0d,0 3px 6px #21222e04;border-color:#cfd2d8}
.card:hover .open,.card:focus-visible .open{background:var(--tone);transform:translateX(2px)}
.card:hover .art img{transform:scale(1.038)}}
.card:active{transform:scale(.99)}
footer{gap:clamp(22px,3vw,50px);color:#707681;font-size:13px;justify-content:center;margin:clamp(25px,4.2vh,52px) auto 0}
footer span{gap:8px}footer svg{width:17px}
dialog{color:var(--ink);border:0;border-radius:23px;box-shadow:0 22px 82px #09102722;background:white;padding:0 26px 25px;width:min(94vw,455px);max-height:88dvh}
dialog::backdrop{background:#19213648}
.head{border-bottom:1px solid var(--line);padding:16px 0;position:sticky;top:0;background:white}
dialog h2{font-size:21px}
.close{width:36px;height:36px;border-radius:50%;justify-content:center;margin-right:-7px}
dialog p{color:#555965;font-size:14px;line-height:1.75;margin-top:5px}
dialog h3{font-size:16px;margin:19px 0 0}
dialog .maker{display:block;color:#6c737e;font-size:12px;line-height:1.4;font-weight:450;letter-spacing:.012em;margin-top:17px}
#offline-view{border:none;display:block;width:100%;height:100dvh;position:fixed;inset:0;z-index:99;background:#fff}
@media(min-width:850px) and (max-height:800px){:root{--header:65px}main{padding:4.5vh 0 14px}.heading{margin-bottom:24px}h1{font-size:40px}.heading p{margin-top:9px}.cardtop{padding-top:20px}.art{height:clamp(232px,40vh,318px)}.cardbottom{padding:20px 0 23px}footer{margin-top:24px}}
@media(max-width:970px){:root{--page:92vw}h1{font-size:36px}.cardbottom{margin:0 21px}.cardtop{padding:20px 21px 0}.open{width:40px;height:40px}.category{font-size:12px}.id{font-size:11px}.cardbottom p{font-size:13px}}
@media(max-width:760px){:root{--header:62px;--page:93vw}header{padding:0 4vw}.brand{font-size:21px;gap:7px}.brand svg{width:26px;height:26px}.brand span{display:none}nav{gap:6px}nav button{font-size:13px;padding:0 8px;gap:6px}main{padding-top:clamp(28px,5.6vh,70px)}.heading{flex-direction:column;align-items:center;text-align:center;gap:22px}h1{font-size:clamp(30px,6vw,38px)}.heading p{margin:10px auto 0;font-size:13px;max-width:90vw}.gallery{gap:12px}.card{border-radius:19px}.cardtop{padding:17px 16px 0}.id{font-size:10px}.category svg{width:16px}.art{height:clamp(158px,34vw,256px);margin:12px 0 9px}.cardbottom{margin:0 16px;padding:16px 0 18px;flex-direction:column;justify-content:space-between;align-items:start;gap:18px}.cardbottom p{font-size:12px;margin-top:6px}.open{width:36px;height:36px}.open svg{width:19px}h2{font-size:clamp(18px,3.6vw,24px)}footer{gap:18px;font-size:12px}footer span{gap:5px}footer svg{width:15px}}
@media(max-width:550px){.cardtop{padding:15px 13px 0}.id{font-size:0}.id b{font-size:10px}.cardbottom{margin:0 13px}.category{gap:5px;font-size:11px}.heading{margin-bottom:23px}.art img{width:96%}#heart .art img{height:79%}.gallery{gap:10px}.cardbottom p{min-height:3.14em}.open{width:100%;height:35px;border-radius:12px;gap:7px}.open:before{content:'进入模型';font-size:12px;font-weight:530}html:lang(en) .open:before{content:'Explore'}.open svg{width:17px}.cardbottom{gap:15px}.art{height:clamp(133px,min(40vw,21vh),210px)}.cardbottom p{font-size:12px}footer{font-size:11px;gap:14px}footer span{flex-direction:column}footer svg{width:18px;height:19px}html:lang(en) .id{display:none}html:lang(en) h2{font-size:18px}.cardtop{gap:4px}}
@media(max-width:369px){.category{font-size:10px}.id{display:none}.cardbottom{margin:0 10px}.art{margin:7px 0}.heading{gap:17px}main{padding-top:24px}footer{margin-top:22px}.heading p{font-size:12px}h2{font-size:17px}header{padding:0 3vw}nav button{gap:5px;font-size:12px}}
@media(max-height:560px) and (orientation:landscape){:root{--header:45px;--page:92vw}.brand{font-size:18px}.brand svg{width:23px}.heading{flex-direction:row;gap:10px;align-items:center;margin:0 0 10px}.heading p,footer,.id{display:none}main{padding-top:12px}h1{font-size:23px}.cardtop{padding:10px 15px 0}.art{height:clamp(106px,34vh,210px);margin:3px 0}.cardbottom{margin:0 15px;flex-direction:row;align-items:center;padding:10px 0;gap:10px}.cardbottom p{display:none}.open{width:30px;height:30px}.open svg{width:17px}h2{font-size:17px}.category{font-size:11px}.category svg{width:16px;height:16px}.card{border-radius:15px}.open:before{display:none}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}

@media(min-width:761px) and (min-height:801px) and (max-height:950px){
 main{padding-top:5.5vh;padding-bottom:15px}
 .heading{margin-bottom:3.25vh}
 .art{height:min(27vw,39.4vh)}
 footer{margin-top:3.3vh}
 .cardtop{padding-top:23px}
 .cardbottom{padding-top:23px;padding-bottom:25px}
}
@media(min-width:761px) and (min-height:541px) and (max-height:800px){
 main{padding-top:4vh;padding-bottom:12px}
 .heading{margin-bottom:20px}
 .art{height:min(27.5vw,max(203px,calc(100vh - 450px)))}
 footer{margin-top:19px}
 .cardbottom{padding-top:18px;padding-bottom:19px}
 .cardtop{padding-top:18px}
}
@media(min-width:761px) and (min-height:541px) and (max-height:664px){
 main{padding-top:20px}.heading p,footer{display:none}
 .heading{margin-bottom:16px}h1{font-size:34px}
 .art{height:clamp(176px,calc(100vh - 360px),297px)}
}
@media(max-width:550px){
 .art img{width:92%}
 html:lang(en) h2{font-size:17px}
 .cardbottom p{line-height:1.65}
}

.heading{justify-content:center;text-align:center}
.heading h1{padding-left:.3em}
html:lang(en) h1{padding-left:0}
.open{width:auto;height:44px;border-radius:30px;gap:11px;font-size:14px;font-weight:570;padding:0 19px;white-space:nowrap}
.open svg{width:19px;height:19px}
.cardbottom p{text-wrap:pretty}
.open:before,html:lang(en) .open:before{content:none}
@media(min-width:761px) and (max-width:1025px){.cardbottom{margin:0 19px;gap:9px}.open{font-size:12px;gap:5px;padding:0 12px;height:37px}.cardbottom p{font-size:12px}.open svg{width:16px}}
@media(max-width:760px){.open{padding:0 9px;width:100%;height:40px;gap:6px;font-weight:540;font-size:13px;border-radius:12px}.open svg{width:17px}}
@media(max-width:370px){.open{font-size:12px;padding:0 5px}.open svg{width:15px}}
@media(max-height:560px) and (orientation:landscape){
 .heading{justify-content:center}.open{width:auto;height:30px;font-size:11px;border-radius:25px;padding:0 9px;gap:4px}.open svg{width:13px}
}
@media(max-height:560px) and (max-width:590px) and (orientation:landscape){.open span{display:none}.cardbottom{margin:0 9px}.open{padding:0 7px;height:27px}h2{font-size:15px}}
#motor{--tint:#f7f9fc;--tone:#d16c19}
#turbo{--tint:#f7f9fc;--tone:#13708b}
#plane{--tone:#26779d;--tint:#f7f9fc}
#rocket{--tone:#e35534;--tint:#f7f9fc}
#emotion{--tone:#c83c56;--tint:#f7f9fc}
#eye{--tone:#087493;--tint:#f7f9fc}
#ear{--tone:#a34b23;--tint:#f7f9fc}
#plane img,#rocket img,#emotion img,#eye img,#ear img{filter:drop-shadow(0 12px 10px #2137431d)}
#camera{--tone:#d02e25}
#camera img,#motor img,#turbo img{filter:drop-shadow(0 11px 9px #20304817)}
#topics .open{flex-shrink:0}
@media(min-width:761px){
 :root{--header:clamp(60px,7.35vh,78px);--page:min(90vw,1170px)}
 main{padding:clamp(18px,3.2vh,40px) 0 14px}
 .heading{margin-bottom:clamp(16px,2.6vh,30px)}
 h1{font-size:clamp(33px,3vw,46px)}
 .heading p{margin-top:7px;font-size:14px}
 .gallery{gap:clamp(16px,1.45vw,25px)}
 .card{border-radius:22px}
 .cardtop{padding:17px clamp(16px,1.8vw,27px) 0}
 .art{height:clamp(145px,min(19.5vw,calc(48vh - 249px)),295px);margin:3px 0 7px}
 .art img{height:98%;width:90%}
 #heart .art img{height:97%}
 #heart .art:after{bottom:-3%}
 .cardbottom{padding:15px 0 18px;margin:0 clamp(16px,1.8vw,27px);gap:11px}
 .cardbottom p{margin-top:4px;font-size:clamp(12px,1.01vw,14px)}
 h2{font-size:clamp(20px,1.77vw,27px)}
 .open{height:39px;gap:8px;padding:0 15px;font-size:13px}
 footer{margin-top:19px}
}
@media(min-width:761px) and (max-width:940px){
 .cardbottom{gap:5px;margin:0 14px}
 .cardbottom p{font-size:12px}
 .open{font-size:11px;gap:5px;padding:0 10px}
 html:lang(en) .open span{display:none}
}
@media(max-width:760px) and (orientation:portrait){
 main{padding:clamp(18px,3.1vh,32px) 0 14px}
 .heading{margin-bottom:17px}
 .art{height:clamp(117px,min(34vw,17.3vh),216px);margin:6px 0}
 .art img{width:94%;height:96%}
 .cardbottom{padding:12px 0 13px;gap:11px}
 .cardbottom p{margin-top:4px;min-height:0}
 .open{height:36px}
 .cardtop{padding-top:12px}
 footer{margin-top:19px}
}
@media(max-width:358px){.cardbottom{margin:0 8px}h2{font-size:16px}html:lang(en) h2{font-size:16px}}
@media(max-height:560px) and (orientation:landscape){
 .art{height:clamp(100px,34vh,165px)}.cardtop{padding:9px 14px 0}.cardbottom{padding:9px 0}.cardbottom p{display:none}.open{height:29px}
}
@media(min-width:761px) and (min-height:561px) and (max-height:795px){
 main{padding:14px 0 8px}.heading{margin-bottom:13px}.heading h1{font-size:32px}
 .heading p{font-size:13px;margin-top:4px}
 .cardtop{padding-top:11px}
 .cardbottom{padding:10px 0 11px}
 .cardbottom h2{font-size:20px}.cardbottom p{font-size:12px}
 .art{height:clamp(121px,calc(50vh - 211px),180px);margin:1px 0 5px}
 .gallery{gap:13px}footer{margin-top:13px}
}
.heading{position:relative}
#new-topic{display:inline-flex;align-items:center;gap:10px;border:1px solid #dfe3e8;border-radius:28px;background:#fff;box-shadow:0 2px 5px #1b203405;min-height:46px;padding:5px 16px 5px 11px;font-size:14px;font-weight:600}
#new-topic img{width:48px;height:32px;object-fit:contain;filter:drop-shadow(0 3px 3px #12202e1a)}
#new-topic svg{width:16px;transition:transform .2s}
#new-topic:hover{border-color:#c7cbd1}
#new-topic:hover svg{transform:translateX(3px)}
.fresh{color:#bc321d;font-weight:700;font-size:11px;letter-spacing:.04em;background:#ffebe6;border-radius:5px;line-height:20px;padding:0 7px}
@media(min-width:861px){
 #new-topic{position:absolute;right:0;top:50%;transform:translateY(-50%)}
}
@media(max-width:860px){
 .heading{flex-direction:column;align-items:center;gap:11px}
 .heading:has(#new-topic:not([hidden])) p{display:none}
 #new-topic{min-height:36px;gap:8px;padding:3px 12px 3px 9px;font-size:13px}
 #new-topic img{width:37px;height:26px}
}
@media(max-height:560px) and (orientation:landscape){
 .heading{flex-direction:row;justify-content:space-between}
 #new-topic{min-height:30px;font-size:12px;gap:6px}
 #new-topic img{display:none}
}
.card:last-child:nth-child(odd){grid-column:1/-1}
@media(min-width:761px){
 .card:last-child:nth-child(odd){display:grid;grid-template-columns:48% 1fr;grid-template-rows:auto auto;align-content:center}
 .card:last-child:nth-child(odd) .art{grid-area:1/1/3/2;margin:24px 0}
 .card:last-child:nth-child(odd) .art:before{inset:-10% -2%}
 .card:last-child:nth-child(odd) .cardtop{align-self:end;padding:14px 6% 0 0}
 .card:last-child:nth-child(odd) .cardbottom{align-self:start;flex-direction:column;align-items:flex-start;gap:17px;border:0;margin:0 6% 0 0}
}
@media(max-width:760px){
 .card:last-child:nth-child(odd) .cardbottom{flex-direction:row;align-items:center}
 .card:last-child:nth-child(odd) .open{width:auto;flex-shrink:0}
 .card:last-child:nth-child(odd) .cardbottom p{min-height:0}
 .card:last-child:nth-child(odd) .art{height:clamp(133px,45vw,245px)}
}
@media(max-width:420px){.card:last-child:nth-child(odd) .cardbottom{align-items:stretch;flex-direction:column}}
@media(max-height:560px) and (orientation:landscape){.card:last-child:nth-child(odd) .art{height:115px}}
</style></head>
<body>
<div id="library">
<header>
<div class="brand"><svg viewBox="0 0 36 36" aria-hidden="true"><path d="M18 1 35 10 18 19 1 10ZM1 14 18 23 35 14 35 20 18 29 1 20ZM1 24 18 33 35 24 35 27 18 36 1 27Z"/></svg>Partwise<span data-en="3D Library">3D 互动图鉴</span></div>
<nav><button id="guide">@@CircleHelp@@<span data-en="Guide">使用指南</span></button><i id="bar"></i><button id="lang" aria-label="English">EN</button></nav>
</header>
<main>
<div class="heading"><div>
<h1><span data-en="How things work">万物如何运作</span><b id="mark">？</b></h1>
<p data-en="Choose a topic to start an interactive 3D lesson.">选择一个主题，进入对应的 3D 互动课堂。</p>
</div>
<a id="new-topic" hidden><img alt=""><span class="fresh" data-en="NEW">上新</span><span id="new-title"></span>@@ArrowRight@@</a>
</div>
<div class="gallery" id="topics"></div>
<template id="card-template">
  <a class="card">
    <div class="cardtop"><span class="category"><span></span></span><span class="id">TOPIC <b></b></span></div>
    <div class="art"><img alt="" draggable="false"></div>
    <div class="cardbottom"><div><h2></h2><p></p></div><span class="open"><span></span>@@ArrowRight@@</span></div>
  </a>
</template>
<template id="icon-bike">@@Bike@@</template>
<template id="icon-pulse">@@HeartPulse@@</template>
<template id="icon-electric">@@Zap@@</template>
<template id="icon-engine">@@Gauge@@</template>
<template id="icon-plane">@@Plane@@</template>
<template id="icon-rocket">@@Rocket@@</template>
<template id="icon-eye">@@Eye@@</template>
<template id="icon-ear">@@Ear@@</template>
<template id="icon-emotion">@@Brain@@</template>
<template id="icon-camera">@@Camera@@</template>
<template id="icon-box">@@Box@@</template>
<noscript>请启用 JavaScript 后使用互动模型。</noscript>
<footer><span>@@Rotate3d@@<span data-en="Orbit">旋转观察</span></span><span>@@Layers@@<span data-en="Layers">分层查看</span></span><span>@@ScanEye@@<span data-en="X-ray">多选透视</span></span><span>@@Play@@<span data-en="Playback">动态演示</span></span></footer>
</main>
<dialog id="manual" aria-labelledby="guideTitle"><div class="head"><h2 id="guideTitle" data-en="Using the models">使用指南</h2><button class="close" aria-label="关闭">@@X@@</button></div>
<h3 data-en="Choose a topic">选择主题</h3><p data-en="Open a topic to enter its own 3D lesson. Only the model you choose will load.">点击一张主题卡片，进入它的互动页面。首页只加载封面，选定主题后才加载对应的 3D 模型。</p>
<h3 data-en="Inspect and compare">旋转与多选</h3><p data-en="Drag to orbit. Scroll or pinch to zoom. Select parts on the model or in the list. Tap again to deselect. Clear keeps the current view.">拖动旋转，滚轮或双指捏合缩放。点击模型、标签或目录可以多选，再点一次取消。「清空选择」保留当前视角。</p>
<h3 data-en="Follow the motion">观察联动</h3><p data-en="Try Pedal drive, Valve motion, Gear reduction or Four strokes. Pause or change the playback speed to see a detail.">试试自行车的「踩踏传动」、心脏的「瓣膜开合」、电驱的「两级减速」和发动机的「四冲程」。使用播放和倍速控件暂停或慢放。</p>
<h3 data-en="Shoot with the M6">用 M6 拍一张</h3><p data-en="In the finder, focus on the lighthouse until both images line up. Shoot, wind, then change aperture and shoot again. Open Prints to compare the two exposures.">在「取景器」里转动对焦环，让灯塔的重影合一。按快门、过片，换一个光圈再拍一次，点「看样片」对比两张照片。</p>
<h3 data-en="Run an experiment">做一次实验</h3><p data-en="In topics 06–10, choose a variable below the model and drag its slider. Scrub the timeline to pause at any point. The waveform toggles effects separately from narration.">在第 6 至 10 课，点模型下方的变量名切换实验，拖动滑块调节。可拖动时间轴停在任一时刻。波形按钮单独控制运动音效。</p>
<h3 data-en="Learn in steps">分步讲解</h3><p data-en="In topics 09 and 10, take the full tour, or choose a chapter and press Explain. Open Notes for diagrams and quizzes. Drag the model to take control of the camera.">第 9 和 10 课可点全程讲解，也可选一节再点讲解。点图解逐句回听和自测。拖动模型接管镜头。</p>
<h3 data-en="Back to home">切换模型</h3><p data-en="Select Home at the top left to choose another topic. The software renderer runs automatically when WebGL 2 is unavailable. The heart is an educational illustration.">点左上角「返回首页」选择另一个主题。浏览器不支持 WebGL 2 时会自动切换至软件渲染。心脏为教学示意，不能用于诊断。</p>
<small class="maker" data-en="Handcrafted by Stephen, husband to Michelle, father of Evelynn.">由 Stephen 校长手搓</small>
</dialog>
</div>
<script src="topics.js?v=10"></script>
<script>
(()=>{
const $=s=>document.getElementById(s), all=s=>Array.from(document.querySelectorAll(s))
const manual=$('manual'), close=manual.querySelector('button')
const topics=window.PARTWISE_TOPICS||[]
const news=$('new-topic')
const lazyImgs=[]
const newTopics=topics.filter(t=>t.featured)
for(const [i,topic] of topics.entries()){
 const card=$('card-template').content.firstElementChild.cloneNode(true)
 card.id=topic.id
 card.dataset.page=topic.page
 card.href=topic.page
 const at=q=>card.querySelector(q)
 at('.id b').textContent=String(i+1).padStart(2,'0')
 const image=at('img')
 image.decoding='async'
 if(i===0){
  image.src=topic.cover
  if(topic.coverSm){image.srcset=topic.coverSm+' 600w, '+topic.cover+' '+topic.coverW+'w';image.sizes='(max-width:760px) 46vw, 420px'}
  image.loading='eager'
  if('fetchPriority' in image)image.fetchPriority='high'
 }else{
  image.loading='lazy'
  if('fetchPriority' in image)image.fetchPriority='low'
  lazyImgs.push([image,topic])
 }
 for(const [selector,k] of [['.category span','category'],['h2','title'],['p','summary'],['.open span','enter']]){
   const [cn,english=cn]=topic[k]
   at(selector).textContent=cn;at(selector).dataset.en=english
 }
 at('.category').prepend(($('icon-'+topic.icon)||$('icon-box')).content.cloneNode(true))
 if(topic.featured){
   news.hidden=false;news.dataset.topic=newTopics[0].id
   if(topic===newTopics[0])news.querySelector('img').src=topic.coverXs||topic.coverSm||topic.cover
   $('new-title').textContent=newTopics.length>1?newTopics.length+' 个新主题':topic.featured[0];$('new-title').dataset.en=newTopics.length>1?newTopics.length+' topics':topic.featured[1]
   at('.category').append(news.querySelector('.fresh').cloneNode(true))
 }
 $('topics').append(card)
}
news.onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||newTopics.length===1)return
 e.preventDefault()
 const first=$(news.dataset.topic)
 first.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 first.focus({preventScroll:true})
}
if(lazyImgs.length){
 const reveal=function(pair){
  const image=pair[0],topic=pair[1]
  if(image.dataset.coverDone)return
  image.dataset.coverDone='1'
  if(topic.coverSm){image.srcset=topic.coverSm+' 600w, '+topic.cover+' '+topic.coverW+'w';image.sizes='(max-width:760px) 46vw, 420px'}
  image.src=topic.cover
 }
 if('IntersectionObserver' in window){
  const pairs=new Map(lazyImgs.map(function(p){return [p[0],p]}))
  const io=new IntersectionObserver(function(entries){
   for(const entry of entries){
    if(!entry.isIntersecting)continue
    const pair=pairs.get(entry.target)
    if(pair){reveal(pair);pairs.delete(entry.target);io.unobserve(entry.target)}
   }
  },{rootMargin:'360px 0px'})
  for(const pair of lazyImgs)io.observe(pair[0])
 }else for(const pair of lazyImgs)reveal(pair)
}
if(!topics.length){
 const a=document.createElement('a')
 a.href='index.html';a.textContent='主题暂时未能载入，点击重试。'
 $('topics').append(a)
}
const words=all('[data-en]').map(e=>[e,e.textContent,e.dataset.en])
let en=false, frame=null, block, lastLink
const single=!!$('models')
function refresh(update=false){
 document.documentElement.lang=en?'en':'zh-CN'
 document.title=en?'How things work · Partwise':'万物如何运作 · Partwise'
 for(const [el,a,b] of words)el.textContent=en?b:a
 $('mark').textContent=en?'.':'？'
 $('lang').textContent=en?'中':'EN'
 $('lang').setAttribute('aria-label',en?'简体中文':'English')
 close.setAttribute('aria-label',en?'Close':'关闭')
 const hash=en?'#en':''
 for(const link of all('.card'))link.href=single?'#'+link.id+(en?'-en':''):link.dataset.page+hash
 if(!news.hidden)news.href=$(news.dataset.topic).href
 if(update&&location.hash!==hash)try{history.replaceState(null,'',location.pathname+location.search+hash)}catch{}
}
function locationChange(){
 const a=location.hash.slice(1).split('-')
 en=a.includes('en');refresh()
 if(!single)return
 if(frame){frame.remove();frame=null}
 const id=a[0]
 if(!topics.some(t=>t.id===id)){
   $('library').hidden=false;document.body.style.overflow=''
   if(lastLink){$(lastLink).focus({preventScroll:true});$(lastLink).scrollIntoView({block:'nearest'})}
   return
 }
 lastLink=id
 if(!block)block=JSON.parse($('models').textContent)
 frame=document.createElement('iframe')
 frame.id='offline-view';frame.setAttribute('allow','fullscreen');frame.setAttribute('allowfullscreen','')
 frame.title=document.title=$(id).querySelector('h2').textContent+' · Partwise'
 frame.dataset.start=location.hash
 frame.srcdoc=block[id]
 $('library').hidden=true;document.body.style.overflow='hidden';document.body.appendChild(frame)
}
$('guide').onclick=()=>manual.showModal()
close.onclick=()=>manual.close()
manual.onclick=e=>{if(e.target===manual){const b=manual.getBoundingClientRect();if(e.clientY<b.top||e.clientY>b.bottom||e.clientX<b.x||e.clientX>b.right)manual.close()}}
$('lang').onclick=()=>{en=!en;refresh(true)}
addEventListener('message',e=>{
 if(frame&&e.source===frame.contentWindow&&e.data?.kind==='library'){
  const opts=[...(e.data.en?['en']:[])]
  location.hash=opts.join('-')
 }
})
addEventListener('hashchange',locationChange)
addEventListener('pageshow',()=>{if(!frame)locationChange();for(const a of all('.card'))a.removeAttribute('aria-busy')})
try{
 const item=sessionStorage.getItem('partwise.return')
 sessionStorage.removeItem('partwise.return')
 if(!single&&topics.some(t=>t.id===item))requestAnimationFrame(()=>$(item).scrollIntoView({block:'nearest'}))
}catch{}
for(const link of all('.card'))link.addEventListener('click',e=>{
 if(single||e.metaKey||e.shiftKey||e.ctrlKey||e.altKey)return
 try{sessionStorage.setItem('partwise.return',link.id)}catch{}
 link.setAttribute('aria-busy','true')
 setTimeout(()=>link.removeAttribute('aria-busy'),12000)
})
locationChange()
})()
</script></body></html>
