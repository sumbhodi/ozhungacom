// monaco-templates.js — the MONACO side of templates (mirror of tiptap-templates.js). a template is a
// ready-made thing the bot (open_template) or the user (a picker) drops into the sandbox WITHOUT generating
// it — "the bot just opens a file." templates are beans: they cost nothing, pushed to the sandbox as needed.
//
// two flavors:
//   · INLINE   { filename, data }      — a single self-contained file (string). editable + previewable.
//   · FOLDER   { filename, path }      — a multi-file app (the "dep template folder"): index.html + its
//                                        siblings/images. opened as a kind:'path' sandbox entry → the
//                                        preview loads it via file:// and resolves its own siblings.
// shape: { key, label, filename, ext, kind, ai (false = human-only, e.g. the trashy novella), data | path }.

// JAR DEMO — NO GAMES. snake / toto(v1) / jenga were dated and are paid-tier extras now; stripped 2026-06-29.
// the demo's monaco is a clean code editor: BYO files, the bot reads/writes/edits/previews. just homework.
// (the better, current games live in the paid totoII: the 🕹️ arcade + the monaco dropdown.)
window.MONACO_TEMPLATES = []
