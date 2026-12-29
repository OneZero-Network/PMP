const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync('assets/www/'+file,'utf8');
const ctx=vm.createContext({document:{addEventListener(){}},window:{},setInterval(){},console});
for(const file of ['art','figs','app','quests','quest','sim'])
 vm.runInContext(read(file+'.js').replace(/boot\(\);\s*$/,''),ctx);
ctx.C=JSON.parse(read('content.json'));ctx.build();
assert.equal(ctx.missions.length,26);assert.equal(ctx.labs.length,7);
for(let i=0;i<100;i++){
 const full=ctx.make41(false), sprint=ctx.make41(true);
 assert.equal(full.list.length,180);
 assert.equal(new Set(full.list.map(x=>ctx.QZ[x.id].q)).size,180);
 assert.equal(full.list.filter(x=>x.pilot).length,10);
 assert.deepEqual([0,1,2].map(d=>full.list.filter(x=>x.d===d).length),[59,74,47]);
 assert.equal(sprint.list.length,16);
 assert.equal(full.list.filter(x=>ctx.QZ[x.id].group).length,40);
 for(const x of [...full.list,...sprint.list]){
  assert.equal(new Set(x.o).size,x.o.length);
  x.a=ctx.QZ[x.id].a;
  assert.ok(ctx.correct41(x));
 }
}
console.log('100 full exams and 100 sprints passed.');
