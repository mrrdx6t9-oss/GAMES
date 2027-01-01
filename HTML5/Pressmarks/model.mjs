export const VERSION='1.0.0';
export const EDITIONS=[
 {name:'The Morning Market',tag:'CITY & TABLE',color:'#a64530',words:[
  ['PEAR','A green fruit with a narrow neck.'],['BREAD','A loaf, fresh from an oven.'],['HONEY','Golden sweetness made by bees.'],['BASKET','A woven carrier for market goods.'],['PEPPER','A spice that adds a sharp kick.'],['APRICOT','A small orange stone fruit.']]},
 {name:'The Garden Ledger',tag:'GROWING THINGS',color:'#386c57',words:[
  ['MOSS','Soft green growth on damp stones.'],['PETAL','One colorful part of a flower.'],['FERN','A plant with feathery fronds.'],['CLOVER','A plant with three leaflets, or a lucky four.'],['ORCHID','A flower often grown in tropical glasshouses.'],['LAVENDER','A fragrant purple herb.']]},
 {name:'The Harbor Post',tag:'WATER & WIND',color:'#285b69',words:[
  ['TIDE','The sea rising and falling.'],['OAR','A wooden blade used to row a boat.'],['ANCHOR','A heavy hook that keeps a ship in place.'],['COMPASS','A tool that points toward magnetic north.'],['LAGOON','Shallow water separated from the open sea.'],['SEAGULL','A common white and gray coastal bird.']]},
 {name:'The Hill Country',tag:'TRAILS & STONE',color:'#a36039',words:[
  ['RIDGE','A long narrow crest on a mountain.'],['CABIN','A small wooden shelter in the woods.'],['CANYON','A deep valley with steep sides.'],['PEBBLE','A small rounded stone.'],['SUMMIT','The highest point of a mountain.'],['WATERFALL','A river dropping over a cliff.']]},
 {name:'The Workshop Review',tag:'TOOLS & CRAFT',color:'#765443',words:[
  ['FILE','A rough metal tool that smooths an edge.'],['CHISEL','A sharp tool for carving wood.'],['THREAD','A long thin strand used for sewing.'],['MORTAR','A bowl used with a pestle.'],['SPINDLE','The rod used to spin fibers into yarn.'],['TAPESTRY','A woven picture hung on a wall.']]},
 {name:'The Evening Gazette',tag:'SKY & WONDER',color:'#494b76',words:[
  ['LUNA','Latin name for the moon.'],['COMET','An icy visitor with a bright tail.'],['ECLIPSE','A shadow that hides the sun or moon.'],['ORBIT','The path of one object around another.'],['NEBULA','A vast luminous cloud of gas and dust.'],['TWILIGHT','The soft light between sunset and darkness.']]}
];
export const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
function rand(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
export function makePuzzle(edition,index,variant=0){
 const [word,clue]=EDITIONS[edition].words[index],r=rand((edition+1)*10007+(index+1)*117+variant*53),anchor=edition<2?0:edition<4?word.length-1:Math.floor(word.length/2);
 const rack=Array.from(word).filter((_,i)=>i!==anchor);
 const decoys=edition===0&&index===0?0:clamp(Math.floor((edition+index)/3)+1,1,3);
 const unused='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(l=>!word.includes(l));
 for(let i=0;i<decoys;i++)rack.push(unused.splice(Math.floor(r()*unused.length),1)[0]);
 for(let i=rack.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[rack[i],rack[j]]=[rack[j],rack[i]]}
 return {word,clue,anchor,rack,slots:Array(word.length).fill(null),hints:0,mistakes:0};
}
export const letters=p=>p.slots.map((id,i)=>i===p.anchor?p.word[i]:id===null?'':p.rack[id]);
export const full=p=>letters(p).every(Boolean);
export const correct=p=>letters(p).join('')===p.word;
export function put(p,id){
 if(!Number.isInteger(id)||id<0||id>=p.rack.length||p.slots.includes(id))return false;
 let i=p.slots.findIndex((v,i)=>i!==p.anchor&&v===null);if(i<0)return false;
 p.slots[i]=id;return true;
}
export function remove(p,i){if(i===p.anchor||!Number.isInteger(i)||i<0||i>=p.slots.length||p.slots[i]===null)return false;p.slots[i]=null;return true}
export function undo(p){for(let i=p.slots.length-1;i>=0;i--)if(remove(p,i))return true;return false}
export function hint(p){
 let current=letters(p),i=current.findIndex((x,j)=>x!==p.word[j]);if(i<0)return false;
 for(let j=i;j<p.slots.length;j++)if(j!==p.anchor)p.slots[j]=null;
 let id=p.rack.findIndex((l,id)=>l===p.word[i]&&!p.slots.includes(id));
 if(id<0)return false;p.slots[i]=id;p.hints++;return true;
}
export function cleanProgress(raw){let x;try{x=typeof raw==='string'?JSON.parse(raw):raw}catch{};return {next:Number.isInteger(x?.next)?clamp(x.next,0,6):0,bests:Array.from({length:6},(_,i)=>Number.isInteger(x?.bests?.[i])?clamp(x.bests[i],0,6):0)}}
export function record(progress,edition,clean){let p=cleanProgress(progress);p.next=Math.max(p.next,edition+1);p.bests[edition]=Math.max(p.bests[edition],clamp(clean,0,6));return p}
