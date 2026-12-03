'use strict';
document.addEventListener('click',async event=>{
 const button=event.target.closest('button');
 if(!button)return;
 if(button.dataset.guideAction){for(const section of document.querySelectorAll('.guide-section'))section.open=button.dataset.guideAction==='expand';return;}
 if(!button.classList.contains('copy-prompt'))return;
 const code=button.closest('.prompt-box').querySelector('pre code');
 try{await navigator.clipboard.writeText(code.textContent);button.textContent='Copied';document.querySelector('#copy-status')?.replaceChildren('Copied to clipboard.');setTimeout(()=>{button.textContent='Copy';},1600);}
 catch{const selection=window.getSelection(),range=document.createRange();range.selectNodeContents(code);selection.removeAllRanges();selection.addRange(range);button.textContent='Selected';document.querySelector('#copy-status')?.replaceChildren('Clipboard unavailable. Text selected for manual copying.');}
});
