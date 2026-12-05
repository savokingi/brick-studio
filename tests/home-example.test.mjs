import assert from 'node:assert/strict'
import test from 'node:test'
import {catalog,colors} from '../src/catalog.js'
import {createHomeModel,describeHomeModel,homeModels} from '../src/home-preview.js'

for(const sample of homeModels) {
  test(sample.name+' inventory and instruction ranges match its 3D model',()=>{
    const model=createHomeModel(sample)
    const example=describeHomeModel(model)
    const counts=new Map()
    for(const {id,color} of model.parts) {
      const key=id+'/'+color
      counts.set(key,(counts.get(key)??0)+1)
    }

    assert.equal(example.partCount,model.parts.length)
    assert.equal(example.shapeCount,new Set(model.parts.map(({id})=>id)).size)
    assert.equal(example.colorCount,new Set(model.parts.map(({color})=>color)).size)
    assert.equal(example.width,model.options.width)
    assert.equal(example.depth,model.options.depth)
    assert.deepEqual(new Map(example.items.map(({id,color,count})=>[id+'/'+color,count])),counts)
    for(const [index,item] of example.items.entries()) {
      assert.equal(item.label,catalog[item.id].label)
      assert.ok(colors[item.color])
      if(index) assert.ok(example.items[index-1].count>=item.count)
    }
    let position=0
    for(const {title,index,start,end} of example.steps) {
      assert.equal(title,model.steps[index].title)
      assert.equal(start,model.steps[index].start)
      assert.equal(start,position)
      assert.equal(end,model.steps[index+1]?.start??model.parts.length)
      assert.ok(end>start&&end<=model.parts.length)
      position=end
    }
    assert.equal(position,model.parts.length)
  })
}

test('empty instruction ranges retain the original viewer index of later steps',()=>{
  const options={width:4,depth:4}
  const parts=[{id:'3020',color:'tan'},{id:'3020',color:'gray'}]
  const steps=[
    {title:'Empty starting step',start:0},
    {title:'First part',start:0},
    {title:'Empty intermediate step',start:1},
    {title:'Second part',start:1},
    {title:'Terminal step',start:2}
  ]
  assert.deepEqual(describeHomeModel({parts,steps,options}).steps,[
    {...steps[1],index:1,end:1},
    {...steps[3],index:3,end:2}
  ])
  assert.deepEqual(describeHomeModel({parts,steps:steps.slice(0,-1),options}).steps.at(-1),{
    ...steps[3],index:3,end:2
  })
  assert.deepEqual(describeHomeModel({parts:[],steps:steps.slice(0,1),options}).steps,[])
})
