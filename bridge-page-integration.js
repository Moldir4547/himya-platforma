import {createStore} from './store.js';
import {bindLearningBridge,learningBridgeView} from './learning-bridge.js';

const app=document.querySelector('#app');
if(app){
 let mountedHost=null;
 let mounting=false;
 const mount=async()=>{
  const head=app.querySelector('.page-head.bridge');
  if(!head){
   mountedHost=null;
   mounting=false;
   return;
  }
  const existing=app.querySelector('.cb-learning-bridge');
  if(existing&&existing===mountedHost)return;
  if(mounting)return;
  mounting=true;
  if(!existing)head.insertAdjacentHTML('afterend',learningBridgeView());
  const host=app.querySelector('.cb-learning-bridge');
  if(!host){mounting=false;return;}
  const store=createStore();
  let user=null;
  try{user=await store.currentUser();}catch{}
  if(app.contains(host)){
   bindLearningBridge(app,{user:user||null});
   mountedHost=host;
  }
  mounting=false;
 };
 const observer=new MutationObserver(()=>{mount();});
 observer.observe(app,{childList:true,subtree:true});
 mount();
}
