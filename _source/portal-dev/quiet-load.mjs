/* Keep automated high-volume 3D playback checks out of the visitor counter.
   Tests for the actual community interface run without this filter. */
export async function excludeStressTraffic(p){
  if(!process.env.LIVE_BASE)return
  await p.route('https://partwise-ideas-neo-icc.boiledkoala128.chatgpt.site/event',route=>route.fulfill({
    status:200,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'https://neo-icc.github.io'},body:'{"ok":true}'}))
}
