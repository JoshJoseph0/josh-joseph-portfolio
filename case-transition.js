'use strict';
// Let native navigation and a restrained cross-document root fade do the work.
// Avoid a shared heading snapshot transforming across the new page's lead.
addEventListener('pageshow',()=>document.body.classList.remove('page-leaving'));
const settle=e=>{const t=e.viewTransition;if(t){t.ready?.catch(()=>{});t.finished?.catch(()=>{});t.updateCallbackDone?.catch(()=>{});}};
addEventListener('pageswap',settle);
addEventListener('pagereveal',settle);
