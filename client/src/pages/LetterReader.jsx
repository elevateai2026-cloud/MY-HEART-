import {useLayoutEffect,useRef,useState} from "react";
import {ArrowLeft,ArrowRight,BookOpen} from "lucide-react";
import {paginateMeasuredLetter} from "./valentine-letter-pages";

const emptyLetter=["The letter hasn’t been added yet."];
const roman=["","I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"];
const formatFolio=n=>roman[n]??String(n);

export default function LetterReader({paragraphs=emptyLetter,heading,onContinue,coverSrc}){
  const [layout,setLayout]=useState({leaves:1,pages:[]});
  const [index,setIndex]=useState(0),[folded,setFolded]=useState(false);
  const section=useRef(null),book=useRef(null),probe=useRef(null),pagination=useRef(null),fold=useRef(null),unfold=useRef(null);
  const {leaves,pages}=layout;

  useLayoutEffect(()=>{
    const sectionNode=section.current,node=book.current,measure=probe.current,controls=pagination.current;
    const viewport=window.visualViewport;
    let lastSize="",frame;
    const measureLetter=()=>{
      const above=sectionNode.offsetTop+node.offsetTop;
      const available=(viewport?.height??innerHeight)-above-controls.offsetHeight-26;
      node.style.setProperty("--book-height",Math.max(124,available)+"px");
      const count=matchMedia("(min-width: 740px)").matches?2:1;
      const bounds=[count,measure.clientWidth,measure.clientHeight].join(":");
      if(lastSize===bounds)return;
      lastSize=bounds;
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
    const schedule=()=>{
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(measureLetter);
    };
    measureLetter();
    const observer=new ResizeObserver(schedule);
    const nav=document.querySelector(".rose-edition-header");
    if(nav)observer.observe(nav);
    observer.observe(measure);
    window.addEventListener("resize",schedule);
    viewport?.addEventListener("resize",schedule);
    return ()=>{
      observer.disconnect();cancelAnimationFrame(frame);
      window.removeEventListener("resize",schedule);viewport?.removeEventListener("resize",schedule);
    };
  },[paragraphs]);
  const current=Math.floor(Math.min(index,Math.max(0,pages.length-1))/leaves)*leaves;
  const last=current+leaves>=pages.length;
  const next=()=>{if(last)onContinue();else setIndex(current+leaves);};
  const previous=()=>setIndex(Math.max(0,current-leaves));
  function toggleFold(){
    setFolded(!folded);
    requestAnimationFrame(()=>(folded?fold:unfold).current?.focus({preventScroll:true}));
  }
  const shown=pages.slice(current,current+leaves);
  const first=pages.length?current+1:0;
  const end=Math.min(current+leaves,pages.length);
  return <section ref={section} className="rose-content rose-arrival rose-layout rose-letter-edition rose-keepsake"
    data-folded={folded} onKeyDown={e=>{
      if(folded||e.altKey||e.ctrlKey||e.metaKey)return;
      if(e.key==="ArrowLeft"){e.preventDefault();previous();}
      if(e.key==="ArrowRight"&&!last){e.preventDefault();next();}
    }}>
    <header className="rose-letter-edition-head">
      <time dateTime="2027-02-14">Feb 14, 2027</time>
      <h1 tabIndex={-1} ref={heading}>The Letter</h1>
      <button type="button" className="rose-letter-fold" ref={fold} onClick={toggleFold} hidden={folded}><BookOpen size={17}/> Refold letter</button>
    </header>
    <div className="rose-keepsake-stage">
      <div className="rose-keepsake-reader" inert={folded} aria-hidden={folded}>
        <div className="rose-book" ref={book}>
          <article className="rose-book-leaf rose-book-measure" aria-hidden="true"><div className="rose-book-copy" ref={probe}/></article>
          {Array.from({length:leaves},(_,i)=><article className="rose-book-leaf" key={i}
            aria-label={shown[i]?`Letter page ${current+i+1} of ${pages.length}`:undefined} aria-hidden={!shown[i]||undefined}>
            {shown[i]?<>
              <div className="rose-book-running" aria-hidden="true"><span>For Moni</span><span>Ch. II</span></div>
              <div key={current+i} className="rose-book-copy rose-book-turn">{shown[i].map((line,j)=><p key={j}>{line}</p>)}</div>
              <div className="rose-book-folio" aria-hidden="true">{formatFolio(current+i+1)}</div>
              <svg className="rose-leaf-sprig" viewBox="0 0 120 85" aria-hidden="true">
                <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M13 73c27-5 39-15 53-33s29-23 42-20M61 46C57 30 62 19 73 14c3 9 0 18-12 32ZM51 55C38 43 29 46 22 51c6 9 16 11 29 4ZM77 34c8-2 16 1 23 8-9 6-17 2-23-8ZM91 24c2-9 9-14 20-12-3 7-10 11-20 12Z"/>
                  <path d="M24 68c-1-8-7-10-15-10M57 51c10 2 19 8 24 16M37 65c4 5 10 7 18 7"/>
                </g>
              </svg>
            </>:<div className="rose-book-colophon" aria-hidden="true">
              <img src="/moniverse/valentine/edition/rose-medallion.webp" width={68} height={68} alt=""/>
              <span>MONIVERSE</span><small>CHAPTER II</small>
            </div>}
          </article>)}
        </div>
        <div className="rose-book-pagination" ref={pagination}>
          <button type="button" onClick={previous} disabled={current===0} aria-label="Previous page"><ArrowLeft size={20}/></button>
          <span role="status" aria-label={`Pages ${first} to ${end} of ${pages.length}`}>{first}{end>first?`–${end}`:""} / {pages.length}</span>
          <button type="button" onClick={next} disabled={!pages.length} aria-label={last?"One Last Rose":"Next page"}><ArrowRight size={20}/></button>
        </div>
      </div>
      <div className="rose-folded-letter" aria-hidden={!folded} inert={!folded}>
        <button type="button" className="rose-book-cover" ref={unfold} onClick={toggleFold}>
          <span className="rose-cover-halo" aria-hidden="true"/>
          <img src={coverSrc} width={342} height={459} alt="" decoding="async"/>
          <span className="rose-cover-ticket">CHAPTER II · A KEEPSAKE</span>
          <span className="rose-button">Open the letter <ArrowRight size={17}/></span>
        </button>
      </div>
    </div>
  </section>;
}
