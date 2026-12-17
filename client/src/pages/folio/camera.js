export function bindCamera(host, api){
  const abort=new AbortController();
  const on=(name,fn)=>host.addEventListener(name,fn,{signal:abort.signal,passive:false});
  const point=e=>{
    const box=host.getBoundingClientRect();
    return [e.clientX-box.left,e.clientY-box.top];
  };
  let drag,previous,tap=0,tapPoint=[0,0],speed=[0,0],moved=false;
  function start(x,y){
    speed=[0,0];api.coast(0,0);
    drag=[x,y,performance.now()];
    moved=false;
  }
  function move(x,y){
    if(!drag)return;
    const now=performance.now(), dt=Math.max(8,now-drag[2]);
    const dx=x-drag[0],dy=y-drag[1];
    if(dx*dx+dy*dy>5)moved=true;
    if(api.zoomed()){
      api.pan(dx,dy);
      speed=[dx*760/dt,dy*760/dt];
    }
    drag=[x,y,now];
  }
  function release(){
    if(drag && performance.now()-drag[2]<70 && api.zoomed())api.coast(...speed);
    drag=null;
  }
  on("wheel",e=>{
    // Pass scrolling through the resting artwork until deliberately focused.
    if(!api.zoomed() && document.activeElement!==host && !e.ctrlKey && !e.metaKey)return;
    if(e.deltaY>0&&!api.zoomed())return;
    e.preventDefault();
    const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?host.clientHeight:1);
    api.zoom(Math.exp(Math.max(-1,Math.min(1,-delta*.003))),...point(e));
  });
  on("pointerdown",e=>{
    if(e.pointerType==="touch"||e.button!==0)return;
    host.focus({preventScroll:true});
    host.setPointerCapture(e.pointerId);
    start(...point(e));
    api.pointer(...point(e),true,true);
  });
  on("pointermove",e=>{
    if(e.pointerType==="touch")return;
    const p=point(e);api.pointer(...p,true);
    move(...p);
  });
  on("pointerleave",()=>api.pointer(0,0,false));
  on("pointerup",e=>{if(e.pointerType!=="touch")release();});
  on("pointercancel",()=>{drag=null;});
  on("dblclick",e=>{e.preventDefault();api.zoom(4,...point(e));});
  function pinch(touches){
    const [a,b]=[point(touches[0]),point(touches[1])];
    return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))];
  }
  on("touchstart",e=>{
    if(e.touches.length===1){
      const p=point(e.touches[0]);start(...p);api.pointer(...p,false,true);
    }else{
      e.preventDefault();tap=0;drag=null;previous=pinch(e.touches);
    }
  });
  on("touchmove",e=>{
    if(e.touches.length>=2){
      e.preventDefault();
      const p=pinch(e.touches);
      if(previous){
        api.zoom(p[2]/previous[2],previous[0],previous[1]);
        api.pan(p[0]-previous[0],p[1]-previous[1]);
      }
      previous=p;
    }else{
      if(api.zoomed()&&e.cancelable)e.preventDefault();
      move(...point(e.touches[0]));
    }
  });
  on("touchend",e=>{
    if(previous){
      previous=null;
      if(e.touches.length===1){start(...point(e.touches[0]));moved=true;}
      return;
    }
    if(drag&&!moved){
      const now=performance.now();
      if(tap && now-tap<325 && Math.hypot(tapPoint[0]-drag[0],tapPoint[1]-drag[1])<30){
        e.preventDefault();api.zoom(4,drag[0],drag[1]);tap=0;
      }else{tap=now;tapPoint=drag;}
    }
    release();
  });
  on("touchcancel",()=>{drag=null;previous=null;tap=0;});
  on("keydown",e=>{
    const commands={"=":"in","+":"in","-":"out","0":"reset",Home:"reset",r:"replay"};
    const directions={ArrowUp:[0,60],ArrowDown:[0,-60],ArrowLeft:[60,0],ArrowRight:[-60,0]};
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(Object.hasOwn(commands,e.key))api.action(commands[e.key]);
    else if(Object.hasOwn(directions,e.key))api.pan(...directions[e.key]);
    else return;
    e.preventDefault();
  });
  return ()=>abort.abort();
}
