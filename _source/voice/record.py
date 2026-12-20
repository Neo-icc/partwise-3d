"""Optional build step. See README for the local speech model, paths and dependencies."""
from pathlib import Path
import hashlib, json, subprocess, sys
import numpy as np
import sherpa_onnx as sherpa

root = Path(__file__).resolve().parent
model = Path("kokoro-multi-lang-v1_0")
cache = Path("wav")
cache.mkdir(exist_ok=True)
media = root / "media"
media.mkdir(exist_ok=True)
rate = 24000
lang = sys.argv[1]
sid, speed = {"zh": (49, 1.0), "en": (17, 1.025)}[lang]
# Homophones for polyphonic characters in the stock Mandarin dictionary.
def spoken(s):
    if lang == "en":
        return s.replace("stapes", "stay pees").replace("Stapes", "Stay pees")
    s=s.replace("咽鼓管","烟鼓管").replace("鼻咽部","鼻烟部").replace("行波","形波")
    for a, b in [('上行','向上运动'),('三相','三项'),('一相电','一项电'),('转得','转的')]:
        s=s.replace(a,b)
    return s

def engine():
    def get(f):return str(model/f)
    k=sherpa.OfflineTtsKokoroModelConfig(model=get("model.onnx"), voices=get("voices.bin"), tokens=get("tokens.txt"),
        data_dir=get("espeak-ng-data"),dict_dir=get("dict"),lexicon=get("lexicon-zh.txt" if lang=="zh" else "lexicon-us-en.txt"),
        lang="cmn" if lang=="zh" else "en-us")
    cfg=sherpa.OfflineTtsConfig(model=sherpa.OfflineTtsModelConfig(kokoro=k, num_threads=1,provider="cpu"),max_num_sentences=1)
    return sherpa.OfflineTts(cfg)

def normalize(raw):
    x=np.array(raw,dtype=np.float32)
    assert np.isfinite(x).all() and 1<len(x)/rate<19 and np.max(np.abs(x))>.03
    edges=np.nonzero(np.abs(x)>.005)[0]
    x=x[max(0,edges[0]-1500):edges[-1]+4000]
    active=x[np.abs(x)>.009]
    x*=.132/max(np.sqrt((active**2).mean()),.001)
    x=np.tanh(x)*.94
    window=np.linspace(0,1,240,dtype=np.float32)
    x[:240]*=window
    x[-240:]*=window[::-1]
    return (x*32767).astype('<i2').tobytes()

tts=None
for topic in sys.argv[2:]:
    if not (root/(topic+'.txt')).exists(): continue
    records={}
    data=bytearray()
    for line in (root/(topic+'.txt')).read_text().splitlines():
        if not line.strip():continue
        key,cn,en=line.split('|')
        assert key not in records
        sentence=spoken(cn if lang=='zh' else en)
        token=hashlib.sha256(f'{sid} {speed} {sentence}'.encode()).hexdigest()[:12]
        wav=cache/f'{token}.pcm'
        if not wav.exists():
            if tts is None: tts=engine()
            wav.write_bytes(normalize(tts.generate(sentence,sid=sid,speed=speed).samples))
        pcm=wav.read_bytes()
        data.extend(bytes(2400))
        records[key]=[len(data)//2,len(pcm)//2]
        print(topic,lang,key,round(len(pcm)/2/rate,2),token,flush=True)
        data.extend(pcm)
        data.extend(bytes(9600))
    name=topic+'-'+lang
    path=media/(name+'.mp3')
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(rate),'-ac','1','-i','pipe:0','-codec:a','libmp3lame','-b:a','56k','-map_metadata','-1',str(path)],input=data,check=True)
    (media/(name+'.json')).write_text(json.dumps(records,indent=1)+'\n')
