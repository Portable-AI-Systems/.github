'use strict';
document.addEventListener('click',async event=>{
 const button=event.target.closest('button');
 if(!button||button.disabled)return;
 const direct=button.dataset.copyTarget;
 if(!direct&&!button.classList.contains('copy-prompt'))return;
 const code=direct?document.getElementById(direct):button.closest('.prompt-box')?.querySelector('pre code');
 if(!code)return;
 const label=button.textContent;
 try{await navigator.clipboard.writeText(code.textContent);button.textContent='Copied';document.querySelector('#copy-status')?.replaceChildren('Copied to clipboard.');setTimeout(()=>{button.textContent=label;},1600);}
 catch{code.hidden=false;const selection=window.getSelection(),range=document.createRange();range.selectNodeContents(code);selection.removeAllRanges();selection.addRange(range);document.querySelector('#copy-status')?.replaceChildren('Clipboard unavailable. Command selected for manual copying.');}
});
