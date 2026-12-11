const fs=require('node:fs');const path=require('node:path');
async function verifyFrontend(src) {
 const cases=[]; const assert=(name,pass)=>{cases.push({name,pass:!!pass});if(!pass)throw Error(name)};
 const captureSrc=src.slice(src.indexOf("async function captureAndSave(){"),src.indexOf("const captureReceipts=new Map();"));
 const payloadSrc=src.slice(src.indexOf("async function turboBuildPayload(records){"),src.indexOf("async function syncQueue(options={}"));
 const build=new Function("window","blobToDataURL","TURBO_MAX_BATCH_DATA_CHARS","TURBO_BATCH_SIZE",payloadSrc+"\nreturn turboBuildPayload;");
 const sample={clientId:"id1",meter:"P40219",token:"t",staff:"s",capturedAt:"2026-12-08T00:00:00Z",replaceClientId:"",image:"mock"};
 const off=build({},async x=>x,10000,20);
 const plain=await off([sample]);assert("Normal payload unchanged",!Object.hasOwn(plain[0],"THAY_DONG_HO")&&plain[0].clientId==="id1");
 let held=false;try{await off([{...sample,THAY_DONG_HO:"OLD"}])}catch(e){held=true}assert("Unsupported backend holds OLD",held);
 const on=build({WaterReplacementV13:{ready:()=>true}},async x=>x,10000,20);
 const both=await on([{...sample,THAY_DONG_HO:"OLD"},{...sample,clientId:"id2",THAY_DONG_HO:"NEW"}]);assert("Transport retains immutable OLD and NEW",both[0].THAY_DONG_HO==="OLD"&&both[1].THAY_DONG_HO==="NEW"&&both[0].clientId!==both[1].clientId);
 let invalid=false;try{await on([{...sample,THAY_DONG_HO:"OTHER"}])}catch(e){invalid=true}assert("Reject unknown typed flag",invalid);
 const exercise=new Function("kind","failSave","popup","existing",`
   let shotRunning=false,lastCaptureAt=0,reads=0,asks=0,remembered=0,reset=0,failed=0,saved=0,records=[];
   const node={disabled:false,textContent:''};
   const window={WaterReplacementV13:{ready:()=>true,blockCapture:()=>popup,begin:()=>({kind}),saved:()=>saved++,failed:()=>failed++}};
   const performance={now:()=>1}; const navigator={onLine:false};
   const byId=id=>id==='video'?{videoWidth:100,videoHeight:100}:node;
   const getStaffCode=()=>'staff',openStaff=()=>{},liveQR={hits:2,at:Date.now()};
   const toast=()=>{},setStatus=()=>{},alert=()=>{};
   const captureQRFastAndAccurate=async()=>({full:{toBlob(cb){cb({mock:true})}},qr:{meter:'P40219',token:'t',label:'P40219'}});
   const readCaptureReceipt=()=>{reads++;return existing?{clientId:'old-normal'}:null;};
   const askDuplicate=async()=>{asks++;return true;};
   const normalizeMeterCode=x=>x;
   const dbPut=async r=>{if(failSave)throw Error('local write failed');records.push(r);};
   const rememberCapture=()=>remembered++;
   const updatePending=async()=>{},resetLiveQR=()=>reset++,scheduleLiveScan=()=>{},scheduleAutoSync=()=>{};
   ${captureSrc}
   return captureAndSave().then(()=>({reads,asks,remembered,reset,failed,saved,records,shotRunning}));
 `);
 const normal=await exercise("",false,false,true);
 assert("Normal duplicate confirmation preserved",normal.reads===1&&normal.asks===1&&normal.remembered===1&&normal.records[0].replaceClientId==="old-normal"&&!Object.hasOwn(normal.records[0],"THAY_DONG_HO"));
 const old=await exercise("OLD",false,false,true);
 assert("OLD never overwrites monthly image",old.reads===0&&old.asks===0&&old.remembered===0&&old.saved===1&&old.records[0].THAY_DONG_HO==="OLD"&&old.records[0].replaceClientId==="");
 const fresh=await exercise("NEW",false,false,true);
 assert("NEW saved independently",fresh.records[0].THAY_DONG_HO==="NEW"&&fresh.records[0].replaceClientId===""&&fresh.remembered===0);
 const failure=await exercise("NEW",true,false,true);
 assert("Failed write does not signal saved",failure.records.length===0&&failure.saved===0&&failure.failed===1&&!failure.shotRunning);
 const opening=await exercise("",false,true,true);
 assert("Popup blocks capture",opening.records.length===0&&opening.reads===0);
 return cases;
}
verifyFrontend(fs.readFileSync(path.join(__dirname,'../v87-background.html'),'utf8')).then(x=>console.table(x)).catch(e=>{console.error(e);process.exitCode=1;});
