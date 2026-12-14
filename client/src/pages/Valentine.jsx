import {useEffect,useRef,useState} from "react";
import {Link,useLocation} from "react-router-dom";
import {ArrowLeft, ArrowRight, BookOpen, Camera, Check, Flower2, Heart, LockKeyhole, Palette, ShoppingBag, Utensils, X} from "lucide-react";
import {usersApi,valentineApi} from "../lib/api";
import "./Valentine.css";

const memories=[["noticed","When I noticed you"],["missed","When I missed you"],["knew","When I knew"]];
const greetings=["Rose Day","Propose Day","Chocolate Day","Teddy Day","Promise Day","Hug Day","Kiss Day"];
const choices=[
  ["dinner","Dinner for Two","Dress up and pick somewhere fancy.",Utensils],
  ["mall","You Pick, I Pay","A mall date. Pick something you love, up to ₹1,500.",ShoppingBag],
  ["paint","Paint Me, I’ll Paint You","Two canvases. No peeking. We each keep the other person’s portrait.",Palette],
];
const flowers=Array.from({length:20},(_,i)=>({left:`${i*5.12}%`,"--fall":`${8+i%8}s`,"--intro-delay":`${-i*1.17}s`,"--drift":`${(i%3-1)*100}px`,"--petal-size":`${4+i%6}px`}));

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
  const dialogRef=useRef(null), heading=useRef(null), returnTo=useRef(null), openTimer=useRef(null);
  const location=useLocation();
  useEffect(()=>{
    const ctrl=new AbortController();
    const read=()=>valentineApi.read(ctrl.signal).then(v=>{setData(v);setError("");}).catch(e=>{if(!ctrl.signal.aborted)setError(e.message);});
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
    :view==="invitation"?<section className="rose-invitation">
      <p className="rose-kicker">MONIVERSE · CHAPTER II · FEBRUARY 2027</p>
      <h1>A Rose<br/><em>for Moni</em></h1>
      <div className={`rose-envelope ${opened?"rose-envelope-open":""}`} aria-hidden="true">
        <div className="rose-envelope-note"><Heart size={22}/>Just for you</div><div className="rose-envelope-face"/><div className="rose-envelope-flap"/><div className="rose-seal"><Flower2/></div>
      </div>
      <p>Seven little surprises. Three memories. One letter.</p>
      <button className="rose-button" onClick={enter} aria-disabled={opened}>{opened?"Opening…":"Break the seal"} <ArrowRight size={18}/></button>
    </section>:<>
      <nav className="rose-tabs" aria-label="Valentine chapter">
        {[["garden","The Rose Garden",Flower2,true],["letter","The Letter",BookOpen,data.finale],["finale","One Last Rose",Heart,data.finale],["scrapbook","Scrapbook",Camera,true]].map(([id,name,Icon,unlocked])=>
          <button key={id} aria-current={view===id?"page":undefined} disabled={!unlocked} onClick={()=>setView(id)}><Icon size={15}/>{name}{!unlocked&&<LockKeyhole size={12} aria-label="Opens February 14"/>}</button>)}
      </nav>
      {view==="garden"&&<div className="rose-content rose-arrival">
        <section className="rose-hero"><p className="rose-kicker">THE ROSE GARDEN</p><h1 tabIndex={-1} ref={heading}>Everything<br/><em>that led to us.</em></h1><p>Three roses for the moments I keep coming back to.</p></section>
        <div className="rose-memory-grid">{memories.map(([id,name],i)=><button key={id} className="rose-memory" onClick={e=>openDialog(e,"memory",id)}><span>0{i+1}</span><Flower2 size={35}/><strong>{name}</strong><small>Open memory <ArrowRight size={13}/></small></button>)}</div>
        <section className="rose-days"><p className="rose-kicker">FEBRUARY 7–13</p><h2>Seven Roses for Moni</h2><p>One rose opens each day. Add a photo after your surprise, or come back to it later.</p>
          <div className="rose-day-grid">{data.days.map(({day,open,live})=><button key={day} className="rose-day" disabled={!open} onClick={e=>openDialog(e,"day",String(day))}>
            <span>FEB {day}</span>{open?<Flower2 size={22}/>:<LockKeyhole size={19}/>}<strong>{greetings[day-7]}</strong>
            <small>{data.photos[day]?"Photo saved":!open?"Not yet":!live?"Preview":"Open rose"}</small>
          </button>)}</div>
          {!data.finale&&<p className="rose-date-lock"><LockKeyhole size={14}/> The Letter and One Last Rose open on February 14.</p>}
        </section>
      </div>}
      {view==="letter"&&<section className="rose-content rose-arrival rose-letter-wrap">
        <p className="rose-kicker">FEBRUARY 14 · A LETTER FOR YOU</p><h1 tabIndex={-1} ref={heading}>The Letter Room</h1>
        <article className="rose-letter"><Flower2 aria-hidden="true"/>{(data.letter??["The letter hasn’t been added yet."]).map((line,i)=><p key={i}>{line}</p>)}</article>
        <button className="rose-button" onClick={()=>setView("finale")}>One Last Rose <ArrowRight size={17}/></button>
      </section>}
      {view==="finale"&&<section className="rose-content rose-arrival rose-finale">
        <div className="rose-finale-bloom" aria-hidden="true"><Flower2/></div>
        <p className="rose-kicker">FEBRUARY 14 · YOUR CHOICE</p><h1 tabIndex={-1} ref={heading}>One Last Rose</h1><p>Three ways to spend a little more time together. You pick.</p>
        <div className="rose-memory-grid">{choices.map(([id,name,copy,Icon])=><button key={id} className="rose-memory rose-choice" aria-pressed={draft===id||(!draft&&data.choice===id)} onClick={()=>{setDraft(id);setFeedback("");}}><Icon size={25}/><strong>{name}</strong><span>{copy}</span></button>)}</div>
        {data.preview?<p className="rose-date-lock">{choiceLabel?`Saved choice: ${choiceLabel}`:"Preview only. Moni can save a choice on February 14."}</p>:
          draft&&<button className="rose-button" disabled={busy} onClick={choose}>{busy?"Saving…":`Choose ${targetLabel}`} <Check size={15}/></button>}
        {!data.preview&&choiceLabel&&<p>Our date: <strong>{choiceLabel}</strong></p>}
        <p role="status">{feedback}</p>
        <button className="rose-inline" onClick={()=>setView("scrapbook")}>Open our scrapbook <ArrowRight size={14}/></button>
      </section>}
      {view==="scrapbook"&&<section className="rose-content rose-arrival rose-scrapbook">
        <p className="rose-kicker">PHOTOS WE TOOK TOGETHER</p><h1 tabIndex={-1} ref={heading}>Our Valentine Week</h1><p>Seven days, one date, and a place to keep it all.</p>
        <div className="rose-scrap-grid">{gallerySlots.map(id=><button className="rose-print" key={id} onClick={e=>openDialog(e,id==="date"?"date":"day",id)}>
          {data.photos[id]?<PrivatePhoto slot={id} alt={id==="date"?"Our date":greetings[Number(id)-7]}/>:<div className="rose-print-empty"><Camera size={24}/>Photo to come</div>}
          <strong>{id==="date"?"Our chosen date":greetings[Number(id)-7]}</strong>{data.photos[id]?.caption&&<small>{data.photos[id].caption}</small>}
        </button>)}</div>
        {gallerySlots.length===0&&<p>As each rose opens, its photo spot will appear here.</p>}
      </section>}
    </>}
    <dialog ref={dialogRef} className="rose-dialog" aria-labelledby="rose-dialog-heading" onCancel={e=>{e.preventDefault();setDialog(null);}} onClick={e=>{if(e.target===e.currentTarget)setDialog(null);}}>
      {dialog&&<div className="rose-dialog-panel">
        <button className="rose-close" onClick={()=>setDialog(null)} aria-label="Close" autoFocus><X size={20}/></button>
        <p className="rose-kicker">{day?`FEBRUARY ${day.day}`:dialog.type==="memory"?"A ROSE TO REMEMBER":"MONIVERSE · PRIVATE"}</p>
        <h2 id="rose-dialog-heading">{dialog.type==="admin"?"Who can open this chapter?":label}</h2>
        {dialog.type==="admin"?<AdminRecipient current={data.recipient} onSave={recipient=>setData(d=>({...d,recipient}))}/>:<>
          {photo&&<figure><PrivatePhoto slot={slot} alt={label} fit/>{photo.caption&&<figcaption>{photo.caption}</figcaption>}</figure>}
          {dialog.type==="memory"?<p>{data.memories[slot]??"A memory to come."}</p>:<>
            {day?.note&&<p>{day.note}</p>}
            {!photo&&(canUpload?<PhotoForm key={slot} slot={slot} onSaved={onSaved}/>:<p className="rose-date-lock"><LockKeyhole size={14}/> Photo uploads open on this day.</p>)}
          </>}
        </>}
      </div>}
    </dialog>
    <footer className="rose-footer"><Heart size={14}/> For Moni, always.</footer>
  </main>;
}
