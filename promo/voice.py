"""The English voice of the reel, from a recording in another language. It runs on a CPU, in about four minutes.

  python3 -m venv v && v/bin/pip install torch soundfile librosa kokoro-onnx
  git clone https://github.com/myshell-ai/OpenVoice   (in api.py, take enable_watermark out of kwargs before super().__init__)
  m/: kokoro.onnx and voices.bin (kokoro-onnx, v1.0), config.json and checkpoint.pth (OpenVoiceV2, converter)
  v/bin/python voice.py am_michael   reads rec.wav and writes raw-en.wav, and prints the CUTS for src/script.ts

Kokoro says the words, and OpenVoice gives them the voice of the recording. Use it only with your own voice."""
import sys,types,os,json
H=os.getcwd(); sys.path.insert(0,H+'/OpenVoice')
for n in ('openvoice.text',): m=types.ModuleType(n); m.text_to_sequence=None; sys.modules[n]=m
import numpy as np,soundfile as sf,torch,librosa
torch.set_num_threads(2); torch.jit.script=lambda f,*a,**k: f
from openvoice.api import ToneColorConverter
from kokoro_onnx import Kokoro
C=ToneColorConverter('m/config.json',device='cpu',enable_watermark=False); C.load_ckpt('m/checkpoint.pth')
# the voice: only the parts of the recording with speech
x,r=sf.read('rec.wav'); n=r//20; e=20*np.log10(np.sqrt((x[:len(x)//n*n].reshape(-1,n)**2).mean(1))+1e-9)
keep=np.convolve(e>-50,np.ones(5),'same')>0
v=np.concatenate([x[i*n:(i+1)*n] for i in range(len(e)) if keep[i]]); L=len(v)//r//8
os.makedirs('ref',exist_ok=True); refs=[]
for i in range(L): p=f'ref/{i}.wav'; sf.write(p,v[i*8*r:(i+1)*8*r],r); refs.append(p)
me=C.extract_se(refs); each=[C.extract_se([p]) for p in refs]
cos=lambda a,b: float(torch.nn.functional.cosine_similarity(a.flatten(),b.flatten(),0))
K=Kokoro('m/kokoro.onnx','m/voices.bin'); os.makedirs('t',exist_ok=True)
SAY={"nav":["Five hundred copies. I hold the arrow down.","I let go.","The top one keeps scrolling.","That's a Win-V clone. Below it, clip history."],
"boot":["I start both at the same time.","Clip history is ready. The clone needs almost two seconds."],
"picks":["I paste a four-K screenshot.","The clone opens late.","And Enter does nothing."],
"score":["It is the same machine, and the same keys."],
"why":["Inside, the clone is a web page.","Every key goes through the whole list.","And it reads the copied image again, twice a second.","Clip history is Rust, and only draws its window."],
"sleep":["Until you copy something, it sleeps.","You copy, and the compositor wakes it up.","Eight megabytes of RAM. Zero CPU at rest."],
"text":["The database is not answering.","The tunnel dropped, and I copied that command yesterday.","Shortcut.","I type: S. S. H.","Enter. It's in the terminal."],
"end":["It works on Wayland, and on X eleven.","And also on GNOME, and on KDE Plasma.","The code is here."]}
SLOW={'score:0':.95,'text:3':.85,'end:0':.95,'end:1':.92}; VO=sys.argv[1]; SR=48000; out=[]; cuts={}; clock=0.3; sil=lambda s: np.zeros(int(s*SR),np.float32); out.append(sil(.3)); sims=[]
# the source speaker comes from a long sample: short lines alone give a poor estimate
long=' '.join(sum(SAY.values(),[]))[:420]; a,sr=K.create(long,voice=VO,speed=1.0,lang='en-us'); sf.write('t/src.wav',a,sr); src=C.extract_se(['t/src.wav'])
parts=[]
for sc,ls in SAY.items():
  for i,t in enumerate(ls):
    a,sr=K.create(t,voice=VO,speed=SLOW.get(f'{sc}:{i}',1.05),lang='en-us'); sf.write('t/a.wav',np.concatenate([np.zeros(sr//4,np.float32),a,np.zeros(sr//4,np.float32)]),sr)
    C.convert('t/a.wav',src,me,'t/b.wav',tau=0.3); y,r2=sf.read('t/b.wav',dtype='float32'); y=librosa.resample(y,orig_sr=r2,target_sr=SR)
    n=480; q=20*np.log10(np.sqrt((y[:len(y)//n*n].reshape(-1,n)**2).mean(1))+1e-9); on=np.where(q>q.max()-38)[0]
    y=y[max(0,(on[0]-4)*n):(on[-1]+10)*n]; y=y*10**((-23-20*np.log10(np.sqrt((y**2).mean())))/20)
    k=480; y[:k]*=np.linspace(0,1,k); y[-k:]*=np.linspace(1,0,k); d=len(y)/SR; cuts[f'{sc}:{i}']=[[round(clock,2),round(clock+d,2)]]; out+=[y,sil(.3)]; clock+=d+.3
w=np.concatenate(out); sf.write('raw-en.wav',w,SR); print('similarity',round(cos(C.extract_se(['raw-en.wav']),me),3),'secs',round(clock,1)); print(json.dumps(cuts))
