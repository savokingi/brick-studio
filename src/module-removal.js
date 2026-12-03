// At lattice resolution a vertical lift is clear when every piece above
// any cell of the module has already been removed.
export function moduleRemoval(parts,modules,width) {
  const columns=new Map()
  for(const part of parts) {
    if(part.mount!=null) continue
    for(let z=part.z;z<part.z+part.d;z++) for(let x=part.x;x<part.x+part.w;x++) {
      const key=z*width+x
      if(!columns.has(key)) columns.set(key,new Map())
      const intervals=columns.get(key)
      const bounds=intervals.get(part.module)
      if(bounds) {
        bounds.low=Math.min(bounds.low,part.y)
        bounds.high=Math.max(bounds.high,part.y+part.h)
      } else intervals.set(part.module,{low:part.y,high:part.y+part.h})
    }
  }
  const waiting=new Map(modules.filter(module=>module.base>0).map(module=>[module.id,new Set()]))
  for(const intervals of columns.values()) {
    if(intervals.size<2) continue
    for(const [id,span] of intervals) {
      const dependencies=waiting.get(id)
      if(!dependencies) continue
      for(const [other,bounds] of intervals) if(other!==id&&bounds.high>span.low) dependencies.add(other)
    }
  }
  const removal=[]
  const lifted=new Set()
  for(const module of [...modules].sort((a,b)=>b.base-a.base)) {
    if(!waiting.has(module.id)) continue
    if([...waiting.get(module.id)].every(id=>lifted.has(id))) {
      removal.push(module.id)
      lifted.add(module.id)
    }
  }
  // A bridge or a low roof can overlap the footprint of a taller neighbour.
  // Resolve those dependencies even when the base elevations sort differently.
  for(let changed=true;changed;) {
    changed=false
    for(const [id,dependencies] of waiting) {
      if(lifted.has(id)||![...dependencies].every(other=>lifted.has(other))) continue
      removal.push(id)
      lifted.add(id)
      changed=true
    }
  }
  return {removal,blocked:[...waiting].filter(([id])=>!lifted.has(id))
    .map(([id,dependencies])=>({id,by:[...dependencies].filter(other=>!lifted.has(other))}))}
}
