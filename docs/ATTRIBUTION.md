# MOTHERLY — Attribution & Acknowledgements

This document acknowledges the external tools, AI systems, clinical references, software libraries, and other resources used in the development of MOTHERLY.

We believe transparent attribution is essential for responsible AI development, particularly in healthcare-related applications.

## 1. AI Development Tools

AI-assisted development tools were used during the development process for implementation support, debugging, code suggestions, and documentation.

| Tool | Purpose |
|---|---|
| Google Antigravity | AI-assisted development, code generation, implementation support, and debugging |
| Visual Studio Code | Source-code editing and local development |
| ChatGPT by OpenAI | Project ideation, technical explanations, debugging guidance, and documentation assistance |

**AI model disclosure:** The exact model or models used through Google Antigravity should be identified from the development session history. Do not assume that the coding tool's name is the underlying model name.

AI-generated suggestions were reviewed and adapted during development. AI assistance does not constitute clinical validation.

## 2. Clinical References

MOTHERLY's deterministic clinical rules were designed with reference to maternal and newborn healthcare guidance, including:

- **World Health Organization (WHO):** WHO recommendations and guidance for maternal and newborn care.
- **WHO Pregnancy, Childbirth, Postpartum and Newborn Care (PCPNC):** Reference guidance used for relevant maternal-care workflows.
- **WHO Managing Complications in Pregnancy and Childbirth (MCPC):** Reference material for obstetric danger signs and emergency-care workflows.
- **Ministry of Health and Family Welfare (MoHFW), Government of India:** Relevant maternal-health guidance.
- **National Health Mission (NHM), India:** Relevant maternal-health and frontline-worker guidance.

The relevant source titles, sections, and references are also recorded alongside applicable clinical rules in the implementation.

These references are credited to their respective organizations. MOTHERLY is an independent hackathon prototype and is not endorsed by WHO, MoHFW, or NHM.

## 3. Dataset and Evaluation

- The benchmark dataset contains 30 manually authored synthetic maternal-care scenarios.
- Scenarios cover pregnancy, labour and delivery, and postpartum stages.
- Cases include present, denied, uncertain, and missing symptom information.
- Expected symptom extraction and referral actions were manually labelled for evaluation.
- No external patient dataset or real patient-identifiable information was intentionally used.

The benchmark dataset is a project-created synthetic evaluation resource. It is not a representative clinical dataset and has not been clinically validated.

Saved evaluation results are available in `docs/benchmark-results.json`.

## 4. Third-Party Software and Libraries

MOTHERLY uses open-source software and libraries for its frontend, backend, database, validation, testing, and visualization.

Major technologies include:

- React and TypeScript
- Vite
- Node.js and Express
- SQLite and Drizzle ORM
- Zod
- Recharts
- Tailwind CSS
- Lucide icons
- Vitest

These technologies and their respective dependencies remain the property of their original authors and maintainers.

For the complete dependency list and applicable licence information, refer to the root `package.json`, workspace package manifests, and the corresponding upstream project licence files.

## 5. Original Project Contributions

The following components were developed as part of the MOTHERLY project:

- Three-layer architecture separating symptom extraction, human confirmation, and deterministic clinical evaluation.
- Maternal danger-sign symptom catalogue and stage-aware clinical-rule integration.
- Multilingual fallback symptom extraction workflow.
- Referral coordination and referral lifecycle tracking.
- Handoff Guardian for referral completeness checks.
- Postnatal follow-up workflow.
- Synthetic benchmark scenarios, evaluation methodology, and Research Lab.

The project combines original implementation work with AI-assisted development and third-party open-source technologies.

## 6. Licensing and Disclaimer

MOTHERLY's repository is distributed under the MIT License, subject to the rights and licences of its third-party dependencies and referenced materials.

The MIT licence does not grant ownership of external clinical guidelines, AI models, datasets, or third-party software.

MOTHERLY is an early-stage hackathon prototype. It is not a clinically validated medical device, does not replace qualified healthcare professionals, and must not be used as the sole basis for clinical decisions.

All clinical references, external tools, and third-party technologies retain their respective ownership and licensing terms.