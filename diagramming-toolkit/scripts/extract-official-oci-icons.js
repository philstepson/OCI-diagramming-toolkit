#!/usr/bin/env node
/* Extracts curated OCI draw.io cells using Node built-ins only. */
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto'),zlib=require('zlib');
const root=path.resolve(__dirname,'..'),archive=process.argv[2]||'/private/tmp/OCI-Style-Guide-for-Drawio.zip',entryName='OCI Style Guide for Drawio/OCI Library.xml';
const sourcePage='https://docs.oracle.com/en-us/iaas/Content/General/Reference/graphicsfordiagrams.htm';
// `sourceTitle` is the exact v24.2 library title.  Most are direct resource
// mappings; node pools have no separate stencil and intentionally use the OKE
// service icon with that qualification retained in the generated manifest.
const selected={
  vcn:'Physical - Grouping - VCN',subnet:'Physical - Grouping - Subnet','route-table':'Networking - Route Table','security-list':'Identity and Security - Security Lists','internet-gateway':'Networking - Internet Gateway','nat-gateway':'Networking - NAT Gateway','service-gateway':'Networking - Service Gateway',drg:'Networking - Dynamic Routing Gateway DRG',cpe:'Networking - Customer Premises Equipment CPE',fastconnect:'Physical - Special Connectors - FastConnect - Vertical','ipsec-vpn':'Physical - Special Connectors - Site-to-site-VPN - Vertical',compute:'Compute - Virtual Machine VM',application:'Logical - Components - OCI Component',oke:'Developer Services - Container Engine for Kubernetes','database-system':'Database - Database System',exadata:'Database - Exadata','autonomous-database':'Database - Autonomous DB','load-balancer':'Networking - Load Balancer',firewall:'Identity and Security - Firewall',waf:'Identity and Security - WAF',
  'private-endpoint':'Developer Services - Private Endpoint IP',
  'node-pool':{sourceTitle:'Developer Services - Container Engine for Kubernetes',mappingKind:'closest-semantic',rationale:'The v24.2 OCI library has no separate Node Pool stencil. The official Container Engine for Kubernetes service icon is the closest OCI-specific representation and is not presented as a direct Node Pool icon.'},
  functions:'Compute - Functions',
  'object-storage':'Storage - Object Storage',
  vault:'Identity and Security - Vault',
  'network-security-group':'Identity and Security - NSG',
  'network-firewall':'Identity and Security - Firewall',
  'cloud-guard':'Identity and Security - Cloud Guard'
};
function zipEntry(bytes,wanted){for(let p=0;p+30<=bytes.length&&bytes.readUInt32LE(p)===0x04034b50;){const method=bytes.readUInt16LE(p+8),size=bytes.readUInt32LE(p+18),nameLength=bytes.readUInt16LE(p+26),extraLength=bytes.readUInt16LE(p+28),name=bytes.subarray(p+30,p+30+nameLength).toString(),start=p+30+nameLength+extraLength,data=bytes.subarray(start,start+size);if(name===wanted)return method===0?data:method===8?zlib.inflateRawSync(data):(()=>{throw new Error(`Unsupported ZIP compression ${method}.`)})();p=start+size;}throw new Error(`Archive does not contain ${wanted}.`)}
function decode(cell){return decodeURIComponent(zlib.inflateRawSync(Buffer.from(cell.xml,'base64')).toString('utf8'));}
function svgDataUri(xml){const match=xml.match(/image=data:image\/svg\+xml,([^;\"]+)/);if(!match)return null;const payload=match[1];return /^[A-Za-z0-9+/]+={0,2}$/.test(payload)?`data:image/svg+xml;base64,${payload}`:`data:image/svg+xml,${payload}`;}
function attributes(text=''){return Object.fromEntries([...text.matchAll(/([\w-]+)="([^"]*)"/g)].map(([,key,value])=>[key,value]));}
function styleMap(style=''){return Object.fromEntries(style.split(';').map(part=>part.split('=')).filter(([key,value])=>key&&value!==undefined));}
function geometry(body=''){const match=body.match(/<mxGeometry\b([^>]*?)(?:\/>|>)/);return attributes(match?.[1]||'');}
function drawioCells(xml){return [...xml.matchAll(/<mxCell\b([^>]*?)(?:\/>|>([\s\S]*?)<\/mxCell>)/g)].map(([,raw,body])=>({attrs:attributes(raw),body:body||''}));}
function stencilSvg(stencil,cell,box){
  const shape=decodeURIComponent(zlib.inflateRawSync(Buffer.from(stencil,'base64')).toString('utf8'));
  const foreground=shape.match(/<foreground>([\s\S]*?)<\/foreground>/)?.[1]||'';
  const style=styleMap(cell.attrs.style),geo=geometry(cell.body),x=Number(geo.x||0),y=Number(geo.y||0),w=Number(geo.width||box.w),h=Number(geo.height||box.h);
  const sx=w/100,sy=h/100,fill=style.fillColor||'none',stroke=style.strokeColor||'#312D2A',strokeWidth=Number(style.strokeWidth||1);
  let output='',path='',paint='fillstroke';
  const point=(name,source)=>Number(source[name]||0);
  const flush=mode=>{if(!path)return;const fillValue=mode==='stroke'?'none':fill;const strokeValue=mode==='fill'?'none':stroke;output+=`<path d="${path}" fill="${fillValue}" stroke="${strokeValue}" stroke-width="${strokeWidth}" vector-effect="non-scaling-stroke"/>`;path='';};
  for(const [,name,raw] of foreground.matchAll(/<([\w-]+)\b([^>]*?)(?:\/>|>)/g)){
    const a=attributes(raw),px=n=>x+point(n,a)*sx,py=n=>y+point(n,a)*sy;
    if(name==='path'){flush(paint);paint='fillstroke';continue;}
    if(name==='move')path+=`M ${px('x')} ${py('y')} `;
    else if(name==='line')path+=`L ${px('x')} ${py('y')} `;
    else if(name==='curve')path+=`C ${px('x1')} ${py('y1')} ${px('x2')} ${py('y2')} ${px('x3')} ${py('y3')} `;
    else if(name==='quad')path+=`Q ${px('x1')} ${py('y1')} ${px('x2')} ${py('y2')} `;
    else if(name==='close')path+='Z ';
    else if(name==='fill'||name==='stroke'||name==='fillstroke'){paint=name;flush(name);}
    else if(name==='rect'||name==='roundrect'||name==='ellipse'){flush(paint);const rx=name==='roundrect'?Math.min(Number(a.arcsize||10)*sx,Number(a.arcsize||10)*sy):0;const tag=name==='ellipse'?'ellipse':'rect';if(tag==='ellipse')output+=`<ellipse cx="${x+(point('x',a)+point('w',a)/2)*sx}" cy="${y+(point('y',a)+point('h',a)/2)*sy}" rx="${point('w',a)*sx/2}" ry="${point('h',a)*sy/2}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"/>`;else output+=`<rect x="${px('x')}" y="${py('y')}" width="${point('w',a)*sx}" height="${point('h',a)*sy}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"/>`;}
  }
  flush(paint);return output;
}
function renderedSvgDataUri(xml){
  const cells=drawioCells(xml),root=cells.find(cell=>cell.attrs.parent==='1'&&cell.attrs.vertex==='1'),rootGeo=geometry(root?.body),box={w:Number(rootGeo.width||100),h:Number(rootGeo.height||100)};
  let body='';
  for(const cell of cells){const stencil=cell.attrs.style?.match(/shape=stencil\(([^)]+)\)/)?.[1];if(stencil)body+=stencilSvg(stencil,cell,box);}
  // OCI Component is a native draw.io rounded rectangle rather than a stencil.
  if(!body&&root){const style=styleMap(root.attrs.style),geo=geometry(root.body);body=`<rect x="0" y="0" width="${Number(geo.width||box.w)}" height="${Number(geo.height||box.h)}" rx="8" fill="${style.fillColor||'#FCFBFA'}" stroke="${style.strokeColor||'#312D2A'}" stroke-width="1.5"/>`;box.w=Number(geo.width||box.w);box.h=Number(geo.height||box.h);}
  if(!body)return null;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${box.w} ${box.h}" role="img">${body}</svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}
const bytes=fs.readFileSync(archive),library=zipEntry(bytes,entryName).toString('utf8'),cells=JSON.parse(library.replace(/^<mxlibrary>|<\/mxlibrary>$/g,'')),assets={},mappingMetadata={};
for(const [type,choice] of Object.entries(selected)){const mapping=typeof choice==='string'?{sourceTitle:choice,mappingKind:'direct-exact'}:choice,title=mapping.sourceTitle,cell=cells.find(item=>item.title===title);if(!cell)throw new Error(`Official library entry not found: ${title}`);const drawioXml=decode(cell),embedded=svgDataUri(drawioXml),rendered=renderedSvgDataUri(drawioXml);assets[type]={sourceTitle:title,drawioXml,svgDataUri:embedded,renderedSvgDataUri:embedded||rendered};mappingMetadata[type]={sourceTitle:title,mappingKind:mapping.mappingKind||'direct-exact',...(mapping.rationale?{rationale:mapping.rationale}:{})};if(!assets[type].renderedSvgDataUri)throw new Error(`Could not render official OCI asset: ${type}`);}
const manifest={sourcePage,downloadUrl:sourcePage,archiveFile:path.basename(archive),archiveSha256:crypto.createHash('sha256').update(bytes).digest('hex'),archiveDate:new Date(fs.statSync(archive).mtimeMs).toISOString(),archiveContentsVersion:'OCI Architecture Diagram Toolkit v24.2 (archive entry)',libraryEntry:entryName,selectedMappings:mappingMetadata,rendering:'All selected mappings embed an offline SVG data URI. Direct SVG source is retained when available; draw.io stencils are converted at extraction time.',generatedBy:'scripts/extract-official-oci-icons.js (Node built-ins only)'};
const output=path.join(root,'assets','official-oci');fs.mkdirSync(output,{recursive:true});fs.writeFileSync(path.join(output,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');fs.writeFileSync(path.join(output,'official-icons.js'),`/* Generated; run scripts/extract-official-oci-icons.js. */\nwindow.OfficialOciIcons=${JSON.stringify(assets)};\n`);console.log(`Extracted ${Object.keys(assets).length} official OCI draw.io entries.`);
