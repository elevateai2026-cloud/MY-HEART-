import {lazy,Suspense,useEffect,useLayoutEffect,useRef,useState,useSyncExternalStore} from "react";
import {Link,useLocation} from "react-router-dom";
import {ArrowLeft, ArrowRight, BookOpen, Camera, Check, Flower2, Heart, LockKeyhole, Maximize2, Minimize2, Palette, ShoppingBag, Utensils, X} from "lucide-react";
import {usersApi,valentineApi} from "../lib/api";
import {paginateMeasuredLetter} from "./valentine-letter-pages";
import InvitationPetals from "./InvitationPetals";
import SealReveal from "./SealReveal";
import {sealGardenAt,sealEndsAt,sealPlaybackRate} from "./seal-timing";
import ValentineMusic from "./ValentineMusic";
import {createMemoryPhotoCache} from "./valentine-memory-cache";
import "./Valentine.css";
import "./ValentinePresentation.css";
import "./ValentineEdition.css";
import "./SealReveal.css";

const loadFolio=()=>import("./folio/Folio");
const Folio=lazy(loadFolio);
const edition="/moniverse/valentine/edition";
const memories=[["noticed","When I noticed you"],["missed","When I missed you"],["knew","When I knew"]];
const greetings=["Rose Day","Propose Day","Chocolate Day","Teddy Day","Promise Day","Hug Day","Kiss Day"];
const choices=[
  ["dinner","Dinner for Two","Dress up and pick somewhere fancy.",Utensils],
  ["mall","You Pick, I Pay","A mall date. Pick something you love, up to ₹1,500.",ShoppingBag],
  ["paint","Paint Me, I’ll Paint You","Two canvases. No peeking. We each keep the other person’s portrait.",Palette],
];
const flowers=Array.from({length:38},(_,i)=>({
  left:`${(i*23.7+4)%100}%`,
  "--fall":`${10+i%11}s`,
  "--intro-delay":`${-i*.86}s`,
  "--drift":`${(i%5-2)*45}px`,
  "--petal-size":`${5+i%8}px`,
  "--hue":`${i%3*12}deg`,
}));

function ChapterRule(){return <div className="rose-rule" aria-hidden="true"><span/></div>;}

function Invitation({opened,onOpen}){
  const envelope=useRef(null);
  return <section className={`rose-invitation rose-invite-stage ${opened?"rose-stage-open":""}`}>
    <div className="rose-invite-copy">
      <p className="rose-kicker">MONIVERSE · CHAPTER II<br/>FEBRUARY 2027</p>
      <ChapterRule/>
      <h1>A Rose<br/><em>for Moni</em></h1>
      <p className="rose-invite-subtitle">Seven roses. One letter.</p>
      <button className="rose-button" onClick={()=>onOpen(envelope.current)} aria-disabled={opened}>{opened?"Opening…":"Break the seal"} <ArrowRight size={19}/></button>
    </div>
    <div className="rose-prop" aria-hidden="true">
      <img ref={envelope} className="rose-film-closed-prop"
        src="/moniverse/valentine/invitation-envelope.webp" srcSet="/moniverse/valentine/invitation-envelope-mobile.webp 470w, /moniverse/valentine/invitation-envelope.webp 860w" sizes="(max-width: 650px) 88vw, 52vw" alt="" fetchPriority="high" width={860} height={645}/>
      {opened&&<div className="rose-film-lightwell"/>}
      <img className="rose-film-open-prop" src={edition+"/seal-open.webp"} alt="" decoding="async" fetchPriority="low" width={960} height={640}/>
    </div>
  </section>;
}

const emptyLetter=["The letter hasn’t been added yet."];
function LetterReader({paragraphs=emptyLetter,heading,onContinue}){
  const [layout,setLayout]=useState({leaves:1,pages:[]});
  const [index,setIndex]=useState(0),[folded,setFolded]=useState(false);
  const section=useRef(null), book=useRef(null), probe=useRef(null), pagination=useRef(null), foldButton=useRef(null);
  const {leaves,pages}=layout;
  useLayoutEffect(()=>{
    if(folded)return;
    const node=book.current, measure=probe.current, viewport=window.visualViewport;
    const fit=()=>{
      const above=section.current.offsetTop+node.offsetTop;
      const available=(viewport?.height??window.innerHeight)-above-pagination.current.offsetHeight-27;
      node.style.setProperty("--book-height",Math.max(132,available)+"px");
      const count=matchMedia("(min-width: 740px)").matches?2:1;
      const max=measure.clientHeight;
      const fits=parts=>{
        measure.replaceChildren(...parts.map(text=>{
          const line=document.createElement("p");
          line.textContent=text;
          return line;
        }));
        return measure.scrollHeight<=max+1;
      };
      const next=paginateMeasuredLetter(paragraphs,fits);
      measure.replaceChildren();
      setLayout({leaves:count,pages:next});
    };
    fit();
    const resize=new ResizeObserver(fit);
    const header=document.querySelector(".rose-edition-header");
    if(header)resize.observe(header);
    window.addEventListener("resize",fit);
    viewport?.addEventListener("resize",fit);
    return ()=>{resize.disconnect();window.removeEventListener("resize",fit);viewport?.removeEventListener("resize",fit);};
  },[folded,paragraphs]);
  const current=Math.floor(Math.min(index,Math.max(0,pages.length-1))/leaves)*leaves;
  const last=current+leaves>=pages.length;
  const next=()=>{if(last)onContinue();else setIndex(current+leaves);};
  const previous=()=>setIndex(Math.max(0,current-leaves));
  function toggleFold(){
    setFolded(value=>!value);
    requestAnimationFrame(()=>foldButton.current?.focus({preventScroll:true}));
  }
  const shown=pages.slice(current,current+leaves);
  const first=pages.length?current+1:0;
  const end=Math.min(current+leaves,pages.length);
  return <section ref={section} className="rose-content rose-arrival rose-layout rose-letter-edition" onKeyDown={e=>{
    if(folded||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==="ArrowLeft"){e.preventDefault();previous();}
    if(e.key==="ArrowRight"&&!last){e.preventDefault();next();}
  }}>
    <header className="rose-letter-edition-head">
      <time dateTime="2027-02-14">Feb 14, 2027</time>
      <h1 tabIndex={-1} ref={heading}>The Letter</h1>
      <button type="button" className="rose-letter-fold" ref={!folded?foldButton:undefined} onClick={toggleFold} hidden={folded}><BookOpen size={17}/> Refold letter</button>
    </header>
    {folded?<div className="rose-folded-letter">
      <button type="button" className="rose-book-cover" ref={foldButton} onClick={toggleFold}>
        <img src={edition+"/moniverse-book.webp"} width={591} height={794} alt="" decoding="async"/>
        <span className="rose-button">Open the letter <ArrowRight size={17}/></span>
      </button>
    </div>:<>
      <div className="rose-book" ref={book}>
        <article className="rose-book-leaf rose-book-measure" aria-hidden="true"><div className="rose-book-copy" ref={probe}/></article>
        {Array.from({length:leaves},(_,i)=><article className="rose-book-leaf" key={i}
          aria-label={shown[i]?`Letter page ${current+i+1} of ${pages.length}`:undefined} aria-hidden={!shown[i]||undefined}>
          <div key={current+i} className="rose-book-copy rose-book-turn">{shown[i]?.map((line,j)=><p key={j}>{line}</p>)}</div>
        </article>)}
      </div>
      <div className="rose-book-pagination" ref={pagination}>
        <button type="button" onClick={previous} disabled={current===0} aria-label="Previous page"><ArrowLeft size={20}/></button>
        <span role="status" aria-label={`Pages ${first} to ${end} of ${pages.length}`}>{first}{end>first?`–${end}`:""} / {pages.length}</span>
        <button type="button" onClick={next} disabled={!pages.length} aria-label={last?"One Last Rose":"Next page"}><ArrowRight size={20}/></button>
      </div>
    </>}
  </section>;
}

function PrivatePhoto({slot,alt,fit,onLoad}){
  const [photo,setPhoto]=useState(null);
  useEffect(()=>{
    const ctrl=new AbortController();let url;
    valentineApi.photo(slot,ctrl.signal).then(blob=>{
      if(ctrl.signal.aborted)return;
      url=URL.createObjectURL(blob);setPhoto({slot,url});
    }).catch(()=>{if(!ctrl.signal.aborted)setPhoto({slot,error:true});});
    return ()=>{ctrl.abort();if(url)URL.revokeObjectURL(url);};
  },[slot]);
  if(photo?.slot!==slot)return <div className="rose-photo-state" role="status">Opening photo…</div>;
  if(photo.error)return <div className="rose-photo-state" role="status">Photo unavailable. Reopen this card to retry.</div>;
  return <img className={fit?"rose-photo fit":"rose-photo"} src={photo.url} alt={alt} decoding="async" onLoad={onLoad}/>;
}
function MemoryCard({slot,label,caption,story,hasPhoto,cache}){
  const [expanded,setExpanded]=useState(false);
  const image=useSyncExternalStore((update)=>cache.subscribe(slot,update),()=>cache.get(slot));
  useEffect(()=>{if(hasPhoto)cache.load(slot,true);},[cache,hasPhoto,slot]);
  const rotated=slot==="knew";
  const profile=slot==="noticed"&&!expanded;
  const sourceRatio=image?.width&&image.height?(rotated?image.height/image.width:image.width/image.height):null;
  const displayedRatio=profile?0.7:sourceRatio??(rotated?16/9:9/16);
  const number=memories.findIndex(([id])=>id===slot)+1;
  return <div className={`rose-memory-layout${expanded?" rose-memory-expanded":""}${hasPhoto?"":" rose-memory-text-only"}`}>
    <div className="rose-memory-story">
      <p className="rose-kicker"><Flower2 size={15}/> A ROSE TO REMEMBER · 0{number} / 03</p>
      <h2 id="rose-dialog-heading">{label}</h2>
      <ChapterRule/>
      <p className="rose-memory-story-text">{story??"A memory to come."}</p>
    </div>
    {hasPhoto&&<figure className="rose-memory-frame" style={{"--memory-ratio":displayedRatio}}>
      <div className={`rose-memory-image${profile?" rose-memory-profile":""}${rotated?" rose-memory-rotated":""}`}>
        {image?.url?<img className="rose-photo fit" src={image.url} alt={label}/>:<div className="rose-photo-state" role="status">{image?.error?"Photo unavailable. Reopen this card to retry.":"Opening photo…"}</div>}
      </div>
      <figcaption className="rose-memory-photo-controls">
        {caption&&<span>{caption}</span>}
        <button className="rose-memory-photo-button" type="button" onClick={()=>setExpanded(value=>!value)} aria-pressed={expanded}>
          {expanded?<Minimize2 size={15}/>:<Maximize2 size={15}/>}
          {expanded?"Back to preview":"View full photo"}
        </button>
      </figcaption>
    </figure>}
  </div>;
}
function PhotoForm({slot,onSaved}){
  const [pending,setPending]=useState(false);
  const [error,setError]=useState("");
  async function save(e){
    e.preventDefault(); if(pending)return;
    const body=new FormData(e.currentTarget);
    const photo=body.get("photo");
    if(!photo?.size)return setError("Choose a photo first.");
    if(photo.size>10*1024*1024)return setError("Choose a photo smaller than 10 MB.");
    setPending(true);setError("");
    try{await onSaved(slot,await valentineApi.savePhoto(slot,photo,body.get("caption")));}
    catch(err){setError(err.message);}
    finally{setPending(false);}
  }
  return <form className="rose-form" onSubmit={save}>
    <label><Camera size={16}/> Add our photo<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required disabled={pending}/></label>
    <label>One line to remember it<input name="caption" maxLength={180} placeholder="Caption (optional)" disabled={pending}/></label>
    <button className="rose-button" disabled={pending}>{pending?"Saving…":"Save to our scrapbook"}</button>
    {error&&<p role="alert">{error}</p>}
  </form>;
}
function AdminRecipient({current,onSave}){
  const [users,setUsers]=useState(null),[selected,setSelected]=useState(null),[pending,setPending]=useState(false),[message,setMessage]=useState("");
  useEffect(()=>{
    const ctrl=new AbortController();
    usersApi.list(ctrl.signal).then(data=>setUsers(data.users.filter(u=>!u.suspended&&u.chapters?.includes("valentine-2027")))).catch(()=>{if(!ctrl.signal.aborted)setMessage("Couldn’t load users.");});
    return ()=>ctrl.abort();
  },[]);
  async function save(e){
    e.preventDefault();setPending(true);setMessage("");
    try{const data=await valentineApi.recipient((selected??current)||null);onSave(data.recipient);setMessage(data.recipient?"Recipient saved. The chapter opens February 7.":"Preview stays private to the owner.");}
    catch(err){setMessage(err.message);}
    finally{setPending(false);}
  }
  return <form className="rose-form" onSubmit={save}>
    <p>Only you and the account you choose can see this chapter. The recipient also needs Valentine’s Day 2027 enabled in Users.</p>
    <label>Valentine recipient
      <select value={selected??current??""} disabled={pending||!users} onChange={e=>setSelected(e.target.value||"")}>
        <option value="">Nobody (owner preview only)</option>
        {current&&!users?.some(u=>u.id===current)&&<option value={current}>Assigned account (currently unavailable)</option>}
        {users?.map(u=><option key={u.id} value={u.id}>{u.displayName} · {u.username}</option>)}
      </select>
    </label>
    <button className="rose-button" disabled={pending||!users}>{pending?"Saving…":"Save recipient"}</button>
    {!users&&<p role="status">Loading accounts…</p>}
    {message&&<p role="status">{message}</p>}
  </form>;
}

export default function Valentine(){
  const [data,setData]=useState(null),[error,setError]=useState(""),[retry,setRetry]=useState(0);
  const [view,setView]=useState("invitation"),[opened,setOpened]=useState(false),[dialog,setDialog]=useState(null);
  const [sealReveal,setSealReveal]=useState(null);
  const [memoryPhotos]=useState(()=>createMemoryPhotoCache(valentineApi.photo));
  const soundtrack=useRef(null);
  const [draft,setDraft]=useState(null),[busy,setBusy]=useState(false),[feedback,setFeedback]=useState("");
  const [portraitOpen,setPortraitOpen]=useState(false);
  const [portraitImmersive,setPortraitImmersive]=useState(false);
  const dialogRef=useRef(null), heading=useRef(null), returnTo=useRef(null), openTimer=useRef(null), revealTimer=useRef(null);
  const portraitDialog=useRef(null), portraitTrigger=useRef(null), portraitClose=useRef(null);
  const portraitSurface=useRef(null), wantsFullscreen=useRef(false), wasNativeFullscreen=useRef(false);
  const lastNativeExit=useRef(-Infinity);
  const portraitVisible=portraitOpen&&!error&&Boolean(data?.folio);
  const location=useLocation();
  useEffect(()=>{
    const ctrl=new AbortController();
    const read=()=>valentineApi.read(ctrl.signal).then(v=>{
      if(ctrl.signal.aborted)return;
      memoryPhotos.retain(memories.filter(([id])=>v.photos?.[id]).map(([id])=>id));
      setData(v);setError("");
      if(!v.folio)setPortraitOpen(false);
    }).catch(e=>{
      if(ctrl.signal.aborted)return;
      memoryPhotos.clear();setData(null);setDialog(null);setError(e.message);setPortraitOpen(false);
    });
    read();
    const timer=setInterval(read,60000);
    window.addEventListener("focus",read);
    return ()=>{ctrl.abort();clearInterval(timer);window.removeEventListener("focus",read);};
  },[memoryPhotos,retry]);
  useEffect(()=>()=>{
    clearTimeout(openTimer.current);clearTimeout(revealTimer.current);memoryPhotos.clear();
  },[memoryPhotos]);
  const availableMemories=memories.filter(([id])=>data?.photos?.[id]).map(([id])=>id).join(",");
  useEffect(()=>{
    if(!availableMemories||error||navigator.connection?.saveData)return;
    const warm=()=>{for(const id of availableMemories.split(","))memoryPhotos.load(id);};
    if(typeof window.requestIdleCallback==="function"){
      const handle=window.requestIdleCallback(warm,{timeout:650});
      return ()=>window.cancelIdleCallback(handle);
    }
    const handle=window.setTimeout(warm,180);
    return ()=>window.clearTimeout(handle);
  },[availableMemories,error,memoryPhotos]);
  useEffect(()=>{
    if(!sealReveal)return;
    function skipReveal(e){
      if(e.key!=="Escape"||e.defaultPrevented||dialog)return;
      clearTimeout(openTimer.current);
      clearTimeout(revealTimer.current);
      setView("garden");
      setSealReveal(null);
    }
    window.addEventListener("keydown",skipReveal);
    return ()=>window.removeEventListener("keydown",skipReveal);
  },[dialog,sealReveal]);
  const canWarmPortrait=Boolean(data?.folio&&!error);
  useEffect(()=>{
    if(!canWarmPortrait||navigator.connection?.saveData)return;
    const warm=()=>{void loadFolio().catch(()=>{});};
    if(typeof window.requestIdleCallback==="function"){
      const timer=window.requestIdleCallback(warm,{timeout:700});
      return ()=>window.cancelIdleCallback(timer);
    }
    const timer=window.setTimeout(warm,125);
    return ()=>window.clearTimeout(timer);
  },[canWarmPortrait]);
  useEffect(()=>{
    const el=dialogRef.current;
    if(dialog&&!el.open)el.showModal();
    if(!dialog&&el.open){el.close();returnTo.current?.focus();}
  },[dialog]);
  useEffect(()=>{
    function syncNativeFullscreen(){
      const native=Boolean(portraitSurface.current&&document.fullscreenElement===portraitSurface.current);
      if(native&&!wantsFullscreen.current){
        void document.exitFullscreen().catch(()=>{});
      }else if(!native&&wasNativeFullscreen.current){
        lastNativeExit.current=performance.now();
        wantsFullscreen.current=false;
        setPortraitImmersive(false);
      }
      wasNativeFullscreen.current=native;
    }
    document.addEventListener("fullscreenchange",syncNativeFullscreen);
    return ()=>document.removeEventListener("fullscreenchange",syncNativeFullscreen);
  },[]);
  useEffect(()=>{
    const el=portraitDialog.current;
    if(portraitVisible){
      if(!el.open)el.showModal();
      portraitClose.current?.focus({preventScroll:true});
    }else if(el.open){
      wantsFullscreen.current=false;
      if(document.fullscreenElement===portraitSurface.current)void document.exitFullscreen().catch(()=>{});
      el.close();
      portraitTrigger.current?.focus({preventScroll:true});
    }
  },[portraitVisible]);
  function enterPortraitFullscreen(){
    const surface=portraitSurface.current;
    wantsFullscreen.current=true;
    setPortraitImmersive(true);
    // Must be called inside the click, not after the portrait chunk or data loads.
    // The persistent div (not the dialog itself) is the native fullscreen target.
    if(document.fullscreenEnabled&&typeof surface.requestFullscreen==="function"){
      void surface.requestFullscreen().then(()=>{
        if(!wantsFullscreen.current&&document.fullscreenElement===surface)void document.exitFullscreen().catch(()=>{});
      }).catch(()=>{/* Keep the immersive in-page fallback when native fullscreen is blocked. */});
    }
  }
  function leavePortraitFullscreen(){
    wantsFullscreen.current=false;
    setPortraitImmersive(false);
    if(document.fullscreenElement===portraitSurface.current)void document.exitFullscreen().catch(()=>{});
  }
  function openPortrait(){
    if(!data?.folio||error)return;
    const el=portraitDialog.current;
    if(!el.open)el.showModal();
    lastNativeExit.current=-Infinity;
    setPortraitOpen(true);
    enterPortraitFullscreen();
  }
  function closePortraitOrExitFullscreen(){
    if(portraitImmersive||document.fullscreenElement===portraitSurface.current){
      leavePortraitFullscreen();
    }else{
      setPortraitOpen(false);
    }
  }
  useEffect(()=>{if(view!=="invitation"){window.scrollTo(0,0);heading.current?.focus({preventScroll:true});}},[view,location.key]);
  function openDialog(e,type,slot){
    returnTo.current=e.currentTarget;setDialog({type,slot});
  }
  function enter(image){
    if(opened)return;
    soundtrack.current?.play();
    if(!navigator.connection?.saveData&&availableMemories){
      for(const id of availableMemories.split(","))memoryPhotos.load(id);
    }
    setOpened(true);
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){
      setView("garden");
      return;
    }
    const box=image.getBoundingClientRect();
    const aspect=(image.naturalWidth||860)/(image.naturalHeight||645);
    const width=Math.min(box.width,box.height*aspect),height=width/aspect;
    setSealReveal({
      x:box.left+(box.width-width)/2+width*.53,
      y:box.top+(box.height-height)/2+height*.46,
      size:Math.max(30,width*.16),
    });
    // Switch under the opaque iris, then dissolve it over the live garden.
    openTimer.current=setTimeout(()=>setView("garden"),sealGardenAt);
    revealTimer.current=setTimeout(()=>setSealReveal(null),sealEndsAt);
  }
  async function choose(){
    setBusy(true);setFeedback("");
    try{const {choice}=await valentineApi.choose(draft);setData(d=>({...d,choice}));setDraft(null);setFeedback("It’s a date. Your choice is saved. ♡");}
    catch(e){setFeedback(e.message);}
    finally{setBusy(false);}
  }
  function onSaved(slot,photo){setData(d=>({...d,photos:{...d.photos,[slot]:photo}}));}
  const day=dialog?.type==="day"?data?.days.find(item=>String(item.day)===dialog.slot):null;
  const slot=dialog?.slot;
  const photo=slot&&data?.photos[slot];
  const gallerySlots=data?.days.filter(item=>item.open).map(item=>String(item.day))??[];
  if(data?.finale)gallerySlots.push("date");
  const canUpload=slot==="date"?data?.liveFinale:day?.live;
  const label=slot==="date"?"Our chosen date":day?greetings[day.day-7]:memories.find(([id])=>id===slot)?.[1];
  const choiceLabel=choices.find(([id])=>id===data?.choice)?.[1];
  const editionOpen=Boolean(data&&!error&&view!=="invitation");

  return <main className={`rose-chapter rose-view-${view}${editionOpen?" rose-edition":""}`} style={{"--rose-seal-stretch":1/sealPlaybackRate}}>
    <div className="rose-scene" aria-hidden="true"/>
    {view==="invitation"?<InvitationPetals exiting={opened}/>:<div className="rose-petals" aria-hidden="true">{flowers.map((style,i)=><i key={i} style={style}/>)}</div>}
    <div className={editionOpen?"rose-edition-header":undefined}>
    <header className="rose-nav">
      <Link to="/chapters"><ArrowLeft size={16}/> Chapters</Link>
      <span className={editionOpen?"rose-wordmark":undefined}>{!editionOpen&&<Flower2 size={15}/>} MONIVERSE</span>
      <span className="rose-nav-actions">
        {data&&!error&&<ValentineMusic ref={soundtrack}/>}
        {data?.preview&&<button type="button" aria-label="Preview settings" onClick={e=>openDialog(e,"admin")}><LockKeyhole size={15}/> <span>Preview settings</span></button>}
      </span>
    </header>
    {editionOpen&&<nav className="rose-tabs" aria-label="Valentine chapter">
        {[["garden","The Rose Garden",Flower2,true],["letter","The Letter",BookOpen,data.finale],["finale","One Last Rose",Heart,data.finale],["scrapbook","Scrapbook",Camera,true],...(data.folio?[["folio",data.folio.label,Palette,true]]:[])].map(([id,name,Icon,unlocked])=>
          <button key={id} ref={id==="folio"?portraitTrigger:undefined}
            aria-haspopup={id==="folio"?"dialog":undefined} aria-current={view===id?"page":undefined}
            disabled={!unlocked} onClick={()=>id==="folio"?openPortrait():setView(id)}><Icon size={15}/>{name}{!unlocked&&<LockKeyhole size={12} aria-label="Opens February 14"/>}</button>)}
      </nav>}
    </div>
    {error?<section className="rose-status" role="status"><LockKeyhole/><h1>The Rose Chapter</h1><p>{error==="Unknown error"?"This chapter hasn’t been shared with you yet.":error}</p><button className="rose-button" onClick={()=>setRetry(n=>n+1)}>Try again</button></section>
    :!data?<section className="rose-status" role="status"><Flower2/> Opening the garden…</section>
    :view==="invitation"?<Invitation opened={opened} onOpen={enter}/>:<>
      {view==="garden"&&<div className="rose-content rose-arrival rose-layout rose-shell-wide">
        <div className="rose-garden-top">
          <section className="rose-garden-lead">
            <h1 tabIndex={-1} ref={heading}>The Rose<br/> Garden</h1>
            <ChapterRule/>
            <div className="rose-garden-line"><span>Everything</span><br/>that led to us.</div>
            <p className="rose-garden-caption">A rose-filled journey through the moments that made us.</p>
          </section>
          <div className="rose-memory-list" aria-label="Three memories">
            {memories.map(([id,name],i)=><button key={id} type="button" className="rose-memory-row" onClick={e=>openDialog(e,"memory",id)}>
              <img src={edition+"/rose-medallion.webp"} alt="" width={86} height={86} decoding="async"/>
              <span className="rose-memory-index" aria-hidden="true">0{i+1}</span><strong>{name}</strong><ArrowRight aria-hidden="true"/>
            </button>)}
          </div>
        </div>
        <section className="rose-days" aria-label="Seven Roses for Moni">
          <header className="rose-days-title"><p>FEBRUARY 7–13</p><span aria-hidden="true">/</span><h2>Seven Roses for Moni</h2></header>
          <div className="rose-day-grid">{data.days.map(({day,open,live})=><button key={day} type="button" className="rose-day" disabled={!open} onClick={e=>openDialog(e,"day",String(day))}>
            <span>FEB {day}</span>{open?<img src={edition+`/rose-${day}.webp`} alt="" decoding="async"/>:<LockKeyhole size={20} aria-hidden="true"/>}
            <strong>{greetings[day-7]}</strong><small>{data.photos[day]?"Photo saved":!open?"Not yet":!live?"Preview":"Open rose"}</small>
          </button>)}</div>
          {!data.finale&&<p className="rose-date-lock"><LockKeyhole size={14}/> The Letter and One Last Rose open on February 14.</p>}
        </section>
      </div>}
      {view==="letter"&&data.finale&&<LetterReader paragraphs={data.letter} heading={heading} onContinue={()=>setView("finale")}/>}
      {view==="finale"&&data.finale&&<section className="rose-content rose-arrival rose-layout rose-finale">
        <header className="rose-finale-head">
          <div className="rose-finale-date"><img src={edition+"/rose-medallion.webp"} alt="" decoding="async"/><span>February 14 · Your Choice</span></div>
          <h1 tabIndex={-1} ref={heading}>One Last Rose</h1>
          <p>A final Valentine’s date to make this chapter ours.</p>
        </header>
        <div className="rose-memory-grid rose-date-cards">{choices.map(([id,name,copy,Icon])=>{
          const selected=draft===id||(!draft&&data.choice===id);
          return <button type="button" key={id} className="rose-date-choice" aria-pressed={selected} onClick={()=>{setDraft(id);setFeedback("");}}>
            <img src={edition+`/${id}.webp`} width={510} height={241} alt="" decoding="async"/>
            <span className="rose-date-details"><strong><Icon aria-hidden="true"/>{name}<i aria-hidden="true">{selected&&<Check size={18}/>}</i></strong><span>{copy}</span></span>
          </button>;
        })}</div>
        <div className="rose-finale-actions">
          <button type="button" className="rose-button" disabled={data.preview||!draft||busy} onClick={choose}>{busy?"Saving…":"Confirm date"}</button>
          <button type="button" className="rose-inline" onClick={()=>setView("scrapbook")}>Open our scrapbook <ArrowRight size={16}/></button>
        </div>
        <p role="status" className="rose-finale-feedback">{feedback||(
          choiceLabel?`Our date: ${choiceLabel}`:data.preview?"Preview only. Moni can save a choice on February 14.":""
        )}</p>
      </section>}
      {view==="scrapbook"&&<section className="rose-content rose-arrival rose-layout rose-scrapbook">
        <header className="rose-scrap-heading">
          <div><h1 tabIndex={-1} ref={heading}>Our Valentine Week</h1><p>Seven days, one date, and a place to keep it all.</p></div>
          <span>FEB 7–14</span>
        </header>
        <div className="rose-scrap-grid">{gallerySlots.map(id=><button type="button" className={`rose-print${id==="date"?" rose-print-date":""}`} key={id} onClick={e=>openDialog(e,id==="date"?"date":"day",id)}>
          <div className="rose-scrap-visual">
            {data.photos[id]?<PrivatePhoto slot={id} alt={id==="date"?"Our date":greetings[Number(id)-7]}/>:<div className="rose-print-empty"><Camera size={24}/>Photo to come</div>}
          </div>
          <strong className="rose-print-title"><time dateTime={`2027-02-${id==="date"?"14":id.padStart(2,"0")}`}>FEB {id==="date"?14:id}</time>{id==="date"?"Our chosen date":greetings[Number(id)-7]}</strong>
          {data.photos[id]?.caption&&<small>{data.photos[id].caption}</small>}
        </button>)}</div>
        {gallerySlots.length===0&&<p>As each rose opens, its photo spot will appear here.</p>}
      </section>}
    </>}
    <dialog ref={dialogRef} className={`rose-dialog${dialog?.type==="memory"?" rose-memory-dialog":""}`} aria-labelledby="rose-dialog-heading" onCancel={e=>{e.preventDefault();setDialog(null);}} onClick={e=>{if(e.target===e.currentTarget)setDialog(null);}}>
      {dialog&&<div className="rose-dialog-panel">
        <button className="rose-close" onClick={()=>setDialog(null)} aria-label="Close" autoFocus><X size={20}/></button>
        {dialog.type==="memory"?<MemoryCard key={slot} slot={slot} label={label} caption={photo?.caption} story={data.memories[slot]} hasPhoto={Boolean(photo)} cache={memoryPhotos}/>:<>
        <p className="rose-kicker">{day?`FEBRUARY ${day.day}`:"MONIVERSE · PRIVATE"}</p>
        <h2 id="rose-dialog-heading">{dialog.type==="admin"?"Who can open this chapter?":label}</h2>
        {dialog.type==="admin"?<AdminRecipient current={data.recipient} onSave={recipient=>setData(d=>({...d,recipient}))}/>:<>
          {photo&&<figure><PrivatePhoto slot={slot} alt={label} fit/>{photo.caption&&<figcaption>{photo.caption}</figcaption>}</figure>}
          {day?.note&&<p>{day.note}</p>}
          {!photo&&(canUpload?<PhotoForm key={slot} slot={slot} onSaved={onSaved}/>:<p className="rose-date-lock"><LockKeyhole size={14}/> Photo uploads open on this day.</p>)}
        </>}
        </>}
      </div>}
    </dialog>
    <dialog ref={portraitDialog} className="rose-portrait-dialog" aria-label={data?.folio?.label}
      onCancel={e=>{
        e.preventDefault();
        // Some browsers deliver the same Escape to the dialog after fullscreen exits.
        if(performance.now()-lastNativeExit.current>300)closePortraitOrExitFullscreen();
      }}>
      <div ref={portraitSurface} className="rose-portrait-surface" data-immersive={portraitVisible&&portraitImmersive}>
        {portraitVisible&&<>
          <button className="rose-portrait-close" type="button" ref={portraitClose}
            aria-label={portraitImmersive?"Exit fullscreen":"Close portrait"}
            title={portraitImmersive?"Exit fullscreen":"Close portrait"} onClick={closePortraitOrExitFullscreen}><X size={23}/></button>
          <Suspense fallback={<p className="rose-status" role="status">Opening portrait…</p>}>
            <Folio copy={data.folio} immersive={portraitImmersive}
              onToggleFullscreen={portraitImmersive?leavePortraitFullscreen:enterPortraitFullscreen}/>
          </Suspense>
        </>}
      </div>
    </dialog>
    {sealReveal&&<SealReveal origin={sealReveal}/>}
    <footer className="rose-footer" hidden={view==="letter"}><Heart size={14}/> For Moni, always.</footer>
  </main>;
}
