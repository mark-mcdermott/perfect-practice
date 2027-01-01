export const rate=24000;
type Control = [string,number,number,number,number,string];
const dynamics:Control[]=[['Threshold',-40,0,1,-22,' dB'],['Ratio',1,12,1,6,':1'],['Attack',1,100,1,3,' ms'],['Release',20,600,10,140,' ms']];
export const controls:Record<string,Control[]>={
  'fx-compression':dynamics,
  'fx-duck':dynamics,
  'fx-eq':[['Center',110,4400,10,880,' Hz'],['Gain',-18,18,1,12,' dB'],['Q',.3,8,.1,1,'']],
  'fx-chorus':[['Rate',.1,3,.1,.6,' Hz'],['Depth',0,10,.5,4,' ms'],['Mix',0,100,5,50,'%']],
  'fx-delay':[['Time',40,800,5,375,' ms'],['Feedback',0,85,5,45,'%'],['Echo level',0,100,5,65,'%']],
  'fx-room':[['Decay',.2,3,.1,1.8,' s'],['Pre-delay',0,150,5,25,' ms'],['Room level',0,100,5,60,'%']],
};
const tau=2*Math.PI;
const n=4*rate;
const wave=Float32Array.from({length:n},(_,i)=>{
  const p=tau*220*i/rate;
  let value=0;
  for(let k=1;k<=13;k++) value+=Math.sin(p*k)/k;
  return value*.4;
});
const strikes=[1,.19,.72,.32];
const rms=(x:Float32Array)=>Math.sqrt(x.reduce((s,v)=>s+v*v,0)/n);
export function example(id:string,params:number[],triangle:boolean,match:boolean){
  const [a,b,c,d=140]=params;
  const dry=new Float32Array(n), wet=new Float32Array(n);
  const eq=id==='fx-eq', chorus=id==='fx-chorus', compression=id==='fx-compression';
  const short=id==='fx-delay'||id==='fx-room';
  const curve:number[]=[];
  const freq=tau*a/rate, A=10**(b/40), alpha=Math.sin(freq)/(2*c);
  const b0=1+alpha*A,b1=-2*Math.cos(freq),b2=1-alpha*A,a0=1+alpha/A,a2=1-alpha/A;
  const attack=Math.exp(-1/(c*rate/1000)), release=Math.exp(-1/(d*rate/1000));
  let reduction=0, maximum=0, seed=42;
  for(let i=0;i<n;i++){
    const t=i/rate, u=compression?t%1:t;
    const envelope=Math.min(1,u*500,(4-t)*40);
    dry[i]=wave[i]*envelope*(compression?strikes[Math.floor(t)]*Math.exp(-u*6):short?Math.exp(-t*28):1);
    if(compression||id==='fx-duck'){
      const detector=compression?Math.abs(dry[i]):t%.5<.055?1:0;
      const desired=Math.max(0,20*Math.log10(detector+1e-8)-a)*(1-1/b);
      reduction=desired+(reduction-desired)*(desired>reduction?attack:release);
      maximum=Math.max(maximum,reduction);
      wet[i]=dry[i]*10**(-reduction/20);
    } else if(eq){
      wet[i]=(b0*dry[i]+b1*((dry[i-1]||0)-(wet[i-1]||0))+b2*(dry[i-2]||0)-a2*(wet[i-2]||0))/a0;
    } else if(chorus){
      const lfo=triangle?1-4*Math.abs((t*a)%1-.5):-Math.cos(tau*t*a);
      const delay=18+b*lfo, position=i-delay*rate/1000, j=Math.floor(position);
      const copy=(dry[j]||0)*(1-position+j)+(dry[j+1]||0)*(position-j);
      wet[i]=dry[i]*(1-c/100)+copy*c/100;
      if(i%400===0) curve.push(delay);
    } else if(id==='fx-delay'){
      const j=i-Math.round(a*rate/1000);
      const echo=j<0?0:dry[j]*c/100+(wet[j]-dry[j])*b/100;
      wet[i]=dry[i]+echo;
    } else {
      const time=t-b/1000;
      seed=(1664525*seed+1013904223)>>>0;
      const tail=time<0?0:(seed/4294967296-.5)*10**(-3*time/a)*Math.min(1,time*100);
      wet[i]=dry[i]+tail*c/100;
    }
  }
  if(eq) for(let j=0;j<240;j++){
    const w=tau*55*100**(j/239)/rate;
    const mag=(x:number,z:number)=>Math.hypot(x+b1*Math.cos(w)+z*Math.cos(2*w),b1*Math.sin(w)+z*Math.sin(2*w));
    curve.push(20*Math.log10(mag(b0,b2)/mag(a0,a2)));
  }
  for(let i=n-480;i<n;i++){
    const fade=(n-i)/480;
    dry[i]*=fade;
    wet[i]*=fade;
  }
  const gain=match?rms(dry)/Math.max(1e-8,rms(wet)):1;
  let peak=1;
  for(let i=0;i<n;i++)peak=Math.max(peak,Math.abs(wet[i]*gain),Math.abs(dry[i]));
  const before:number[]=[],after:number[]=[];
  for(let i=0;i<n;i++){
    const scale=.55/peak;
    dry[i]*=scale;
    wet[i]*=scale*gain;
    const j=Math.floor(i/400);
    before[j]=Math.max(before[j]||0,Math.abs(dry[i]));
    after[j]=Math.max(after[j]||0,Math.abs(wet[i]));
  }
  return {dry,wet,before,after,curve,maximum};
}
