import vessels from '../anatomy/routes.json' with {type:'json'}
const curve=(...a)=>a.map(p=>p.slice(0,3))
export const paths=[]
function path(ids,coords,clock,oxygen,n,extra={}){
  paths.push({ids,coords,clock,oxygen,n,...extra})
}
// Inflow, filling and outflow have separate time integrals; they do not
// traverse a closed valve. Dots are flow tracers, not individual cell simulations.
path([5,0],[...curve(...vessels.cavaTop).reverse(),[-30,12,3]],'returnFlow',0,5)
path([5,0],[...curve(...vessels.cavaBottom).reverse(),[-31,14,2]],'returnFlow',0,4)
path([0,9,1],[[-34,16,4],[-26,9,3],[-22,0,2],[-19,-15,4],[-12,-28,4]],'filling',0,5,{gate:'va'})
path([1,10,6],[[-13,-27,6],[-10,-15,10],[-4,5,15],[6,23.5,12],[10,32,9],[11,43,-7]],'ejection',0,6,{gate:'vs'})
path([2,11,3],[[21,27,-7],[18,18,-4],[16,8,-3],[18,-9,0],[23,-31,-2],[23,-44,-3]],'filling',1,6,{gate:'va'})
path([3,12,8],[[23,-44,-3],[12,-25,-5],[8,-6,-6],[-5.8,19.7,-7.5],...curve(...vessels.aorta.slice(2))],'ejection',1,15,{gate:'vs'})
for(const id of ['right','left']){
  path([6],curve(...vessels[id+'PA']),'ejection',0,5,{branches:true})
  for(const p of ['PV1','PV2'])path([7,2],curve(...vessels[id+p]).reverse(),'returnFlow',1,5)
}
for(const k of ['carotid','brachio','subclavian'])path([8],curve(...vessels[k]),'ejection',1,2,{branches:true})
const outer=(id,pts,oxy,n,r=3.4,flag='all',marker=false)=>path([id],pts,'returnFlow',oxy,n,{outer:true,r,flag,marker})
for(const side of [-1,1]){
 const mirror=a=>a.map(([x,y,z])=>[side*x,y,z])
 const k=side===1?'left':'right',v=vessels[k+'PA'].at(-1)
 outer(6,[v.slice(0,3),...mirror([[68,44,-8],[76,64,5],[72,84,12],[65,93,16]])],0,6,3.4,'pulmonary')
 outer(7,[...mirror([[43,101,15],[36,89,14],[50,73,16],[61,55,8],[63,39,-5]]),vessels[k+'PV1'].at(-1).slice(0,3)],1,6,3.15,'pulmonary')
 for(let j=0;j<5;j++){
   const d=j*4.2
   outer(14,mirror([[65,93,16],[72+d*.48,105,17-j],[72-d*.43,116+d,16],[57-d*.52,118+d*.59,17],[47-d*.44,108+d*.46,19],[43,101,15]]),'gain',4,1.26,'pulmonary',side===1&&j===3)
 }
}
outer(8,[[16,-24,-40],[40,-40,-34],[63,-58,-10],[70,-81,2],[60,-99,11],[46,-105,14]],1,10,4,'systemic')
outer(5,[[-46,-105,14],[-66,-91,9],[-69,-70,1],[-57,-52,-8],[-43,-33,-16]],0,8,4,'systemic')
for(let j=0;j<8;j++){
  const d=(j-3.5)*5
  outer(15,[[46,-105,14],[35,-108+d*.65,13],[23,-110+d,15],[2,-107+d,15],[-16,-110+d,15],[-34,-107+d*.76,13],[-46,-105,14]],'lose',7,1.2,'systemic',j===3)
}
