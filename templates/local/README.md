# Local DS7 layer

This folder belongs to the project. The general DS7 documentation is linked from the installed package's release; keep only project-specific additions and differences here. Do not copy DS7 rules or documents into local project docs.

| Path | What goes there |
| --- | --- |
| `ds7/local/README.md` | This file: what the project keeps here. |
| `ds7/local/RECURRING-RULES.md` | Repeated owner rules the standard does not cover; link to the standard and write only the local addition. |
| `ds7/local/CUSTOM-LAYER.md` | Intentional differences from DS7 and the UI kit: identify the upstream rule, state the delta and why. It survives every update and is checked again after each one. |
| ds7/local/patches/ | Small, stable edits for legacy vendored installs. Write one with `npx ds7 patch <file>`; `ds7 update` reapplies it. When a patch stops applying, describe it in `CUSTOM-LAYER.md` instead, or update with `--no-patches`. |
| ds7/local/edited/ | Legacy update backups for edits no patch carries. Put the edit back as a patch or describe it in `CUSTOM-LAYER.md`, then delete the copy. |
| ds7/local/legacy-standard/ | Edited files preserved by `npx ds7 migrate`; review each and move only project-specific guidance into the local layer. |

Route agents here from the root `ALL.md` when the project has rules of its own.

General corrections to DS7 belong in DS7 itself. Use the versioned DS7 links in the root `ALL.md` as the upstream reference; do not mirror them elsewhere in the project.
