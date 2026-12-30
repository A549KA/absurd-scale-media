import json,numpy as np,subprocess
d=json.load(open('ev.json'));SR=48000;L=int(d['dur']*SR);o=np.zeros(L+SR);rng=np.random.default_rng(1)
def add(x,t,g): i=int(t*SR);o[i:i+len(x)]+=x[:len(o)-i]*g
def pop(f,l=.22):
    t=np.arange(int(l*SR))/SR;p=2*np.pi*np.cumsum(f*(1+.55*np.exp(-t*60)))/SR
    return (np.sin(p)+.35*np.sin(2*p)*np.exp(-t*18)+.12*np.sin(3.01*p)*np.exp(-t*30))*np.exp(-t*15)*np.minimum(1,t*900)
def thump(l=.7,f=46):
    t=np.arange(int(l*SR))/SR;return np.sin(2*np.pi*np.cumsum(f+95*np.exp(-t*22))/SR)*np.exp(-t*6)
def bell(f,l=1.1):
    t=np.arange(int(l*SR))/SR;return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,a,k in[(1,1,4),(2,.5,6),(3,.25,8),(4.2,.15,11)])
for e in d['ev']:
    n=e['n'];f=196*2**(n/26);add(pop(f),e['t'],.34)
    if e['m']:
        add(thump(),e['t'],.62)
        for k,r in enumerate((1,1.25,1.5)): add(bell(min(f*2*r,3800)*(.5 if f>900 else 1)),e['t']+k*.045,.085)
T=d['ev'][-1]['t'];add(thump(1.4,36),T,.9)
end=d['dur']-.45;add(bell(2600,.4),end+.02,.12)
# riser into the end
s=int(7.0*SR);t=np.linspace(0,1,s);nz=np.cumsum(rng.standard_normal(s));nz-=np.convolve(nz,np.ones(400)/400,'same');add(nz/np.abs(nz).max()*t**2.5,T-7.0,.20)
o=o[:L];o=np.tanh(o*1.15);open('fx.raw','wb').write((o*32000).astype('<i2').tobytes())
