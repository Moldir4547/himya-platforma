import {createStore} from './store.js';
import {learningBridgeView,bindLearningBridge} from './learning-bridge.js';

// Mount the interactive 15-lesson bridge inside the real application route.
// app.js renders the page from the content catalogue; this small adapter keeps
// that route connected without replacing the existing catalogue or materials.
export function mountLearningBridgeOnPage(root,store=createStore()){
 if(!root)return null;
 const bound=new WeakSet();
 const mount=()=>{
  const pageHead=root.querySelector('.page-head.bridge');
  if(!pageHead||root.querySelector('.cb-learning-bridge'))return;
  pageHead.insertAdjacentHTML('afterend',learningBridgeView());
  const host=root.querySelector('.cb-learning-bridge');
  if(!host)return;
  Promise.resolve(store.currentUser()).then(user=>{
   if(root.contains(host)&&!bound.has(host)){
    bindLearningBridge(root,{user:user||null});
    bound.add(host);
   }
  }).catch(()=>{
   if(root.contains(host)&&!bound.has(host)){
    bindLearningBridge(root,{user:null});
    bound.add(host);
   }
  });
 };
 mount();
 if(typeof MutationObserver==='undefined')return null;
 const observer=new MutationObserver(mount);
 observer.observe(root,{childList:true,subtree:true});
 return observer;
}

if(typeof document!=='undefined'){
 const root=document.querySelector('#app');
 if(root)mountLearningBridgeOnPage(root);
}
