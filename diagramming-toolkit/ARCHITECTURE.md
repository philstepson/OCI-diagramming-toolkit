<!-- Copyright (c) 2026, Oracle and/or its affiliates. Licensed under the Universal Permissive License v 1.0. -->
# Diagramming Toolkit architecture

## Purpose

OCI Diagramming Toolkit is a clean-room, browser-first internal prototype for Cloud Architects. It turns Oracle architecture guidance into editable customer-specific diagrams. It is deliberately not an OCI deployment client, tenancy-discovery client, or shared collaboration service.

The intended user journey is pattern-first:

1. Choose an Oracle-curated or internally curated architecture pattern.
2. Import an independent editable copy.
3. Tailor topology, implementation details, annotations, and views for the customer.
4. Record intentional deviations from the pattern as the basis for a future conformance review.
5. Save the local JSON design or export a view as SVG.

## Product boundaries

| In scope now | Explicitly deferred |
| --- | --- |
| Local browser editing, multiple views, layers, topology edges, notes/details, JSON and SVG export | OCI credentials, tenancy discovery, Resource Manager actions, deployment, or shared multi-user editing |
| Editable library patterns and source provenance | Automatic conversion of every Architecture Center visual into a semantic resource model |
| Offline Oracle OCI vector assets used by active OCI resource types | Electron packaging and server-side services |

The legacy `ocd/` and `okitclassic/` projects remain unchanged reference implementations during the transition. The new toolkit does not import their application code.

## Design document contract

The persisted design schema is version 4 and is validated by `model.js`.

```text
design
├─ schemaVersion
├─ name
├─ sourcePattern?            # provenance only; no live inheritance
├─ resources[]               # shared semantic resources and implementation details
├─ connections[]             # shared topology relations, independent of containment
└─ views[]
   ├─ layouts                # per-view positions and dimensions
   └─ resourceOrder          # per-view paint order, back to front
```

This split is intentional. A resource may appear in several views while each view retains its own layout and layer order. Moving a VCN behind its contents in a network view does not change its order in an executive view.

### Resource semantics

Containment models ownership or deployment placement. Topology connections model network or service relationships.

- Tenancy contains Regions, Availability Domain lanes, and VCNs.
- A VCN contains subnets and network controls.
- A subnet contains workloads.
- On-premises contains CPE.
- External cloud boundaries contain their Database@ service representations.
- Connections cover connectivity, DRG attachments, FastConnect, and IPSec VPN paths.

Availability Domains are visual tenancy children. A workload's AD placement is stored in its details rather than replacing subnet containment.

`details` holds strict string values such as CIDRs, availability-domain placement, routing/security notes, migration phase, and implementation annotations. It is intentionally lightweight so that an architect can document customer-specific facts without turning the browser prototype into a full CMDB.

## Pattern Library

`patterns.js` defines a versioned, curated catalog. It currently includes:

- OCI Three-AD Network Foundation
- Hybrid Migration Connectivity
- Private OKE Application Platform
- Database@Azure
- Database@Google Cloud
- Database@AWS, marked conceptual and requiring service-guidance review

Pattern import deep-clones the design and remaps every resource, connection, view, layout, and layer-order ID. Imported diagrams have no live link to the catalog, so an architect can freely modify them. `sourcePattern` and per-pattern `sourceMetadata` retain the origin, source URL, artifact, and review date for traceability.

## Oracle source material and graphics

Patterns are informed by the Oracle Architecture Center and OCI Landing Zone guidance. The landing-zone foundation is a design starting point, not a deployment guarantee.

- [Oracle Cloud Architecture Center](https://www.oracle.com/cloud/architecture-center/)
- [OCI Well-Architected Landing Zones](https://docs.oracle.com/en/solutions/oci-best-practices/simplify-provisioning-oci-landing-zones1.html)
- [OCI Architecture Diagram Toolkits](https://docs.oracle.com/en-us/iaas/Content/General/Reference/graphicsfordiagrams.htm)

The official OCI draw.io archive is transformed at build/preparation time by `scripts/extract-official-oci-icons.js`. It produces local static SVG data for the active OCI palette and records the archive checksum, source URL, mapping title, and mapping qualification in `assets/official-oci/manifest.json`.

Only true conceptual/external shapes use generic notation: tenancy, region/AD, on-premises, external-cloud boundaries, and Database@ offer concepts. Node Pool intentionally maps to the published Container Engine for Kubernetes icon because the v24.2 library does not have a dedicated Node Pool stencil; the manifest records this closest-semantic mapping.

## Files and responsibilities

| File | Responsibility |
| --- | --- |
| `index.html` | Application shell, controls, panels, and accessibility labels |
| `app.js` | Browser state, canvas rendering, interactions, import/export, palette, and pattern UI |
| `model.js` | Schema validation, migration, containment rules, layer-order rules, and model helpers |
| `patterns.js` | Versioned editable pattern catalog and safe pattern instantiation |
| `assets/official-oci/` | Generated official-asset manifest and local SVG/data mappings |
| `scripts/extract-official-oci-icons.js` | Reproducible official draw.io extraction and stencil-to-SVG conversion |
| `tests/model.test.js` | Schema, pattern, provenance, containment, import, and layout tests |
| `tests/official-icons.test.js` | Asset coverage, SVG validity, and no-runtime-network checks |
| `tests/browser-smoke.html` | Dependency-free browser checks against the rendered application |

## Best-practice direction

The next product layer is advisory conformance, not hard enforcement. A selected pattern should establish expected controls and topology. The toolkit should identify divergences, let an architect record a reason, and include the resulting conformance/exceptions summary in review output. It must never prevent an architect from documenting an intentional migration, regulatory, customer-standard, or regional exception.

## Validation and handoff

Run the local checks from `diagramming-toolkit/`:

```sh
node --check model.js
node --check patterns.js
node --check app.js
node tests/model.test.js
node tests/official-icons.test.js
```

For browser validation, serve this directory as static files and open `tests/browser-smoke.html`. It checks pattern import, editing, Layers recovery, view creation, SVG serialization, and dragging against the rendered app. JSON migration and round-trip coverage remains in the model suite. Manual review remains valuable for visual layout and keyboard focus states.

## Supported browser and security model

The supported local-first model is direct opening of `index.html` in a current Chrome, Edge, Firefox, or Safari release. Architects may also use an approved static internal web server for consistent distribution and testing. That server must use HTTPS and serve only the static toolkit assets; it does not receive designs, OCI credentials, or customer data. The application makes no runtime network requests and does not persist a design unless the architect explicitly downloads it as JSON or SVG.
