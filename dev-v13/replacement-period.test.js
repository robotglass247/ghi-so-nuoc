// Run: node dev-v13/replacement-period.test.js
const {calculateReplacementPeriod}=require('./replacement-period.js');
function runTests(calc) {
 const r=(clientId,index,day,THAY_DONG_HO="",extra={})=>({clientId,index,capturedAt:`2026-12-${String(day).padStart(2,"0")}T08:00:00Z`,THAY_DONG_HO,accepted:true,projectId:"TEST",meter:"P40219",...extra});
 const start=r("a",10,1),end=r("d",10,20),old=r("b",15,8,"OLD"),fresh=r("c",8,9,"NEW");
 const two=[old,fresh,r("e",12,10,"OLD"),r("f",2,11,"NEW")];
 const cases=[
 ["single", {start,end,events:[old,fresh]}, "OK",7],
 ["out-of-order transport", {start,end,events:[fresh,old]}, "OK",7],
 ["same ID retry", {start,end,events:[old,fresh,{...old}]}, "OK",7],
 ["two replacements", {start,end:r("g",6,20),events:two}, "OK",13],
 ["new meter initial greater than old", {start,end:r("h",25,20),events:[old,r("j",20,9,"NEW")]}, "OK",10],
 ["true zero", {start,end:r("z",8,20),events:[r("o",10,8,"OLD"),fresh]}, "OK",0],
 ["normal path unchanged", {start,end,events:[]}, "UNCHANGED",null],
 ["locked", {start,end,events:[old,fresh],locked:true}, "LOCKED",null],
 ["missing OLD", {start,end,events:[fresh]}, "CAN_XU_LY",null],
 ["missing NEW", {start,end,events:[old]}, "CAN_XU_LY",null],
 ["missing AI", {start,end,events:[old,{...fresh,index:null}]}, "CAN_XU_LY",null],
 ["pending AI", {start,end,events:[old,{...fresh,accepted:false}]}, "CAN_XU_LY",null],
 ["negative old segment", {start,end,events:[{...old,index:9},fresh]}, "CAN_XU_LY",null],
 ["negative new segment", {start,end,events:[old,{...fresh,index:11}]}, "CAN_XU_LY",null],
 ["conflicting retry", {start,end,events:[old,{...old,index:16},fresh]}, "CAN_XU_LY",null],
 ["other project", {start,end,events:[old,{...fresh,projectId:"OTHER"}]}, "CAN_XU_LY",null],
 ["other meter", {start,end,events:[old,{...fresh,meter:"P40220"}]}, "CAN_XU_LY",null],
 ["boundary ambiguous", {start,end,events:[{...old,capturedAt:start.capturedAt},fresh]}, "CAN_XU_LY",null],
 ["same timestamp", {start,end,events:[old,{...fresh,capturedAt:old.capturedAt}]}, "CAN_XU_LY",null],
 ["outside period", {start,end,events:[old,{...fresh,capturedAt:"2026-12-22T08:00:00Z"}]}, "CAN_XU_LY",null],
 ["four unique photos",{start,end,events:[old,fresh]}, "OK",7,4]
 ];
 const results=cases.map(([name,input,status,value,photoCount])=>{let out=calc(input);return {name,pass:out.status===status&&out.consumption===value&&(photoCount===undefined||out.photoIds.length===photoCount),actual:out.status,value:out.consumption};});
 if(results.some(r=>!r.pass))throw Error(JSON.stringify(results.filter(r=>!r.pass)));
 return results;
}
console.table(runTests(calculateReplacementPeriod));
