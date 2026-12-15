<style>
#to-library{display:flex;align-items:center;gap:14px;text-decoration:none;color:inherit;white-space:nowrap;min-height:40px;border-radius:12px}
#to-library .go-library{display:flex;align-items:center;color:#4b515a;gap:6px;padding:6px 10px;border-radius:9px;background:#f2f3f6;font-size:13px;font-weight:550;line-height:1.5}
#to-library .go-library svg{fill:none;stroke:currentColor;width:16px;height:16px;stroke-width:2}
#to-library:hover .go-library{background:#fff0eb;color:#ce3322}
#to-library:focus-visible{outline:3px solid #2d6ac4;outline-offset:3px}
#to-library .brand{display:flex;align-items:center}
@media(max-width:1100px){#to-library{gap:10px}#to-library .go-library{font-size:12px;padding:6px 8px}}
@media(max-width:960px){#to-library .brand{display:none}#to-library .go-library{padding:8px 10px;font-size:13px;background:white;border:1px solid #dedfe2;border-radius:20px}}
@media(max-width:380px){#to-library .go-library{padding:6px 8px;font-size:12px;gap:4px}}
@media(max-height:540px) and (max-width:700px) and (orientation:landscape){#to-library .go-library{font-size:11px;padding:5px 6px}#views.seg button{padding:0 6px;font-size:11px}#views.seg{left:43%}}
#loading.failed{flex-direction:column;padding:18px;text-align:center;gap:16px}
#loading.failed a{color:#c32f2a;text-decoration:underline}
</style>
<script>
(()=>{
 const anchor=document.getElementById('to-library'),lang=document.getElementById('lang'),name=document.getElementById('library-name')
 const inViewer=window.parent!==window && window.frameElement?.id==='offline-view'
 const flags=(inViewer?window.frameElement.dataset.start:location.hash).replace(/^#/,'').split('-')
 
 function update(){
   const en=document.documentElement.lang==='en'
   name.textContent=en?'Home':'返回首页'
   const f=[...(en?['en']:[])]
   anchor.href='index.html'+(f.length?'#'+f.join('-'):'')
   anchor.title=en?'Back to home':'返回首页'
 }
 function leave(e){
   if(inViewer){e.preventDefault();parent.postMessage({kind:'library',en:document.documentElement.lang==='en'},'*')}
 }
 anchor.addEventListener('click',leave)
 new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
 update()
 const screen=document.getElementById('loading')
 function ready(){
   if(screen.hidden){
     watcher.disconnect()
     if(flags.includes('en')&&document.documentElement.lang!=='en')lang.click()
     
     update()
   }else if(screen.textContent.includes('WebGL')){
     watcher.disconnect()
     const back=document.createElement('a')
     back.href=anchor.href;back.textContent='返回首页 / Back to home';back.onclick=leave
     screen.classList.add('failed');screen.append(back)
   }
 }
 const watcher=new MutationObserver(ready)
 watcher.observe(screen,{attributes:true,childList:true,subtree:true})
 ready()
})()
</script>
