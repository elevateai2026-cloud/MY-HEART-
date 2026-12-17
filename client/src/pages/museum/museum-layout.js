// Metres in the same world space used by architecture, walking and both maps.
const room=(id,short,name,x0,x1,z0,z1,height,palette,description)=>({id,name,short,description,x0,x1,z0,z1,height,palette});
export const EXTERIOR=room("arrival","The Entrance","The Entrance",-9,9,12,32,9,"#193a3a","A quiet arrival below the bronze doors.");
export const ROOMS=[
  room("atrium","Grand Atrium","The Grand Atrium",-10,10,-7,12,10,"#d3a96c","Two ribbons of bronze meet beneath the skylight. This is where every visit begins."),
  room("origins","Where It Began","Where It All Began",-24,-10,-7,8,6.4,"#baa481","A limestone gallery for the first photographs, when none of us knew what would follow."),
  room("her","Her Gallery","The Gallery of Her",10,24,-7,8,6.6,"#c28a76","Rosewood, lamplight, and a gallery reserved for her."),
  room("art","The Art of Us","The Art of Being Us",10,24,-23,-7,7.2,"#aa9169","Deep walnut and pools of light for two lives seen together."),
  room("places","Places","Places We Have Been",-24,-10,-23,-7,7,"#80a299","A blue-green room for photographs that can take you somewhere again."),
  room("little","Little Things","The Little Things",-38,-24,-23,-7,5.7,"#c09a78","An intimate cabinet for the details you might otherwise forget."),
  room("timeline","Timeline","The Timeline Corridor",-7,7,-23,-7,6.3,"#b9a473","A long, orderly gallery for memories arranged in time."),
  room("cinema","Cinema","The Cinema of Us",10,24,-40,-23,7.3,"#966d6b","An oxblood screening room. Its first film is still to come."),
  room("secret","Secret Gallery","The Secret Gallery",-24,-10,-40,-23,6.2,"#a796bf","A quiet, tucked-away room for exhibits with a little more privacy."),
  room("forever","Forever Room","The Forever Room",-7,7,-42,-23,8.5,"#dbc69a","A pale, still gallery at the end of the corridor, with space for what comes next."),
];
export const ALL_ROOMS=[EXTERIOR,...ROOMS];
export const BY_ID=Object.fromEntries(ALL_ROOMS.map(r=>[r.id,r]));
const obstacle=(roomId,x,z,w,d,guide=false)=>({roomId,x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,guide});
export const OBSTACLES=[
  ...[-1,1].flatMap(s=>[obstacle("arrival",s*6.85,13.94,7.56,4),obstacle("arrival",s*5.05,24,4.1,14.4),obstacle("arrival",s*3.4,13.78,.28,3.58),...[16.3,22,27].map(z=>obstacle("arrival",s*7.8,z,1.4,1.4))]),
  obstacle("atrium",0,1.8,4,4,true),
  ...[-7.7,7.7].flatMap(x=>[-4.5,-.4,4.1,8.4].map(z=>obstacle("atrium",x,z,1,.97))),
  obstacle("her",20.6,-5.8,3.13,.54),obstacle("her",20.6,6.6,3.13,.54),
  obstacle("origins",-23.3,.1,.54,2.8),obstacle("origins",-22.45,6.42,.75,.75),
  obstacle("art",23.37,-15.3,.54,2.24),obstacle("art",11.48,-14.5,.7,.7),obstacle("art",11.48,-16.1,.97,.97),
  obstacle("places",-12.4,-15.24,.54,2.88),
  ...[-32.9,-31.5,-30.1,-28.7].map((x,i)=>obstacle("little",x,-21.85,i%2?.97:.7,i%2?.97:.7)),
  obstacle("cinema",17,-38.4,9,2.5),
  ...[12.66,21.34].flatMap(x=>[-34.8,-31.55].map(z=>obstacle("cinema",x,z,2.54,1.04,true))),
  obstacle("secret",-11.25,-35.8,.54,3.01),obstacle("secret",-22.72,-36.34,.97,.97),
  obstacle("forever",-5.14,-38.3,.54,3.1),obstacle("forever",5.14,-38.3,.54,3.1),
];
const door=(a,b,axis,at,from,to)=>({a,b,axis,at,from,to});
export const DOORS=[
  door("arrival","atrium","z",12,-3.4,3.4),
  door("atrium","origins","x",-10,-2.8,2.8),
  door("atrium","her","x",10,-2.8,2.8),
  door("atrium","timeline","z",-7,-3,3),
  door("origins","places","z",-7,-20,-14),
  door("places","little","x",-24,-17.7,-12.3),
  door("places","secret","z",-23,-20,-14),
  door("her","art","z",-7,14,20),
  door("art","cinema","z",-23,14,20),
  door("timeline","forever","z",-23,-3,3),
];

function wallsFor(space){
  const sides=[
    ["x",space.x0,space.z0,space.z1,1],["x",space.x1,space.z0,space.z1,-1],
    ["z",space.z0,space.x0,space.x1,1],["z",space.z1,space.x0,space.x1,-1],
  ];
  return sides.flatMap(([axis,at,start,end,side])=>{
    // The approach is outdoors; only the façade on z=12 is enclosed.
    if(space.id==="arrival")return [];
    const spans=DOORS.filter(d=>(d.a===space.id||d.b===space.id)&&d.axis===axis&&d.at===at).sort((a,b)=>a.from-b.from);
    let cursor=start;
    const result=[];
    function add(from,to){if(to-from>.07)result.push({axis,at,from,to,side,roomId:space.id,height:space.height});}
    for(const d of spans){add(cursor,d.from);cursor=d.to;}
    add(cursor,end);
    return result;
  });
}
export const WALLS=ALL_ROOMS.flatMap(wallsFor);

const frame=(roomId,idx,title,axis,at,along,side,width=2.1,height=2.4)=>({
  id:`${roomId}-${idx}`,roomId,title,axis,at,along,side,width,height,
});
export const EXHIBITS=[
  frame("atrium",1,"A place for our memories","z",-7,-6.4,1,2.0,2.55),
  frame("atrium",2,"There is more to come","z",-7,6.4,1,2.0,2.55),
  frame("origins",1,"The first page","x",-24,-3.4,1),frame("origins",2,"The first photograph","x",-24,2.9,1),frame("origins",3,"In the beginning","z",8,-17,-1,2.7,2.0),
  frame("her",1,"In her light","x",24,-3.5,-1),frame("her",2,"Her gallery, No. 2","x",24,2.9,-1),frame("her",3,"A quiet portrait","z",8,17,-1,2.5,2),
  frame("art",1,"Together, in the frame","x",24,-12,-1),frame("art",2,"Another kind of portrait","x",24,-18.5,-1,2.75,2.2),
  frame("places",1,"Somewhere we went","x",-10,-12,-1,2.7,2),frame("places",2,"A place to remember","x",-10,-18.4,-1,3.2,2),
  frame("little",1,"A small detail","x",-38,-12.3,1,1.7,2),frame("little",2,"Something worth keeping","x",-38,-18,1,2.3,1.8),
  frame("timeline",1,"A moment in time","x",-7,-11,1,1.8,2.1),frame("timeline",2,"The next chapter","x",-7,-18,1,1.8,2.1),frame("timeline",3,"Between two dates","x",7,-14.5,-1,1.8,2.1),
  frame("cinema",1,"First screening","z",-40,17,1,5.8,3.1),
  frame("secret",1,"A place for one memory","z",-40,-17,1,2.1,2.65),
  frame("forever",1,"For what comes next","z",-42,0,1,3.5,3.2),
];
export const centerOf=r=>({x:(r.x0+r.x1)/2,z:(r.z0+r.z1)/2});
export function roomFor(x,z){return ALL_ROOMS.find(r=>x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1);}
