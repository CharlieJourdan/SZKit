import soundfile as sf,numpy as np,sys,os
d=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'sfx')
for n in sys.argv[1:]:
    x,sr=sf.read(os.path.join(d,n+'.wav'));print(n,round(len(x)/sr,2),round(20*np.log10(abs(x).max()+1e-9),1))
