<!-- Copyright (c) 2026, Oracle and/or its affiliates. Licensed under the Universal Permissive License v 1.0. -->
# OCI Diagramming Toolkit

A clean-room, browser-first internal OCI architecture diagramming prototype. It has no build process, remote dependency, credentials, copied upstream application source, or deployment capability. Open `index.html` in a modern browser.

## Pattern-first workflow

Architects start from the **Pattern Library**, then tailor the resulting diagram to an implementation. Importing a pattern creates a complete independent copy: resource, connection, view, layout, and layer-order IDs are remapped, so there is no live inheritance back to the library. A confirmation protects an existing design from replacement.

The initial catalog includes:

- OCI Three-AD Network Foundation: tenancy, Region, three Availability Domain lanes, VCN, public/private subnets for each AD, gateways, route tables, and security list.
- Hybrid Migration Connectivity: adds on-premises, CPE, DRG, FastConnect primary and IPSec VPN fallback connectivity.
- Database@Azure and Database@Google Cloud: editable OCI foundation plus cross-cloud boundary/service.
- Database@AWS: conceptual and explicitly marked as requiring approved service-guidance review.

Every imported design carries `sourcePattern` provenance: library, pattern, version, and import timestamp. The provenance is informational only; every copied resource remains editable.

The catalog metadata preserves its reference sources: [Oracle Cloud Architecture Center](https://www.oracle.com/cloud/architecture-center/) and [OCI Landing Zone provisioning practices](https://docs.oracle.com/en/solutions/oci-best-practices/simplify-provisioning-oci-landing-zones1.html). The network foundation and hybrid pattern are intentionally grounded in those landing-zone concepts—hub-and-spoke expansion, VCN/subnet segmentation, security lists/NSGs, DRG, network firewall, VPN/FastConnect, and private endpoints—while still leaving the diagrammer free to add, remove, or adjust implementation detail.

## Model and semantic guardrails

Schema version 4 separates resources, topology connections, and per-view layouts/layer order. Version 2 and 3 downloads safely normalize to version 4. Resources support strict string-only, whitelisted `details` such as `cidr`, `availabilityDomain`, `routeRules`, `securityRules`, and `migrationPhase`; edit them as `key=value` lines in Properties.

Containment is semantic: tenancy contains Region/AD lanes/VCNs; VCN contains subnets and network controls; subnets contain workloads; CPE belongs to on-premises; and Database@Azure/Google/AWS services belong to their respective cloud boundaries. Topology remains separate through connectivity, DRG attachment, FastConnect, and IPSec VPN links.

The palette includes tenancy/AD primitives, routing and security elements, hybrid objects, cloud boundaries, Database@ services, and generic applications, alongside the original OCI workload choices. Layering, multiple independent views, local JSON import/export, and SVG export remain available.

## Graphics status

Every nonconceptual OCI resource type currently used by the palette or pattern catalog renders an Oracle v24.2 draw.io vector locally in both the palette and SVG canvas (25 active types). This includes private endpoints, OKE node pools, Functions, Object Storage, Vault, NSGs, Network Firewall, and Cloud Guard, in addition to VCN/subnet, routing, gateways, hybrid connectivity, compute, databases, load balancers, and WAF. The browser only uses embedded SVG data URIs; it makes no runtime fetches or calls to draw.io.

Tenancy, Region/Availability Domain, on-premises and external-cloud boundaries, Database@Azure/Google Cloud/AWS offers, and generic application components are intentionally conceptual representations. The published v24.2 library has no dedicated Node Pool stencil, so the Node Pool uses the official Container Engine for Kubernetes icon as a documented closest-semantic mapping; `manifest.json` records that qualification. All other active OCI mappings are direct library-title matches.

## Verification

Run from this directory:

```sh
node --check model.js
node --check patterns.js
node --check app.js
node tests/model.test.js
node tests/official-icons.test.js
```

For browser-level critical-flow coverage, serve this directory locally and open `tests/browser-smoke.html`. It loads the real application in a same-origin test frame and checks all pattern imports, editable properties, Layers recovery, view creation, SVG serialization, and canvas dragging. JSON migration and round-trip coverage remains in the model suite. It has no runner or package dependency.

The application remains direct-file local-first: `index.html` can be opened from disk in a current Chrome, Edge, Firefox, or Safari release. A static internal web server is supported for repeatable browser testing and controlled distribution, but it must serve only the toolkit's static files over HTTPS in production. The app makes no runtime network calls, stores no credentials, and keeps designs in memory until the architect explicitly downloads JSON or SVG.

See [ARCHITECTURE.md](ARCHITECTURE.md) for the document contract, source/asset provenance, product boundaries, and the intended advisory conformance model. The repository-level [notes.md](../notes.md) records the upcoming work, ownership decisions, and Cloud Architect pilot criteria.

## Official OCI draw.io asset provenance

The toolkit keeps a deliberately small, traceable subset of Oracle's official OCI draw.io library under `assets/official-oci/`. The source is the [OCI Architecture Diagram Toolkits page](https://docs.oracle.com/en-us/iaas/Content/General/Reference/graphicsfordiagrams.htm) and its draw.io download. `manifest.json` records the archive SHA-256, archive date/version, source URL, library entry, and every selected resource mapping.

Regenerate those derived assets from the approved archive with Node (no package installation or runtime network request):

```sh
node scripts/extract-official-oci-icons.js /path/to/OCI-Style-Guide-for-Drawio.zip
```

The extraction retains decoded official draw.io XML as provenance and produces `renderedSvgDataUri` for every selected mapping. Direct embedded SVG is retained verbatim; compressed draw.io stencils are converted into static SVG paths at extraction time. The browser contains no draw.io runtime and performs no icon download. `selectedMappings` records the exact v24.2 title, mapping kind, and any qualification; currently, only Node Pool needs a closest-semantic mapping because the library contains no dedicated Node Pool stencil. Tenancy, Region/AD, on-premises and external-cloud boundaries, Database@Azure/Google Cloud/AWS offers, and generic application components remain intentionally conceptual shapes.
