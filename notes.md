<!-- Copyright (c) 2026, Oracle and/or its affiliates. Licensed under the Universal Permissive License v 1.0. -->
# Diagramming Toolkit notes and forward plan

## Current state — 2026-07-14

The repository contains a new, untracked `diagramming-toolkit/` browser prototype. It is local-first and has no build dependency, OCI credential handling, remote runtime fetches, or deployment operations.

Completed capabilities:

- Editable OCI resource canvas with drag/drop, containers, topology edges, details/annotations, multiple views, and per-view layer order.
- Layers panel and front/back controls so obscured resources can be recovered and reordered.
- JSON design import/export and SVG export.
- Pattern-first workflow with independent editable imports and source provenance.
- OCI Three-AD foundation, hybrid migration, private OKE, and Database@Azure/GCP/AWS patterns.
- Local official Oracle OCI draw.io vector assets for every nonconceptual active OCI palette/model type.
- Schema/model and official-icon test coverage.

Important decisions:

- Keep `ocd/` and `okitclassic/` unchanged as transition references; do not delete them before proven replacement parity.
- Keep the new toolkit clean-room. Do not copy files with GPL headers from the legacy modern implementation without an explicit licensing decision.
- Treat Architecture Center material as a sourced reference. Curated semantic patterns are editable copies, not live synchronized external diagrams.
- Treat Database@AWS as conceptual/review-required until an approved Oracle source pattern and service representation are identified.
- Keep guardrails advisory. Architects must be able to document intentional deviations.

## Priority 0 — validate the current prototype

- [x] Run a modern-browser smoke test using a local static server or direct file opening.
  - Import all six patterns.
  - Edit implementation details and annotations.
  - Test drag/drop, valid reparenting, view switching, layer recovery, JSON round-trip, and SVG export.
  - Check keyboard navigation and focus states.
- [x] Add browser-level automated tests for the above critical flows.
- [x] Decide whether the app will remain direct-file local-first or be served as a static internal web site. Record the supported browser/security model.
- [ ] Stage, review, commit, and push `diagramming-toolkit/` once the browser smoke test passes.

## Priority 1 — Architecture Center import and conformance

- [ ] Create an **Architecture Center Import** catalog.
  - Store exact Oracle source URL, title, source type, artifact/revision, and access date.
  - Import a published diagram first as a locked reference overlay/background where permitted.
  - Offer a curated native editable equivalent when one exists.
  - Do not claim automated semantic conversion for image/PDF-only diagrams.
- [ ] Add pattern conformance and exception tracking.
  - Define expected topology and controls per curated pattern.
  - Report missing or divergent elements as advisory findings.
  - Allow an architect to record exception rationale, owner, and review status.
  - Export a concise conformance/exceptions summary with the diagram.
- [ ] Expand curated patterns from Architecture Center and approved Landing Zone sources.
  - Core/Operating Entities Landing Zone variants.
  - Application workload and migration reference architectures.
  - Approved Database@ patterns as source material becomes available.

## Priority 2 — diagramming experience

- [ ] Add grouped annotations: callouts, text blocks, legends, decision/risk markers, and implementation notes.
- [ ] Add reusable customer/project metadata: customer, engagement, region, owners, confidentiality, status, and review date.
- [ ] Add presentation controls: alignment, distribution, snapping, grouping, container auto-resize, and print-friendly page sizing.
- [ ] Add richer connection labels, directional flows, protocol/port notes, and distinct control-plane/data-plane styles.
- [ ] Add an approved internal pattern-variant workflow: save a customer-neutral variant with owner, review cadence, and provenance.

## Priority 3 — import, export, and integrations

- [ ] Add Terraform import as a separate, validated adapter; do not make generated/imported Terraform a deployment promise.
- [ ] Add a server-side or desktop-only, read-only OCI discovery adapter. Keep tenancy credentials out of a browser-only client.
- [ ] Add Markdown and review-report export; consider Excel/BOM only after the architecture data contract is stable.
- [ ] Evaluate Electron packaging only if native file integration/offline distribution materially improves the architect workflow.
- [ ] Evaluate controlled collaboration and shared pattern governance after the local workflow is validated.

## Asset governance

- [ ] Establish an owner and refresh cadence for the official OCI draw.io archive.
- [ ] Replace archive modification-time provenance with a stable publisher release identifier when one is available.
- [ ] Review the current official-asset mappings whenever Oracle publishes a new toolkit; preserve the archive checksum and mapping rationale.
- [ ] Confirm the intended internal reuse and branding guidance with the appropriate Oracle design/brand owner before broad rollout.

## Definition of ready for a Cloud Architect pilot

1. Browser smoke test and browser-level critical-flow automation pass.
2. Initial patterns have named owners and source/provenance review dates.
3. The Architecture Center reference-overlay policy is agreed.
4. Conformance findings are advisory and exception reasons are exportable.
5. The toolkit directory is reviewed, committed, and available through the agreed internal distribution channel.
