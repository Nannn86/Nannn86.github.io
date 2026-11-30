const Works = (() => {
  const {items:sourceItems,categories}=window.WORK_CATALOG;
  const list=document.querySelector('#workList'), filters=document.querySelector('#workFilters');
  const detail=document.querySelector('#workDetail'), dialog=document.querySelector('#workLightbox');
  let selected='all';
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const has=value=>Array.isArray(value)?value.some(has):value&&typeof value==='object'?Object.values(value).some(has):Boolean(String(value??'').trim()&&!/^TBD$/i.test(String(value).trim()));
  const bilingual=(zh,en)=>has(zh)&&has(en)&&String(zh).trim()===String(en).trim()?`<span>${esc(zh)}</span>`:has(zh)&&!has(en)?`<span>${esc(zh)}</span>`:has(en)&&!has(zh)?`<span>${esc(en)}</span>`:`${has(zh)?`<span class="cn">${esc(zh)}</span>`:''}${has(en)?`<span class="en">${esc(en)}</span>`:''}`;
  const title=item=>bilingual(item.title.zh,item.title.en);
  const text=value=>typeof value==='object'?bilingual(value.zh,value.en):esc(value);
  const caption=value=>{const parts=String(value||'').split(/\s+\/\s+/);return parts.length>1?bilingual(parts.shift(),parts.join(' / ')):esc(value)};
  const displayCategory=item=>item.category==='live'?'performance':item.category;
  const category=item=>categories.find(c=>c[0]===displayCategory(item))||categories[0];
  const dateKey=value=>String(value||'').replace(/\D/g,'').padEnd(8,'0').slice(0,8);
  const items=[...sourceItems].filter(item=>item.visible!==false&&!item.draft).sort((a,b)=>dateKey(b.date).localeCompare(dateKey(a.date))||(Number(a.order)||0)-(Number(b.order)||0)||a.id.localeCompare(b.id));
  const number=item=>String(items.indexOf(item)+1).padStart(2,'0');
  const asset=value=>/^(https?:\/\/|(?:assets|media)\/)/i.test(value||'')?esc(value):'';
  const externalUrl=value=>/^https:\/\/[^\s]+$/i.test(value||'')?esc(value):'';
  const vimeoEmbedUrl=value=>/^https:\/\/player\.vimeo\.com\/video\/\d+(?:\?[^\s<>"']*)?$/i.test(value||'')?esc(value):'';
  const figure=(item,src=item.cover,label='',aspect='')=>{
    const ratio=/^(portrait|natural)$/.test(aspect)?` is-${aspect}`:'';
    return `<figure class="work-figure${ratio}"><button type="button" class="image-expand" data-zoom="${asset(src)}" aria-label="查看大图 / Enlarge image"><img src="${asset(src)}" alt="${esc(label||`${item.title.zh} / ${item.title.en}`)}" loading="lazy"><span aria-hidden="true">↗</span></button>${has(label)?`<figcaption>${caption(label)}</figcaption>`:''}</figure>`;
  };
  function renderList(){
    const available=categories.filter(([key])=>key==='all'||items.some(i=>displayCategory(i)===key));
    if(!available.some(([key])=>key===selected))selected='all';
    const visible=items.filter(i=>selected==='all'||displayCategory(i)===selected);
    filters.innerHTML=available.map(([key,en,zh])=>`<button type="button" data-work-filter="${key}" aria-pressed="${key===selected}"><span>${en}<small class="cn">${zh}</small></span><sup>${String(key==='all'?items.length:items.filter(i=>displayCategory(i)===key).length).padStart(2,'0')}</sup></button>`).join('');
    document.querySelector('#workCount').innerHTML=bilingual(`${visible.length} 件 / 共 ${items.length} 件`,`${visible.length} / ${items.length} WORKS`);
    list.innerHTML=visible.map(item=>{
      const cat=category(item);
      return `<article class="work-entry" id="entry-${esc(item.id)}"><a href="#works/${esc(item.id)}" class="work-entry-link"><div class="work-entry-copy"><span class="entry-number">${number(item)} <i>—</i></span><h2>${title(item)}</h2><p>${esc(cat[1])}<span class="cn">${esc(cat[2])}</span></p>${has(item.year)?`<small class="work-year">${esc(item.year)}</small>`:''}<span class="entry-open">VIEW WORK <span>↗</span></span></div><figure class="entry-cover"><img src="${asset(item.cover)}" alt="${esc(`${item.title.zh} / ${item.title.en}`)}" loading="lazy"><figcaption>SELECTED WORK <span>${number(item)}</span></figcaption><span class="cover-open" aria-hidden="true">↗</span></figure></a></article>`;
    }).join('')||`<p class="empty-works">${bilingual('这个类别暂时没有作品。','No works in this category yet.')}</p>`;
  }
  const metadataLabels={
    role:{zh:'参与角色',en:'ROLE'},materials:{zh:'材料',en:'MATERIALS'},dimensions:{zh:'尺寸',en:'DIMENSIONS'},
    tools:{zh:'工具',en:'TOOLS'},duration:{zh:'时长',en:'DURATION'},credits:{zh:'创作信息',en:'CREDITS'},
    format:{zh:'格式',en:'FORMAT'},year:{zh:'年份',en:'YEAR'}
  };
  const creditItem=line=>{const match=String(line).trim().match(/^([^:：]+)[:：]\s*(.+)$/);return match?`<li><span>${esc(match[1])}</span><strong>${esc(match[2])}</strong></li>`:`<li><strong>${esc(line)}</strong></li>`};
  const creditGroup=(value,languageClass='')=>{const lines=String(value||'').split(/[；;]/).map(v=>v.trim()).filter(Boolean);return lines.length?`<ul class="credit-list${languageClass?` ${languageClass}`:''}">${lines.map(creditItem).join('')}</ul>`:''};
  const credits=value=>{if(!value||typeof value!=='object')return creditGroup(value);const zh=has(value.zh),en=has(value.en);if(zh&&en&&String(value.zh).trim()===String(value.en).trim())return creditGroup(value.zh);if(zh&&en)return `${creditGroup(value.zh,'cn')}${creditGroup(value.en,'en')}`;return creditGroup(zh?value.zh:value.en)};
  const field=(key,value)=>has(value)?`<div class="metadata-field metadata-${key}"><dt>${text(metadataLabels[key])}</dt><dd>${key==='credits'?credits(value):text(value)}</dd></div>`:'';
  function media(item){
    const src=asset(item.media?.src);
    const cover=figure(item);
    const url=externalUrl(item.media?.url);
    const embed=vimeoEmbedUrl(item.media?.embed);
    if(embed&&item.media.type==='video'){
      const ratio=item.media.ratio==='8/5'?' is-8-5':'';
      const embedTitle=esc(item.title.en||item.title.zh||'Vimeo video');
      return `<figure class="work-figure work-video-embed${ratio}"><iframe src="${embed}" title="${embedTitle}" loading="lazy" allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe><figcaption>${title(item)} / VIDEO</figcaption></figure>`;
    }
    if(url&&item.media.type==='video')return `${cover}<a class="work-video-link" href="${url}" target="_blank" rel="noopener noreferrer"><span>WATCH FULL VIDEO</span><small class="cn">观看完整视频</small></a>`;
    if(src&&item.media.type==='video')return `<figure class="work-figure"><video controls playsinline preload="metadata" poster="${asset(item.cover)}" src="${src}"></video><figcaption>${title(item)} / VIDEO</figcaption></figure>`;
    if(src&&item.media.type==='audio')return `${cover}<audio controls preload="metadata" src="${src}" aria-label="${esc(item.title.zh)}"></audio>`;
    return cover;
  }
  function gallery(item){
    return (item.gallery||[]).filter(g=>asset(g.src)).map(g=>figure(item,g.src,g.caption,g.aspect)).join('');
  }
  function renderDetail(id){
    const item=items.find(i=>i.id===id);
    if(!item){detail.innerHTML=`<div class="work-missing"><p>WORK NOT FOUND</p><h1>${bilingual('暂时找不到这件作品','Work not found')}</h1><a href="#works">← ${bilingual('返回作品列表','Back to works')}</a></div>`;return}
    const cat=category(item), index=items.indexOf(item), next=items.length>1?items[(index+1)%items.length]:null;
    const fields=item.template==='installation'?[['materials',item.materials],['dimensions',item.dimensions],['role',item.role],['tools',item.tools],['duration',item.duration],['credits',item.credits]]:
      item.template==='music'||item.template==='video'?[['role',item.role],['duration',item.duration],['format',item.format],['tools',item.tools],['credits',item.credits]]:
      [['role',item.role],['tools',item.tools],['duration',item.duration],['credits',item.credits]];
    const sectionName=item.template==='music'?['LISTENING NOTE','聆听笔记']:item.template==='video'?['STATEMENT','创作阐述']:['CONCEPT','创作概念'];
    const processName=item.template==='music'?'SCORE / STRUCTURE':item.template==='video'?'SEQUENCE / TIMELINE':item.template==='installation'?'INTERACTION / EXPERIENCE':'PROCESS / DEVELOPMENT';
    const steps=(has(item.structure)?item.structure:item.process||[]).filter(step=>has(step.title)||has(step.text)||asset(step.src));
    const heroSecondary=asset(item.heroSecondary?.src)?`<div class="detail-hero-secondary">${figure(item,item.heroSecondary.src,item.heroSecondary.caption,item.heroSecondary.aspect)}</div>`:'';
    const images=gallery(item);
    const editorial=[has(item.statement)?`<section class="work-statement"><h2><span>01</span>${sectionName[0]} <small class="cn">${sectionName[1]}</small></h2><p>${text(item.statement)}</p></section>`:'',images?`<section class="detail-images"><h2><span>02</span>${item.template==='music'?'RELATED IMAGES':'DOCUMENTATION'} <small class="cn">图像记录</small></h2>${images}</section>`:''].filter(Boolean);
    const process=steps.length?`<section class="work-process"><h2><span>03</span>${processName}</h2><div class="process-grid${steps.length>3?' is-two-column':''}">${steps.map((step,i)=>`<article><small>${String(i+1).padStart(2,'0')}</small>${has(step.title)?`<h3>${text(step.title)}</h3>`:''}${has(step.text)?`<p>${text(step.text)}</p>`:''}${asset(step.src)?figure(item,step.src,'',step.aspect):''}</article>`).join('')}</div></section>`:'';
    const nextLink=next?`<a href="#works/${esc(next.id)}"><small>NEXT WORK / ${number(next)}</small><span>${title(next)} ↗</span></a>`:'';
    detail.innerHTML=`<div class="detail-top"><a class="quiet-link" href="#works">← ALL WORKS <span class="cn">返回作品</span></a><span>${number(item)} / ${String(items.length).padStart(2,'0')}</span></div>
      <header class="detail-heading"><div><p class="folio">${esc(cat[1])}<span class="cn"> / ${esc(cat[2])}</span></p><h1>${title(item)}</h1>${has(item.title.en)||has(item.year)?`<p class="detail-subtitle">${has(item.title.en)?`<span class="detail-translation cn">${esc(item.title.en)}</span>`:''}${has(item.year)?`<span class="detail-year">— ${esc(item.year)}</span>`:''}</p>`:''}</div></header>
      <div class="detail-hero"><div class="detail-hero-media">${media(item)}${heroSecondary}</div><dl class="work-metadata">${fields.map(([a,b])=>field(a,b)).join('')}${field('year',item.year)}</dl></div>
      ${editorial.length?`<div class="detail-editorial${editorial.length===1?' is-single':''}">${editorial.join('')}</div>`:''}
      ${process}
      <nav class="work-pagination" aria-label="作品导航"><a href="#works">← ${bilingual('作品目录','Works index')}</a>${nextLink}</nav>`;
  }
  filters.addEventListener('click',e=>{const button=e.target.closest('[data-work-filter]');if(!button)return;selected=button.dataset.workFilter;renderList();filters.querySelector(`[data-work-filter="${selected}"]`).focus({preventScroll:true})});
  detail.addEventListener('click',e=>{const button=e.target.closest('[data-zoom]');if(!button||!button.dataset.zoom)return;const image=button.querySelector('img'),caption=button.closest('figure').querySelector('figcaption');dialog.querySelector('img').src=button.dataset.zoom;dialog.querySelector('img').alt=image.alt;dialog.querySelector('p').textContent=caption?.textContent||image.alt;dialog.showModal()});
  dialog.querySelector('button').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  const stopMedia=()=>{detail.querySelectorAll('video,audio').forEach(m=>m.pause());detail.querySelectorAll('.work-video-embed iframe').forEach(frame=>{frame.src='about:blank'})};
  renderList();
  return {
    route(id){delete document.body.dataset.worksView;stopMedia();if(dialog.open)dialog.close();if(id)renderDetail(id);return id?'work-detail':'works'},
    leave(){delete document.body.dataset.worksView;stopMedia();if(dialog.open)dialog.close()}
  };
})();
