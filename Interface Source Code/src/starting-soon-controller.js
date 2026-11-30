(() => {
 const el=id=>document.getElementById(id), status=message=>el('startingStatus').textContent=message;
 let logo='', ready=false;
 const settings=()=>({school:el('startingSchool').value,primary:el('startingPrimary').value,secondary:el('startingSecondary').value,logo});
 function preview(){const frame=el('startingPreviewFrame');if(frame.contentWindow)frame.contentWindow.postMessage({type:'starting-soon-preview',settings:settings()},location.origin)}
 async function load(){const response=await fetch('/api/starting-soon',{cache:'no-store'});if(!response.ok)throw Error('Starting Soon settings unavailable');const value=await response.json();el('startingSchool').value=value.school;el('startingPrimary').value=value.primary;el('startingSecondary').value=value.secondary;logo=value.logo;ready=true;status('Ready');preview()}
 el('startingPreviewFrame').addEventListener('load',preview);
 for(const id of ['startingSchool','startingPrimary','startingSecondary'])el(id).addEventListener('input',()=>{status('Unpublished changes');preview()});
 el('startingPreview').onclick=()=>{const box=el('startingPreviewBox');box.hidden=!box.hidden;if(!box.hidden&&!el('startingPreviewFrame').src)el('startingPreviewFrame').src='/overlay/starting-soon?preview=1';el('startingPreview').textContent=box.hidden?'Show preview':'Hide preview';preview()};
 el('startingRemoveLogo').onclick=()=>{logo='';el('startingLogo').value='';status('Unpublished changes');preview()};
 el('startingLogo').onchange=async event=>{const file=event.target.files[0];if(!file)return;if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>10000000){status('Choose a PNG, JPG, or WebP image under 10 MB');event.target.value='';return}try{const bitmap=await createImageBitmap(file),scale=Math.min(1,800/Math.max(bitmap.width,bitmap.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();const result=canvas.toDataURL('image/png');if(result.length>1400000)throw Error('Logo is too detailed; try a smaller image');logo=result;status('Unpublished changes');preview()}catch(error){status(error.message||'Could not open that image');event.target.value=''}};
 el('startingPublish').onclick=async()=>{if(!ready)return;const button=el('startingPublish');button.disabled=true;try{const response=await fetch('/api/starting-soon',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(settings())});const result=await response.json();if(!response.ok)throw Error(result.error||'Could not publish');status('Published to OBS')}catch(error){status(error.message)}finally{button.disabled=false}};
 el('startingCopyUrl').onclick=async()=>{const url=location.origin+'/overlay/starting-soon';try{await navigator.clipboard.writeText(url);status('OBS URL copied')}catch{status(url)}};
 load().catch(error=>status(error.message));
})();

