/* Copyright (c) 2026, Oracle and/or its affiliates. Licensed under the Universal Permissive License v 1.0. */
'use strict';
const assert=require('assert'),fs=require('fs'),path=require('path'),vm=require('vm'),model=require('../model.js');
const root=path.resolve(__dirname,'..'),context={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,'assets/official-oci/official-icons.js'),'utf8'),context);
const icons=context.window.OfficialOciIcons,manifest=JSON.parse(fs.readFileSync(path.join(root,'assets/official-oci/manifest.json'),'utf8'));
const expected=Object.keys(manifest.selectedMappings);
assert.deepEqual(Object.keys(icons).sort(),expected.sort(),'every manifest mapping has an embedded asset');
expected.forEach(type=>{
  const icon=icons[type];
  const mapping=manifest.selectedMappings[type];
  assert.equal(icon.sourceTitle,mapping.sourceTitle,`${type} keeps its official source title`);
  assert.ok(['direct-exact','closest-semantic'].includes(mapping.mappingKind),`${type} records its mapping kind`);
  if(mapping.mappingKind==='closest-semantic') assert.match(mapping.rationale||'',/no separate|no .*stencil/i,`${type} documents why it uses a closest semantic icon`);
  assert.match(icon.renderedSvgDataUri||'',/^data:image\/svg\+xml(?:;base64)?,/i,`${type} has an offline SVG data URI`);
  const encoded=icon.renderedSvgDataUri.split(',')[1];
  const svg=icon.renderedSvgDataUri.includes(';base64,')?Buffer.from(encoded,'base64').toString('utf8'):decodeURIComponent(encoded);
  assert.match(svg,/<svg\b/i,`${type} SVG is renderable`);
  assert.ok(/<(path|rect|ellipse|g)\b/i.test(svg),`${type} SVG contains vector geometry`);
});
// All OCI services in the palette/model receive official vectors. Generic
// glyphs are reserved for conceptual grouping or external-offer representations.
const conceptualOrExternal=new Set(['tenancy','region','availability-domain','on-premises','azure-cloud','gcp-cloud','aws-cloud','database-at-azure','database-at-google-cloud','database-at-aws','application']);
const requiredOfficial=[...model.TYPES].filter(type=>!conceptualOrExternal.has(type));
requiredOfficial.forEach(type=>assert.ok(icons[type],`${type} must render with an official OCI vector`));
const genericFallback=[...model.TYPES].filter(type=>!icons[type]);
genericFallback.forEach(type=>assert.ok(conceptualOrExternal.has(type),`${type} may use a generic glyph only when it is conceptual or external`));
const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
assert.match(app,/renderedSvgDataUri/,'canvas and palette use converted official icons');
assert.doesNotMatch(app,/\bfetch\s*\(/,'icon rendering does not make runtime fetches');
assert.doesNotMatch(fs.readFileSync(path.join(root,'index.html'),'utf8'),/<script[^>]+src=["']https?:\/\//i,'the local document does not load remote scripts');
console.log('official-icons.test.js: all checks passed');
