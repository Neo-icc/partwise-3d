"""Match captions to pauses in locally synthesised speech."""
from pathlib import Path
import numpy as np
import json,re,subprocess
voice=Path(__file__).resolve().parent
for topic in ('eye','ear'):
 for j,lang in enumerate(['zh','en']):
  f=voice/'media'/(topic+'-'+lang)
  path=f.with_suffix('.json')
  meta=json.loads(path.read_text())
  # Keep existing alignment from the speech provider when present.
  if all(len(v) > 2 and v[2] for v in meta.values()): continue
  pcm=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(f.with_suffix('.mp3')),'-f','s16le','-ar','24000','-ac','1','-']),'<i2').astype(float)
  for l in (voice/(topic+'.txt')).read_text().splitlines():
   k,zh,en=l.split('|')
   a,n=meta[k][:2]; sec=n/24000
   pieces=[t.strip() for t in re.split('(?<=[。？！])' if not j else r'(?<=[.?!])\s+', [zh,en][j]) if t.strip()]
   line=pcm[a:a+n]
   assert np.isfinite(line).all() and len(line)==n and abs(line).mean()>305 and np.max(abs(line))<32767
   energy=np.mean(abs(line[:n//240*240].reshape(-1,240)),axis=-1)
   smooth=np.convolve(energy,np.ones(15)/15,'same')
   cuts=[0]
   for i in range(1,len(pieces)):
    ideal=sec*sum(map(len,pieces[:i]))/sum(map(len,pieces))
    ts=np.arange(len(smooth))/100
    value=smooth+np.abs(ts-ideal)*730
    value[(ts<max(cuts[-1]+.53,ideal-.9))|(ts>min(sec-.5,ideal+.9))]=1e9
    cuts.append(round(float(ts[np.argmin(value)]),2))
   cuts.append(round(sec,4))
   assert all(b>a for a,b in zip(cuts,cuts[1:]))
   meta[k]=[a,n,[[s,cuts[i],cuts[i+1]] for i,s in enumerate(pieces)]]
  print(f,'tour',round(sum(v[1] for k,v in meta.items() if k.startswith('scene'))/24000,1),'s |',len(meta),'clips',sum(len(v[2]) for v in meta.values()),'captions')
  path.write_text(json.dumps(meta,ensure_ascii=False,indent=1)+'\n')
