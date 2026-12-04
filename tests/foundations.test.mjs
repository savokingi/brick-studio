import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {catalog} from '../src/catalog.js'
import {applyStockSwaps,compareStock,ownedStock,tuneToStock} from '../src/collection.js'
import {ownedBaseplate,resolveFoundation} from '../src/foundations.js'
import {build,inventory,newArchitecturalModel,newOwnedModel,normalize,resolveGenerationOptions} from '../src/generator.js'

const request={width:32,depth:32,mode:'solo',type:'home',style:'old',floors:3}
const ready={foundation:'baseplate',baseplateSize:'32x32',baseplateColor:'brightGreen',baseplateCover:'bare'}

function stockFor(...ids) {
  return ownedStock(ids.map(id=>{
    const file=new URL(`../public/owned-sets/${id.slice(0,2)}.json.gz`,import.meta.url)
    const sets=JSON.parse(gunzipSync(readFileSync(file)))
    return {...sets[`${id}-1`],quantity:1}
  }))
}

function checkStructure(model) {
  const support=new Set(), links=model.parts.map(()=>[])
  for(const [parent,child] of model.joins) {
    support.add(child)
    if(model.parts[parent].module===model.parts[child].module) {
      links[parent].push(child)
      links[child].push(parent)
    }
  }
  for(const {id,base} of model.modules) {
    const members=model.parts.flatMap((part,index)=>part.module===id?[index]:[])
    assert.ok(members.length,`Empty module ${id}`)
    const connected=new Set([members[0]]), pending=[members[0]]
    while(pending.length) for(const neighbour of links[pending.pop()]) {
      if(connected.has(neighbour)) continue
      connected.add(neighbour)
      pending.push(neighbour)
    }
    assert.equal(connected.size,members.length,`Disconnected module ${id}`)
    for(const index of members) {
      const {id:part,y}=model.parts[index]
      assert.ok(support.has(index)||y===0||y===base,`Unsupported ${part} in module ${id}`)
    }
  }
}

function checkPlate(model,id='3811') {
  const plates=model.parts.filter(part=>catalog[part.id].kind==='baseplate')
  assert.equal(plates.length,1)
  const [plate]=plates
  assert.deepEqual([plate.id,plate.x,plate.y,plate.z,plate.module],[id,0,0,0,'ground'])
  assert.deepEqual(model.parts.filter(part=>part.y===0),[plate], 'Only the baseplate sits at ground level')
  return plate
}

function checkRoundTrip(model) {
  const restored=build(model.options,JSON.parse(JSON.stringify(model.variant)))
  for(const key of ['parts','steps','modules','joins','interiors']) {
    assert.deepEqual(restored[key],model[key],`${key} changed on reload`)
  }
  for(const room of model.interiors) for(const object of room.objects) {
    assert.ok(Number.isInteger(object.start)&&Number.isInteger(object.end)&&object.start<object.end)
    assert.ok(object.start>0&&object.end<=model.parts.length,`Invalid range for ${object.name}`)
    assert.ok(model.parts.slice(object.start,object.end).every(part=>part.floor===room.floor),
      `The range for ${object.name} points outside its floor`)
  }
}

test('a bare baseplate replaces the built platform without changing the house design',()=>{
  const built=newArchitecturalModel({...request,foundation:'built'},[],{nextSeed:()=>1})
  const legacy=build(request,built.variant)
  for(const key of ['parts','steps','modules','joins','interiors']) assert.deepEqual(legacy[key],built[key])

  const model=build({...built.options,...ready},built.variant)
  const plate=checkPlate(model)
  assert.equal(plate.color,'brightGreen')
  assert.ok(model.parts.length<built.parts.length)
  assert.deepEqual(model.houses.map(house=>house.bounds),built.houses.map(house=>house.bounds))
  assert.ok(built.steps.some(step=>step.title==='Перевяжите швы основания'))
  assert.ok(model.steps.every(step=>!['Разложите пластины основания','Перевяжите швы основания'].includes(step.title)))
  for(const height of [1,2]) {
    const surface=model.parts.filter(part=>part.module==='ground'&&part.role==='site'&&part.y===height)
    const area=surface.reduce((sum,part)=>sum+part.w*part.d,0)
    assert.ok(area<plate.w*plate.d,`A full extra ground layer remains at y=${height}`)
  }
  assert.equal(model.steps[0].start,0)
  checkStructure(model)
  checkRoundTrip(model)

  const finished=build({...model.options,baseplateCover:'finished'},built.variant)
  checkPlate(finished)
  assert.ok(finished.parts.length>model.parts.length,'The optional finish should add surface parts')
  checkStructure(finished)
})

test('a street on a bare plate keeps its road surface',()=>{
  const model=newArchitecturalModel({...request,...ready,mode:'street',streetLayout:'square',floors:1},[],{nextSeed:()=>1})
  checkPlate(model)
  assert.ok(model.streets.length>0)
  assert.ok(model.parts.some(part=>part.module==='ground'&&part.role==='site'&&part.y===1&&part.kind==='tile'&&
    model.streets.some(road=>part.x<road.x1&&part.x+part.w>road.x0&&part.z<road.z1&&part.z+part.d>road.z0)),
    'Missing tiles over the road on the baseplate')
  checkStructure(model)
})

test('strict generation spends the one real baseplate and fully furnishes three floors',()=>{
  const stock=stockFor('10350','21325','21338')
  assert.equal(stock.get('3811|10'),1)
  const model=newOwnedModel({...request,...ready},stock,[],1)
  assert.equal(checkPlate(model).color,'brightGreen')
  assert.equal(compareStock(inventory(model.parts),stock).missing,0)
  assert.equal(model.houses[0].floors,3)
  assert.deepEqual(model.interiors.map(room=>room.floor),[0,1,2])
  for(const room of model.interiors) {
    const furniture=room.objects.filter(object=>!/сад|вазон|растени/i.test(object.name))
    assert.ok(furniture.length>=4,`Floor ${room.floor+1} has only ${furniture.length} pieces of furniture`)
  }
  checkStructure(model)
  checkRoundTrip(model)
})

test('stock resolution uses manufactured colors, actual quantities and the requested rotation',()=>{
  const options=normalize({...request,...ready})
  const stock=stockFor('11023')
  assert.equal(stock.get('3811|10'),1)
  assert.deepEqual(resolveFoundation(options,stock),options)
  assert.throws(()=>newOwnedModel({...request,...ready},new Map([['3004|15',2000]]),[],1),/нет подходящей пластины-основания/)
  assert.throws(()=>newOwnedModel({...request,...ready,baseplateSize:'48x48'},stock,[],1),/нет подходящей пластины-основания/)
  assert.throws(()=>resolveFoundation({...options,baseplateColor:'pink'}),/нет подходящей пластины/)

  const rotated=newArchitecturalModel({...request,...ready,baseplateSize:'16x32',floors:1},[],{nextSeed:()=>1})
  const plate=checkPlate(rotated,'3857')
  assert.deepEqual([rotated.options.width,rotated.options.depth],[16,32])
  assert.deepEqual([plate.w,plate.d,plate.rotation],[16,32,90])
  checkStructure(rotated)
  const separate=ownedBaseplate('32x32','brightGreen',2)
  assert.equal(ownedStock([separate]).get('3811|10'),2)
  assert.throws(()=>ownedBaseplate('32x32','pink',1),/доступный размер и цвет/)
  assert.throws(()=>ownedBaseplate('32x32','brightGreen',0),/от 1 до 999/)
  const virtual=resolveGenerationOptions({...request,...ready},1,undefined,new Map(),{allowMissingFoundation:true})
  assert.equal(virtual.baseplateSize,'32x32','The mode showing shortages may plan a missing plate')
  assert.throws(()=>resolveGenerationOptions({...request,...ready},1,undefined,new Map()),/нет подходящей пластины/)
  const required=[{id:'3811',color:'brightGreen',x:0,y:0,z:0,rotation:0,kind:'baseplate'}]
  const recolor=tuneToStock(required,new Map([['3811|15',1]]))
  assert.equal(recolor.missing,1,'An explicit baseplate color must remain a shortage')
  applyStockSwaps(required,recolor.swaps)
  assert.equal(required[0].color,'brightGreen')

  const zones=[{kind:'house',x:35,z:5,w:8,d:10}]
  assert.throws(()=>resolveGenerationOptions({...request,...ready,width:48,depth:48,mode:'street',sitePlan:zones},1),/не помещается/)
  const larger=resolveGenerationOptions({...request,...ready,baseplateSize:'48x48',mode:'street',sitePlan:zones},1)
  assert.deepEqual(larger.sitePlan,zones,'A larger plate keeps the custom plan')
  const preserve=resolveGenerationOptions({...request,...ready,width:48,depth:48,baseplateSize:'auto'},1,undefined,stock,
    {allowMissingFoundation:true,matchFoundationToStock:false})
  assert.equal(preserve.baseplateSize,'48x48','Keeping the lot size must not shrink it to a smaller owned plate')
})
