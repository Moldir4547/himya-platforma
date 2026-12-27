import {createStore} from './store.js';
import {bindLearningBridge,learningBridgeView} from './learning-bridge.js';

const app=document.querySelector('#app');
if(app){
 let mounted=false;
 const mount=async()=>{
  const head=app.querySelector('.page-head.bridge');
  if(!head||app.querySelector('.cb-learning-bridge'))return;
  head.insertAdjacentHTML('afterend',learningBridgeView());
  const store=createStore();
  let user=null;
  try{user=await store.currentUser();}catch{}
  const host=app.querySelector('.cb-learning-bridge');
  if(host)bindLearningBridge(app,{user:user||null});
  mounted=true;
 };
 const observer=new MutationObserver(()=>{if(!mounted)mount();});
 observer.observe(app,{childList:true,subtree:true});
 mount();
}
