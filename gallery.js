"use strict";
const galleryViews=["front","back","side","detail"];
function validGalleryView(v){return galleryViews.includes(v)?v:"front";}
function galleryBoot(doc){const buttons=Array.from(doc.querySelectorAll("[data-gallery-view]"));const main=Array.from(doc.querySelectorAll("[data-gallery-main]"));const zoom=Array.from(doc.querySelectorAll("[data-gallery-zoom]"));if(!buttons.length)return;function set(v){v=validGalleryView(v);for(const b of buttons)b.setAttribute("aria-pressed",String(b.dataset.galleryView===v));for(const e of main)e.hidden=e.dataset.galleryMain!==v;for(const e of zoom)e.hidden=e.dataset.galleryZoom!==v;}buttons.forEach(b=>b.addEventListener("click",()=>set(b.dataset.galleryView)));set("front");}
if(typeof document!=="undefined")galleryBoot(document);
if(typeof module!=="undefined")module.exports={validGalleryView,galleryBoot};