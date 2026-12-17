import {lazy,Suspense,useEffect,useRef,useState} from "react";
import {Link,useLocation} from "react-router-dom";
import {ArrowLeft, ArrowRight, BookOpen, Camera, Check, Flower2, Heart, LockKeyhole, Maximize2, Minimize2, Palette, ShoppingBag, Utensils, X} from "lucide-react";
import {usersApi,valentineApi} from "../lib/api";
import {paginateLetter} from "./valentine-letter-pages";
import "./Valentine.css";
import "./ValentinePresentation.css";

const Folio=lazy(()=>import("./folio/Folio"));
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
  return <section className={`rose-invitation rose-invite-stage ${opened?"rose-stage-open":""}`}>
    <div className="rose-invite-copy">
      <p className="rose-kicker">MONIVERSE · CHAPTER II<br/>FEBRUARY 2027</p>
      <ChapterRule/>
      <h1>A Rose<br/><em>for Moni</em></h1>
      <p className="rose-invite-subtitle">Seven roses. One letter.</p>
      <button className="rose-button" onClick={onOpen} aria-disabled={opened}>{opened?"Opening…":"Break the seal"} <ArrowRight size={19}/></button>
    </div>
    <div className="rose-prop" aria-hidden="true">
      <div className="rose-prop-paper"><Flower2 size={29}/><span>Just for you</span></div>
      <img src="/moniverse/valentine/invitation-envelope.webp" srcSet="/moniverse/valentine/invitation-envelope-mobile.webp 470w, /moniverse/valentine/invitation-envelope.webp 860w" sizes="(max-width: 650px) 88vw, 52vw" alt="" fetchPriority="high" width={860} height={619}/>
      <div className="rose-prop-glow"/>
      {opened&&<div className="rose-seal-sparks">{Array.from({length:12},(_,i)=><i key={i} style={{"--angle":`${i*30}deg`,"--reach":`${42+i%4*17}px`}}/>)}</div>}
    </div>
  </section>;
}

function letterCapacity(){
  const width=Math.min(window.innerWidth-28,570);
  const height=window.visualViewport?.height??window.innerHeight;
  const lines=Math.max(5,Math.min(10,Math.floor((height-420)/24)));
  return Math.min(650,Math.max(155,lines*Math.floor((width-47)/9)));
}

function LetterReader({paragraphs,heading,onContinue}){
  const [capacity,setCapacity]=useState(letterCapacity);
  const [index,setIndex]=useState(0);
  const pages=paginateLetter(paragraphs??[],capacity);
  const current=Math.min(index,pages.length-1);
  useEffect(()=>{
    const fit=()=>setCapacity(letterCapacity());
    window.addEventListener("resize",fit);
    window.visualViewport?.addEventListener("resize",fit);
    return ()=>{
      window.removeEventListener("resize",fit);
      window.visualViewport?.removeEventListener("resize",fit);
    };
  },[]);
  const last=current===pages.length-1;
  function next(){if(last)onContinue();else setIndex(current+1);}
  function previous(){setIndex(Math.max(0,current-1));}
  return <section className="rose-content rose-arrival rose-letter-wrap rose-letter-reader" onKeyDown={e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==="ArrowLeft"){e.preventDefault();previous();}
    if(e.key==="ArrowRight"&&!last){e.preventDefault();setIndex(current+1);}
  }}>
    <h1 tabIndex={-1} ref={heading}>The Letter Room</h1>
    <ChapterRule/>
    <article className="rose-letter rose-stationery" aria-label={`Letter page ${current+1} of ${pages.length}`}>
      <div key={current} className="rose-sheet-copy" aria-live="polite">{pages[current].map((line,i)=><p key={i} className={(current===0 && i===0 && /^Dear\b/i.test(line))?"rose-salutation":""}>{line}</p>)}</div>
    </article>
    <div className="rose-letter-pagination">
      <button type="button" className="rose-page-back" onClick={previous} disabled={current===0} aria-label="Previous page"><ArrowLeft size={18}/></button>
      <span aria-label={`Page ${current+1} of ${pages.length}`}>{current+1} / {pages.length}</span>
      <button type="button" className="rose-button" onClick={next}>{last?"One Last Rose":"Next page"} <ArrowRight size={17}/></button>
    </div>
  </section>;
}

function PrivatePhoto({slot,alt,fit}){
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
  return <img className={fit?"rose-photo fit":"rose-photo"} src={photo.url} alt={alt} decoding="async"/>;
}
function MemoryCard({slot,label,caption,story,hasPhoto}){
  const [expanded,setExpanded]=useState(false);
  const number=memories.findIndex(([id])=>id===slot)+1;
  return <div className={`rose-memory-layout${expanded?" rose-memory-expanded":""}${hasPhoto?"":" rose-memory-text-only"}`}>
    <div className="rose-memory-story">
      <p className="rose-kicker"><Flower2 size={15}/> A ROSE TO REMEMBER · 0{number} / 03</p>
      <h2 id="rose-dialog-heading">{label}</h2>
      <ChapterRule/>
      <p className="rose-memory-story-text">{story??"A memory to come."}</p>
    </div>
    {hasPhoto&&<figure className="rose-memory-frame">
      <div className={`rose-memory-image${slot==="noticed"&&!expanded?" rose-memory-profile":""}`}>
        <PrivatePhoto slot={slot} alt={label} fit/>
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
  const [draft,setDraft]=useState(null),[busy,setBusy]=useState(false),[feedback,setFeedback]=useState("");
  const [portraitOpen,setPortraitOpen]=useState(false);
  const dialogRef=useRef(null), heading=useRef(null), returnTo=useRef(null), openTimer=useRef(null);
  const portraitDialog=useRef(null), portraitTrigger=useRef(null), portraitClose=useRef(null);
  const portraitVisible=portraitOpen&&!error&&Boolean(data?.folio);
  const location=useLocation();
  useEffect(()=>{
    const ctrl=new AbortController();
    const read=()=>valentineApi.read(ctrl.signal).then(v=>{
      if(ctrl.signal.aborted)return;
      setData(v);setError("");
      if(!v.folio)setPortraitOpen(false);
    }).catch(e=>{if(!ctrl.signal.aborted){setError(e.message);setPortraitOpen(false);}});
    read();
    const timer=setInterval(read,60000);
    window.addEventListener("focus",read);
    return ()=>{ctrl.abort();clearInterval(timer);window.removeEventListener("focus",read);};
  },[retry]);
  useEffect(()=>()=>clearTimeout(openTimer.current),[]);
  useEffect(()=>{
    const el=dialogRef.current;
    if(dialog&&!el.open)el.showModal();
    if(!dialog&&el.open){el.close();returnTo.current?.focus();}
  },[dialog]);
  useEffect(()=>{
    const el=portraitDialog.current;
    if(portraitVisible&&!el.open){
      el.showModal();
      portraitClose.current?.focus({preventScroll:true});
    }
    if(!portraitVisible&&el.open){
      el.close();
      portraitTrigger.current?.focus({preventScroll:true});
    }
  },[portraitVisible]);
  useEffect(()=>{if(view!=="invitation"){window.scrollTo(0,0);heading.current?.focus({preventScroll:true});}},[view,location.key]);
  function openDialog(e,type,slot){
    returnTo.current=e.currentTarget;setDialog({type,slot});
  }
  function enter(){
    if(opened)return;
    setOpened(true);
    const wait=window.matchMedia("(prefers-reduced-motion: reduce)").matches?0:950;
    openTimer.current=setTimeout(()=>setView("garden"),wait);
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
  const targetLabel=choices.find(([id])=>id===draft)?.[1];

  return <main className={`rose-chapter rose-view-${view}`}>
    <div className="rose-scene" aria-hidden="true"/>
    <div className="rose-petals" aria-hidden="true">{flowers.map((style,i)=><i key={i} style={style}/>)}</div>
    <header className="rose-nav">
      <Link to="/chapters"><ArrowLeft size={16}/> Chapters</Link>
      <span><Flower2 size={15}/> MONIVERSE</span>
      {data?.preview?<button onClick={e=>openDialog(e,"admin")}><LockKeyhole size={15}/> Preview settings</button>:<span aria-hidden="true"/>}
    </header>
    {error?<section className="rose-status" role="status"><LockKeyhole/><h1>The Rose Chapter</h1><p>{error==="Unknown error"?"This chapter hasn’t been shared with you yet.":error}</p><button className="rose-button" onClick={()=>setRetry(n=>n+1)}>Try again</button></section>
    :!data?<section className="rose-status" role="status"><Flower2/> Opening the garden…</section>
    :view==="invitation"?<Invitation opened={opened} onOpen={enter}/>:<>
      <nav className="rose-tabs" aria-label="Valentine chapter">
        {[["garden","The Rose Garden",Flower2,true],["letter","The Letter",BookOpen,data.finale],["finale","One Last Rose",Heart,data.finale],["scrapbook","Scrapbook",Camera,true],...(data.folio?[["folio",data.folio.label,Palette,true]]:[])].map(([id,name,Icon,unlocked])=>
          <button key={id} ref={id==="folio"?portraitTrigger:undefined}
            aria-haspopup={id==="folio"?"dialog":undefined} aria-current={view===id?"page":undefined}
            disabled={!unlocked} onClick={()=>id==="folio"?setPortraitOpen(true):setView(id)}><Icon size={15}/>{name}{!unlocked&&<LockKeyhole size={12} aria-label="Opens February 14"/>}</button>)}
      </nav>
      {view==="garden"&&<div className="rose-content rose-arrival">
        <section className="rose-hero"><p className="rose-kicker">THE ROSE GARDEN</p><h1 tabIndex={-1} ref={heading}>Everything<br/><em>that led to us.</em></h1><ChapterRule/><p>Three roses for the moments I keep coming back to.</p></section>
        <div className="rose-memory-grid rose-memory-flourish">{memories.map(([id,name],i)=><button key={id} className="rose-memory" onClick={e=>openDialog(e,"memory",id)}><span>0{i+1}</span><span className="rose-emblem"><Flower2 size={29}/></span><strong>{name}</strong><small>Open memory <ArrowRight size={13}/></small></button>)}</div>
        <section className="rose-days"><p className="rose-kicker">FEBRUARY 7–13</p><h2>Seven Roses for Moni</h2><ChapterRule/><p>One rose opens each day. Add a photo after your surprise, or come back to it later.</p>
          <div className="rose-day-grid">{data.days.map(({day,open,live})=><button key={day} className="rose-day" disabled={!open} onClick={e=>openDialog(e,"day",String(day))}>
            <span>FEB {day}</span>{open?<Flower2 size={22}/>:<LockKeyhole size={19}/>}<strong>{greetings[day-7]}</strong>
            <small>{data.photos[day]?"Photo saved":!open?"Not yet":!live?"Preview":"Open rose"}</small>
          </button>)}</div>
          {!data.finale&&<p className="rose-date-lock"><LockKeyhole size={14}/> The Letter and One Last Rose open on February 14.</p>}
        </section>
      </div>}
      {view==="letter"&&<LetterReader paragraphs={data.letter} heading={heading} onContinue={()=>setView("finale")}/>}
      {view==="finale"&&<section className="rose-content rose-arrival rose-finale">
        <div className="rose-finale-bloom" aria-hidden="true"><Flower2/></div>
        <p className="rose-kicker">FEBRUARY 14 · YOUR CHOICE</p><h1 tabIndex={-1} ref={heading}>One Last Rose</h1><ChapterRule/><p>Three ways to spend a little more time together. You pick.</p>
        <div className="rose-memory-grid">{choices.map(([id,name,copy,Icon])=><button key={id} className="rose-memory rose-choice" aria-pressed={draft===id||(!draft&&data.choice===id)} onClick={()=>{setDraft(id);setFeedback("");}}><span className="rose-emblem"><Icon size={25}/></span><strong>{name}</strong><span>{copy}</span></button>)}</div>
        {data.preview?<p className="rose-date-lock">{choiceLabel?`Saved choice: ${choiceLabel}`:"Preview only. Moni can save a choice on February 14."}</p>:
          draft&&<button className="rose-button" disabled={busy} onClick={choose}>{busy?"Saving…":`Choose ${targetLabel}`} <Check size={15}/></button>}
        {!data.preview&&choiceLabel&&<p>Our date: <strong>{choiceLabel}</strong></p>}
        <p role="status">{feedback}</p>
        <button className="rose-inline" onClick={()=>setView("scrapbook")}>Open our scrapbook <ArrowRight size={14}/></button>
      </section>}
      {view==="scrapbook"&&<section className="rose-content rose-arrival rose-scrapbook">
        <p className="rose-kicker">PHOTOS WE TOOK TOGETHER</p><h1 tabIndex={-1} ref={heading}>Our Valentine Week</h1><ChapterRule/><p>Seven days, one date, and a place to keep it all.</p>
        <div className="rose-scrap-grid">{gallerySlots.map(id=><button className="rose-print" key={id} onClick={e=>openDialog(e,id==="date"?"date":"day",id)}>
          {data.photos[id]?<PrivatePhoto slot={id} alt={id==="date"?"Our date":greetings[Number(id)-7]}/>:<div className="rose-print-empty"><Camera size={24}/>Photo to come</div>}
          <strong>{id==="date"?"Our chosen date":greetings[Number(id)-7]}</strong>{data.photos[id]?.caption&&<small>{data.photos[id].caption}</small>}
        </button>)}</div>
        {gallerySlots.length===0&&<p>As each rose opens, its photo spot will appear here.</p>}
      </section>}
    </>}
    <dialog ref={dialogRef} className={`rose-dialog${dialog?.type==="memory"?" rose-memory-dialog":""}`} aria-labelledby="rose-dialog-heading" onCancel={e=>{e.preventDefault();setDialog(null);}} onClick={e=>{if(e.target===e.currentTarget)setDialog(null);}}>
      {dialog&&<div className="rose-dialog-panel">
        <button className="rose-close" onClick={()=>setDialog(null)} aria-label="Close" autoFocus><X size={20}/></button>
        {dialog.type==="memory"?<MemoryCard key={slot} slot={slot} label={label} caption={photo?.caption} story={data.memories[slot]} hasPhoto={Boolean(photo)}/>:<>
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
      onCancel={e=>{e.preventDefault();setPortraitOpen(false);}}>
      {portraitVisible&&<>
        <button className="rose-portrait-close" type="button" ref={portraitClose}
          aria-label="Close portrait" title="Close portrait" onClick={()=>setPortraitOpen(false)}><X size={23}/></button>
        <Suspense fallback={<p className="rose-status" role="status">Opening portrait…</p>}>
          <Folio copy={data.folio}/>
        </Suspense>
      </>}
    </dialog>
    <footer className="rose-footer"><Heart size={14}/> For Moni, always.</footer>
  </main>;
}
