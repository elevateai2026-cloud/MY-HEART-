export const sealGardenAt=4110;
export const sealEndsAt=5480;

const waxPieces=Array.from({length:16},(_,i)=>{
  const angle=(i*137.508-40)*Math.PI/180;
  const distance=36+i%5*18;
  return {"--x":Math.cos(angle)*distance+"px","--y":Math.sin(angle)*distance+"px","--turn":i*43-120+"deg","--size":7+i%4*2+"px","--delay":i%8*46+"ms"};
});
const roseFlight=Array.from({length:43},(_,i)=>{
  const angle=(i*137.508-73)*Math.PI/180;
  return {
    "--x":Math.cos(angle)*(32+(i*41%43))+"vw",
    "--y":Math.sin(angle)*(22+(i*17%56))+"vh",
    "--curl-x":Math.cos(angle+1.10)*(8+(i%9)*2)+"vw",
    "--curl-y":Math.sin(angle+1.10)*(8+(i%8)*2)+"vh",
    "--turn":(i%2?1:-1)*(190+i%8*46)+"deg",
    "--size":10+i%9*4+"px","--delay":2210+i%11*55+"ms",
    "--petal":i%3===0?"#fab6b8":i%3===1?"#bd365f":"#7a1945",
  };
});
const flecks=Array.from({length:28},(_,i)=>{
  const angle=(i*137.508)*Math.PI/180;
  return {"--x":Math.cos(angle)*(10+(i*31%24))+"vw","--y":Math.sin(angle)*(8+(i*19%19))+"vh","--delay":920+i%11*75+"ms"};
});

export default function SealReveal({origin}){
  return <div className="rose-seal-film" aria-hidden="true" data-seal-cinematic style={{
    "--seal-x":origin.x+"px","--seal-y":origin.y+"px","--seal-size":origin.size+"px",
  }}>
    <div className="rose-film-vignette"/>
    <div className="rose-film-focus"/>
    <div className="rose-film-source">
      <span className="rose-film-imprint"/>
      <div className="rose-film-ember"/>
      <svg className="rose-film-crack" viewBox="0 0 100 100">
        <path pathLength="1" d="M40 6 44 25 36 34 53 47 47 57 60 69 54 94"/>
        <path pathLength="1" d="M53 47 68 42 76 31 91 30M47 57 27 62 16 56M59 68 74 77 80 88"/>
      </svg>
      {waxPieces.map((style,i)=><i key={i} className="rose-film-wax" style={style}/>)}
      {flecks.map((style,i)=><i key={i} className="rose-film-fleck" style={style}/>)}
    </div>
    <div className="rose-film-arch">
      <svg viewBox="0 0 600 600">
        <g fill="none" strokeWidth="1.25">
          <ellipse cx="300" cy="300" rx="237" ry="229"/>
          <ellipse cx="300" cy="300" rx="252" ry="241" strokeDasharray="2 9"/>
          <path d="M87 406C173 502 366 532 480 430S575 179 447 117C331 60 147 127 94 255S199 496 355 471"/>
          <path d="M140 140C249 74 411 99 479 210S454 447 321 484 99 421 92 300 175 90 318 113"/>
        </g>
      </svg>
      <span className="rose-film-rim"/>
    </div>
    <svg className="rose-film-vines" viewBox="0 0 800 480" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="rose-vine-gold" x2="1" y2="1"><stop stopColor="#ae6343"/><stop offset=".6" stopColor="#ffe3a9"/><stop offset="1" stopColor="#9f3d55"/></linearGradient>
        <g id="rose-vine-stem" fill="none" stroke="url(#rose-vine-gold)" strokeLinecap="round">
          <path pathLength="1" d="M396 252C339 222 320 300 271 295S197 311 213 338 269 320 224 293 124 324 108 359 26 410 10 383"/>
          <path pathLength="1" d="M325 261Q300 223 271 249 287 254 300 278M263 296Q221 248 195 267 209 289 241 290M179 304Q143 291 139 316 153 332 179 304M102 360Q71 332 58 353 69 371 102 360"/>
          <path pathLength="1" d="M224 293C195 287 182 266 158 267M123 336Q99 317 88 332"/>
        </g>
      </defs>
      <use href="#rose-vine-stem"/><use href="#rose-vine-stem" transform="translate(800 480) rotate(180)"/>
    </svg>
    <div className="rose-film-petals">
      {roseFlight.map((style,i)=><svg className="rose-film-petal" viewBox="0 0 64 64" key={i} style={style}>
        <path fill="var(--petal)" d="M31 59C21 50 7 39 6 25 4 14 12 6 22 9c6 2 8 5 11 5 5-7 16-11 22-3 13 16-4 35-24 48Z"/>
        <path fill="#ffd0c6" opacity=".55" d="M7 22C12 7 23 10 34 16 40 11 47 5 55 11 50 18 42 22 36 22 23 16 16 18 7 22Z"/>
        <path fill="none" stroke="#551630" opacity=".54" d="M31 58Q23 36 16 24M32 57Q34 34 29 22M33 56Q45 37 48 22"/>
      </svg>)}
    </div>
    <div className="rose-film-curtain"/>
  </div>;
}
