import {useEffect,useLayoutEffect,useRef,useState} from "react";
import {ArrowLeft,ArrowRight,BookOpen} from "lucide-react";
import {paginateMeasuredLetter} from "./valentine-letter-pages";
import LetterRefoldArt from "./LetterRefoldArt";
import "./LetterKeepsake.css";
import "./LetterRefold.css";

const emptyLetter=["The letter hasn’t been added yet."];
const roman=["","I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"];
const formatFolio=n=>roman[n]??String(n);
const closeDuration=2600,openDuration=760;
const wordCount=leaf=>leaf.reduce((sum,paragraph)=>sum+paragraph.split(/\s+/).length,0);

function Sprig({className}){
  return <svg className={className} viewBox="0 0 120 85" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 73c27-5 39-15 53-33s29-23 42-20M61 46C57 30 62 19 73 14c3 9 0 18-12 32ZM51 55C38 43 29 46 22 51c6 9 16 11 29 4ZM77 34c8-2 16 1 23 8-9 6-17 2-23-8ZM91 24c2-9 9-14 20-12-3 7-10 11-20 12Z"/>
      <path d="M24 68c-1-8-7-10-15-10M57 51c10 2 19 8 24 16M37 65c4 5 10 7 18 7"/>
    </g>
  </svg>;
}

function Colophon(){
  return <div className="rose-letter-colophon" aria-hidden="true">
    <Sprig className="rose-letter-colophon-sprig"/>
    <div className="rose-letter-colophon-frame">
      <span className="rose-letter-colophon-small">FROM THE MONIVERSE</span>
      <img src="/moniverse/valentine/edition/rose-medallion.webp" width={68} height={68} alt=""/>
      <span className="rose-letter-colophon-title">For Moni</span>
      <span className="rose-letter-colophon-small">FEBRUARY · MMXXVII</span>
    </div>
  </div>;
}

export default function LetterReader({paragraphs=emptyLetter,heading,onContinue,coverSrc}){
  const [layout,setLayout]=useState({leaves:1,pages:[]});
  const [anchor,setAnchor]=useState(0);
  const [folded,setFolded]=useState(false);
  const [turn,setTurn]=useState("");
  const [pose,setPose]=useState(null);
  const section=useRef(null),book=useRef(null),probe=useRef(null),pagination=useRef(null),fold=useRef(null),unfold=useRef(null);
  const stage=useRef(null),cover=useRef(null);
  const turnTimer=useRef(0),focusFrame=useRef(0);
  const {leaves,pages}=layout;
  const starts=pages.reduce((positions,page,i)=>{
    positions.push((positions[i-1]??0)+(i===0?0:wordCount(pages[i-1])));
    return positions;
  },[]);

  useLayoutEffect(()=>{
    const sectionNode=section.current,node=book.current,measure=probe.current,controls=pagination.current;
    const viewport=window.visualViewport;
    let lastSize="",frame;
    const measureLetter=()=>{
      const bookTop=sectionNode.offsetTop+node.offsetTop+node.parentElement.offsetTop+node.parentElement.parentElement.offsetTop;
      const available=(viewport?.height??innerHeight)-bookTop-controls.offsetHeight-28;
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
  useEffect(()=>()=>{window.clearTimeout(turnTimer.current);cancelAnimationFrame(focusFrame.current);},[]);

  const index=Math.max(0,starts.findLastIndex(start=>start<=anchor));
  const current=Math.floor(index/leaves)*leaves;
  const last=current+leaves>=pages.length;
  const next=()=>{if(last)onContinue();else setAnchor(starts[current+leaves]);};
  const previous=()=>setAnchor(starts[Math.max(0,current-leaves)]??0);

  function toggleFold(){
    if(turn||turnTimer.current)return;
    const closing=!folded;
    let geometry=null;
    if(closing&&cover.current?.complete&&cover.current?.naturalWidth&&stage.current&&book.current){
      const a=stage.current.getBoundingClientRect(),b=cover.current.getBoundingClientRect();
      const spine=book.current.getBoundingClientRect();
      if(b.width&&b.height&&spine.height)geometry={
        "--cover-x":b.left-a.left+"px","--cover-y":b.top-a.top+"px",
        "--cover-w":b.width+"px","--cover-h":b.height+"px",
        "--fold-dx":spine.left+spine.width*(leaves===1?.42:.53)-b.left-b.width/2+"px",
        "--fold-dy":spine.top+spine.height/2-b.top-b.height/2+"px",
        "--fold-scale":Math.max(.72,Math.min(1.23,spine.height/b.height)),
      };
    }
    setPose(geometry);
    section.current?.focus({preventScroll:true});
    const settle=()=>{
      turnTimer.current=0;
      setFolded(closing);
      setTurn("");
      setPose(null);
      focusFrame.current=requestAnimationFrame(()=>(closing?unfold:fold).current?.focus({preventScroll:true}));
    };
    if(matchMedia("(prefers-reduced-motion: reduce)").matches){settle();return;}
    setTurn(closing?"close":"open");
    turnTimer.current=window.setTimeout(settle,closing?closeDuration:openDuration);
  }
  const shown=pages.slice(current,current+leaves);
  const first=pages.length?current+1:0;
  const end=Math.min(current+leaves,pages.length);
  const readingHidden=folded||Boolean(turn);
  const coverHidden=!folded||Boolean(turn);

  return <section ref={section} tabIndex={-1} className="rose-content rose-arrival rose-layout rose-letter-edition rose-keepsake"
    data-letter-layout="keepsake" data-folded={folded} data-refolding={turn} data-cover-flight={Boolean(pose)} style={{"--letter-fold-ms":(turn==="close"?closeDuration:openDuration)+"ms"}} onKeyDown={e=>{
      if(readingHidden||e.altKey||e.ctrlKey||e.metaKey)return;
      if(e.key==="ArrowLeft"){e.preventDefault();previous();}
      if(e.key==="ArrowRight"&&!last){e.preventDefault();next();}
    }}>
    <header className="rose-letter-edition-head">
      <time dateTime="2027-02-14">Feb 14, 2027</time>
      <h1 tabIndex={-1} ref={heading}>The Letter</h1>
      <button type="button" className="rose-letter-fold" ref={fold} onClick={toggleFold} hidden={folded} disabled={Boolean(turn)}><BookOpen size={17}/> Refold letter</button>
    </header>
    <div className="rose-keepsake-stage" ref={stage}>
      <div className="rose-keepsake-reader" inert={readingHidden} aria-hidden={readingHidden}>
        <div className="rose-book" ref={book}>
          <article className="rose-book-leaf rose-book-measure" aria-hidden="true"><div className="rose-book-copy" ref={probe}/></article>
          {Array.from({length:leaves},(_,i)=><article className="rose-book-leaf" data-side={i?"right":"left"} key={i}
            aria-label={shown[i]?`Letter page ${current+i+1} of ${pages.length}`:undefined} aria-hidden={!shown[i]||undefined}>
            {shown[i]?<>
              <div className="rose-book-running" aria-hidden="true"><span>For Moni</span><span>Ch. II</span></div>
              <div key={current+i} className="rose-book-copy rose-book-turn">{shown[i].map((line,j)=><p key={j}>{line}</p>)}</div>
              <div className="rose-book-folio" aria-hidden="true">{formatFolio(current+i+1)}</div>
              <Sprig className="rose-leaf-sprig"/>
            </>:<Colophon/>}
          </article>)}
        </div>
        <div className="rose-book-pagination" ref={pagination}>
          <button type="button" onClick={previous} disabled={current===0} aria-label="Previous page"><ArrowLeft size={20}/></button>
          <span role="status" aria-label={first===end?`Page ${first} of ${pages.length}`:`Pages ${first} to ${end} of ${pages.length}`}>{first}{end>first?`–${end}`:""} / {pages.length}</span>
          <button type="button" onClick={next} disabled={!pages.length} aria-label={last?"One Last Rose":"Next page"}><ArrowRight size={20}/></button>
        </div>
      </div>
      <div className="rose-folded-letter" aria-hidden={coverHidden} inert={coverHidden}>
        <div className="rose-letter-cover-panel">
          <div className="rose-letter-cover-copy">
            <span className="rose-cover-ticket">CHAPTER II · A KEEPSAKE</span>
            <Sprig className="rose-letter-cover-sprig"/>
            <span className="rose-letter-cover-line">Written for you,<br/><em>Moni.</em></span>
            <button type="button" className="rose-button" ref={unfold} onClick={toggleFold}>Open the letter <ArrowRight size={17}/></button>
          </div>
          <div className="rose-letter-cover-art" aria-hidden="true">
            <span className="rose-cover-halo"/>
            <img ref={cover} src={coverSrc} width={342} height={459} alt="" decoding="async"/>
          </div>
        </div>
      </div>
      {turn==="close"&&<LetterRefoldArt coverSrc={coverSrc} pose={pose}/>}
    </div>
  </section>;
}
