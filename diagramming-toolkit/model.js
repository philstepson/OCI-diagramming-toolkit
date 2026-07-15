/* Copyright (c) 2026, Oracle and/or its affiliates. Licensed under the Universal Permissive License v 1.0. */
/* Standalone implementation. No upstream source, icons, or data are used. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.DiagrammingModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, () => {
  const SCHEMA_VERSION = 4, LEGACY_SCHEMA_VERSION = 2;
  const TYPES = new Set(['tenancy','region','availability-domain','vcn','subnet','route-table','security-list','network-security-group','network-firewall','private-endpoint','cloud-guard','internet-gateway','nat-gateway','service-gateway','drg','load-balancer','compute','oke','node-pool','functions','application','autonomous-database','database-system','object-storage','vault','waf','on-premises','cpe','fastconnect','ipsec-vpn','azure-cloud','gcp-cloud','aws-cloud','database-at-azure','database-at-google-cloud','database-at-aws']);
  const ROOT_TYPES = new Set(['tenancy','drg','object-storage','vault','on-premises','azure-cloud','gcp-cloud','aws-cloud']);
  const CONTAINER_TYPES = new Set(['tenancy','region','availability-domain','vcn','subnet','on-premises','azure-cloud','gcp-cloud','aws-cloud']);
  const CONNECTION_TYPES = new Set(['connectivity','drg-attachment','fastconnect','ipsec-vpn']);
  const DETAIL_KEYS = new Set(['cidr','availabilityDomain','region','routeRules','securityRules','dnsLabel','serviceCidr','environment','owner','migrationPhase','serviceModel','redundancy','bandwidth','routing','security','description']);
  const id = /^[A-Za-z0-9][A-Za-z0-9._:-]*$/, own = (v,k) => Object.prototype.hasOwnProperty.call(v,k);
  const fail = m => { throw new Error(m); }, isObject = v => v && typeof v === 'object' && !Array.isArray(v);
  function validParentTypes(type) {
    if (type === 'region' || type === 'availability-domain' || type === 'vcn') return ['tenancy'];
    if (type === 'subnet') return ['vcn'];
    if (['route-table','security-list','network-security-group','network-firewall','private-endpoint','internet-gateway','nat-gateway','service-gateway'].includes(type)) return ['vcn','subnet'];
    if (type === 'cloud-guard') return ['tenancy'];
    if (type === 'cpe') return ['on-premises'];
    if (['fastconnect','ipsec-vpn'].includes(type)) return ['on-premises','vcn'];
    if (['database-at-azure'].includes(type)) return ['azure-cloud'];
    if (['database-at-google-cloud'].includes(type)) return ['gcp-cloud'];
    if (['database-at-aws'].includes(type)) return ['aws-cloud'];
    if (ROOT_TYPES.has(type)) return [];
    return ['vcn','subnet'];
  }
  const allowedParent = (type,parentType) => validParentTypes(type).includes(parentType);
  function validDetails(value, resourceId) {
    if (value === undefined) return;
    if (!isObject(value)) fail(`Resource "${resourceId}" has invalid details.`);
    Object.entries(value).forEach(([key, detail]) => {
      if (!DETAIL_KEYS.has(key) || typeof detail !== 'string') fail(`Resource "${resourceId}" has an unsupported or non-string detail "${key}".`);
    });
  }
  function validSourcePattern(value) {
    if (value === null || value === undefined) return;
    if (!isObject(value)) fail('sourcePattern must be null or an object.');
    for (const key of ['library','pattern','version','importedAt']) if (typeof value[key] !== 'string' || !value[key].trim()) fail(`sourcePattern.${key} must be a non-empty string.`);
    if (value.sourceUrls !== undefined && (!Array.isArray(value.sourceUrls) || value.sourceUrls.some(url => typeof url !== 'string' || !url.startsWith('https://')))) fail('sourcePattern.sourceUrls must contain HTTPS URLs.');
    if (value.sourceMetadata !== undefined) {
      if (!isObject(value.sourceMetadata)) fail('sourcePattern.sourceMetadata must be an object.');
      for (const key of ['officialPage','sourceUrl','artifact','lastReviewed']) if (typeof value.sourceMetadata[key] !== 'string' || !value.sourceMetadata[key].trim()) fail(`sourcePattern.sourceMetadata.${key} must be a non-empty string.`);
      if (!value.sourceMetadata.officialPage.startsWith('https://') || !value.sourceMetadata.sourceUrl.startsWith('https://')) fail('sourcePattern.sourceMetadata links must use HTTPS.');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value.sourceMetadata.lastReviewed)) fail('sourcePattern.sourceMetadata.lastReviewed must use YYYY-MM-DD.');
    }
  }
  function validate(input) {
    if (!isObject(input)) fail('The uploaded file must contain a design object.');
    if (![2,3,4].includes(input.schemaVersion)) fail('Unsupported schema version. This toolkit accepts schemaVersion 2, 3, or 4.');
    if (typeof input.name !== 'string' || !input.name.trim()) fail('Design name must be a non-empty string.');
    if (!Array.isArray(input.resources) || !Array.isArray(input.views) || !Array.isArray(input.connections)) fail('Design must include resources, connections, and views arrays.');
    if (!input.views.length) fail('Design must include at least one view.');
    if (input.schemaVersion === 4) validSourcePattern(input.sourcePattern);
    const ids = new Set();
    input.resources.forEach((item,index) => {
      if (!isObject(item)||typeof item.id !== 'string'||!id.test(item.id)||ids.has(item.id)) fail(`Resource ${index+1} has an invalid or duplicate id.`); ids.add(item.id);
      if (!TYPES.has(item.type)) fail(`Resource "${item.id}" has unsupported type "${item.type}".`);
      if (typeof item.name !== 'string') fail(`Resource "${item.id}" has an invalid name.`);
      if (item.parentId !== null && item.parentId !== undefined && (typeof item.parentId !== 'string'||!id.test(item.parentId))) fail(`Resource "${item.id}" has an invalid parent id.`);
      if (item.notes !== undefined && typeof item.notes !== 'string') fail(`Resource "${item.id}" has invalid notes.`); validDetails(item.details,item.id);
    });
    const byId = new Map(input.resources.map(x=>[x.id,x]));
    input.resources.forEach(item => {
      if (item.parentId) { const parent=byId.get(item.parentId); if (!parent) fail(`Resource "${item.id}" references missing parent "${item.parentId}".`); if (!allowedParent(item.type,parent.type)) fail(`Resource "${item.id}" (${item.type}) cannot be contained by ${parent.type}.`); }
      else if (!ROOT_TYPES.has(item.type)) fail(`Resource "${item.id}" (${item.type}) must be contained by a valid parent.`);
      const seen=new Set([item.id]); let current=item; while(current.parentId) { current=byId.get(current.parentId); if(seen.has(current.id)) fail(`Containment cycle detected at resource "${item.id}".`); seen.add(current.id); }
    });
    const connIds=new Set(); input.connections.forEach((item,index)=>{ if(!isObject(item)||typeof item.id!=='string'||!id.test(item.id)||ids.has(item.id)||connIds.has(item.id)) fail(`Connection ${index+1} has an invalid or duplicate id.`); connIds.add(item.id);ids.add(item.id);if(!CONNECTION_TYPES.has(item.type))fail(`Connection "${item.id}" has unsupported type.`);if(!byId.has(item.sourceId)||!byId.has(item.targetId)||item.sourceId===item.targetId)fail(`Connection "${item.id}" has invalid endpoints.`);if(item.type==='drg-attachment'&&!((byId.get(item.sourceId).type==='drg'&&byId.get(item.targetId).type==='vcn')||(byId.get(item.targetId).type==='drg'&&byId.get(item.sourceId).type==='vcn')))fail(`DRG attachment "${item.id}" must connect a DRG to a VCN.`);if(item.label!==undefined&&typeof item.label!=='string')fail(`Connection "${item.id}" has an invalid label.`); });
    const viewIds=new Set(); input.views.forEach((item,index)=>{if(!isObject(item)||typeof item.id!=='string'||!id.test(item.id)||ids.has(item.id)||viewIds.has(item.id))fail(`View ${index+1} has an invalid or duplicate id.`);viewIds.add(item.id);ids.add(item.id);if(typeof item.name!=='string'||!item.name.trim()||!isObject(item.layouts))fail(`View "${item.id}" is incomplete.`);Object.entries(item.layouts).forEach(([rid,p])=>{if(!byId.has(rid))fail(`View "${item.id}" has a layout for missing resource "${rid}".`);if(!isObject(p)||!Number.isFinite(p.x)||!Number.isFinite(p.y))fail(`View "${item.id}" has non-numeric coordinates for "${rid}".`);if(p.x<0||p.y<0)fail(`View "${item.id}" has negative coordinates for "${rid}".`);});if(input.schemaVersion>=3){if(!Array.isArray(item.resourceOrder))fail(`View "${item.id}" must include a resourceOrder array.`);const placed=Object.keys(item.layouts), ordered=new Set();item.resourceOrder.forEach(rid=>{if(typeof rid!=='string'||!byId.has(rid)||!own(item.layouts,rid)||ordered.has(rid))fail(`View "${item.id}" has an invalid resourceOrder.`);ordered.add(rid);});if(ordered.size!==placed.length)fail(`View "${item.id}" resourceOrder must include every placed resource exactly once.`);}});
    return true;
  }
  function defaultResourceOrder(resources,layouts) { return resources.filter(x=>own(layouts,x.id)).sort((a,b)=>Number(CONTAINER_TYPES.has(b.type))-Number(CONTAINER_TYPES.has(a.type))).map(x=>x.id); }
  function normalize(input) { validate(input); return {schemaVersion:4,name:input.name.trim(),sourcePattern:input.sourcePattern?{library:input.sourcePattern.library.trim(),pattern:input.sourcePattern.pattern.trim(),version:input.sourcePattern.version.trim(),importedAt:input.sourcePattern.importedAt.trim(),sourceUrls:[...(input.sourcePattern.sourceUrls||[])],sourceMetadata:input.sourcePattern.sourceMetadata?{...input.sourcePattern.sourceMetadata}:undefined}:null,resources:input.resources.map(x=>({id:x.id,type:x.type,name:x.name.trim()||x.type,parentId:x.parentId||null,notes:x.notes||'',details:x.details?Object.fromEntries(Object.entries(x.details).map(([k,v])=>[k,v.trim()])):{}})),connections:input.connections.map(x=>({id:x.id,type:x.type,sourceId:x.sourceId,targetId:x.targetId,label:x.label||''})),views:input.views.map(x=>({id:x.id,name:x.name.trim(),layouts:Object.fromEntries(Object.entries(x.layouts).map(([k,v])=>[k,{x:Math.round(v.x),y:Math.round(v.y)}])),resourceOrder:input.schemaVersion>=3?[...x.resourceOrder]:defaultResourceOrder(input.resources,x.layouts)}))}; }
  return {SCHEMA_VERSION,TYPES,CONNECTION_TYPES,ROOT_TYPES,CONTAINER_TYPES,DETAIL_KEYS,validParentTypes,allowedParent,validate,normalize,defaultResourceOrder};
});
