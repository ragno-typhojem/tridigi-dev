// firebaseConfig is supplied by the separate, generated firebase-config.js file.
let cloudClient;

function upgradeProfile(profile){
 const r=profile?.run;
 if(r?.chapter===3 && r.e && r.history?.length===0){
   r.e.def=4.6;
   if(r.start)r.start.def=4.6;
   if(r.before)r.before.def=4.6;
 }
 if(['0.2-web.2','0.2-web.3'].includes(r?.version)&&r.draft&&r.e&&Array.isArray(r.history)){
   r.version=ENGINE_VERSION;r.parameters=parameters;
   r.draft.omo=0;r.draft.rr=5;
   Object.assign(r.e,{rr:5,omo:0,other:parameters.other[r.chapter],reer3:r.history.at(-2)?.before?.reer??100,coordinated:r.history[1]?.event===2});
   if(r.chapter===1&&r.q===2&&r.event!=null)r.reply=[2,0,1][r.event];
 }
 return profile;
}
function validProfile(value){
 if(value?.schema!==2||!Array.isArray(value.history))return false;
 if(!value.history.every(h=>h&&[1,3,4].includes(h.chapter)&&Number.isFinite(h.score)&&Number.isFinite(h.assessment)))return false;
 if(value.run===null)return true;
 const r=value.run;
 return r&&[1,3,4].includes(r.chapter)&&[0,1,2,3].includes(r.q)
   &&[-2,-1,0,1,2,3,4,5,6,8,9,10,11].includes(r.step)
   &&Array.isArray(r.history)&&Array.isArray(r.assessment)&&r.version===ENGINE_VERSION&&r.itemIds?.length===assessmentBlueprint[r.chapter].length
   &&new Set(r.itemIds).size===r.itemIds.length&&r.itemIds.every(id=>assessmentBlueprint[r.chapter].includes(id))
   &&Number.isFinite(r.e?.inf)&&Array.isArray(r.e.pipeline)&&r.e.lags
   &&r.draft&&[r.draft.rate,r.draft.spend,r.draft.tax,r.draft.sub,r.draft.fx].every(Number.isFinite)
   &&r.history.every(h=>h?.e&&Array.isArray(h.causes)&&Number.isFinite(h.before?.inf))
   &&(r.step!==9||Array.isArray(r.report?.breakdown));
}
async function getCloud(){
 if(!firebaseConfig)throw new Error('This build has no Firebase project configured.');
 if(!cloudClient){
  cloudClient=(async()=>{
   const cdn='https://www.gstatic.com/firebasejs/12.6.0/';
   const [app,auth,db]=await Promise.all(['firebase-app.js','firebase-auth.js','firebase-firestore.js'].map(name=>import(cdn+name)));
   const instance=app.initializeApp(firebaseConfig);
   const authentication=auth.getAuth(instance);
   await authentication.authStateReady();
   return {auth,db,authentication,firestore:db.getFirestore(instance)};
  })().catch(error=>{cloudClient=null;throw error;});
 }
 return cloudClient;
}
function cloudDialog(){
 panels.display('cloud','Cloud saves',firebaseConfig?
  '<p>Your progress saves on this browser. Sign in with Google to copy a save to your account or restore it from another device.</p><p id="cloud-status" role="status">Ready.</p><div class="actions"><button data-cloud="login">Sign in</button><button data-cloud="upload">Upload local save</button><button data-cloud="restore">Restore cloud save</button><button data-cloud="logout">Sign out</button></div>':
  '<p>This build saves progress on this browser. Cloud saves become available when the project owner supplies a Firebase Web App configuration.</p>');
}
async function cloudAction(action){
 const status=$('cloud-status');
 const buttons=[...$('dialog-body').querySelectorAll('[data-cloud]')];
 buttons.forEach(button=>button.disabled=true);
 try{
   const {auth,db,authentication,firestore}=await getCloud();
   if(action==='login'){
     await auth.signInWithPopup(authentication,new auth.GoogleAuthProvider());
     status.textContent='Signed in. You can upload or restore a save.';
     return;
   }
   if(action==='logout'){await auth.signOut(authentication);status.textContent='Signed out.';return;}
   const user=authentication.currentUser;
   if(!user){status.textContent='Sign in first.';return;}
   const ref=db.doc(firestore,'players',user.uid,'saves','main');
   if(action==='upload'){
     if(!confirm('Replace your cloud save with the progress on this browser?'))return;
     await db.setDoc(ref,{schema:2,payload:JSON.stringify(profile),updatedAt:db.serverTimestamp()});
     status.textContent='Cloud save uploaded.';
   }
   if(action==='restore'){
     const snapshot=await db.getDocFromServer(ref);
     if(!snapshot.exists()){status.textContent='No cloud save is available.';return;}
     const restored=upgradeProfile(JSON.parse(snapshot.data().payload));
     if(!validProfile(restored))throw new Error('This cloud save uses an incompatible format.');
     if(!confirm('Replace progress on this browser with your cloud save?'))return;
     profile=restored;save();$('reference').close();go('home');
     status.textContent='Cloud save restored.';
   }
 }catch(error){status.textContent=error.message||'Cloud save unavailable.';}
 finally{buttons.forEach(button=>button.disabled=false);}
}
document.addEventListener('click',event=>{
 const action=event.target.closest('[data-cloud]')?.dataset.cloud;
 if(action)void cloudAction(action);
});
