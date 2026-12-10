#!/usr/bin/env python3
# stage-public.py <out-dir> — THE PUBLIC COPY (9 Dec 2026, the fable pass).
#   FOR HUMANS: the pages under beta/ carry their build notes as HTML comments (who asked for what, which file on his Mac, which
#   memory). Those notes are one half of a conversation and they STAY in the source. They were also being published, word for word,
#   in "view source" on ozhunga.com/beta/…. This makes the copy that gets deployed: the whole site as it is, with the HTML comments
#   taken out of beta/**/*.html only. push-live.sh and push-preview.sh deploy that copy. Nothing in this folder is changed.
#   FOR AI: comments are removed only OUTSIDE <script> and <style> (a "<!--" inside a script is code). Conditional comments are not
#   used here. The art rooms (A1…C3) are not touched: their comments are part of the piece.
import os, re, shutil, sys
src = os.path.dirname(os.path.abspath(__file__)); out = sys.argv[1]
SKIP = {'.git', '.wrangler', 'node_modules', '_parked'}
def ignore(d, names): return [n for n in names if n in SKIP or n == '.DS_Store']
if os.path.exists(out): shutil.rmtree(out)
shutil.copytree(src, out, ignore=ignore, symlinks=True)
keep = re.compile(r'(<script\b.*?</script>|<style\b.*?</style>)', re.S | re.I)
n_files = n_cut = 0
for dp, dn, fn in os.walk(os.path.join(out, 'beta')):
    for f in fn:
        if not f.endswith('.html'): continue
        p = os.path.join(dp, f); s = open(p, encoding='utf-8').read(); parts = keep.split(s); cut = 0
        for i in range(0, len(parts), 2):
            parts[i], k = re.subn(r'<!--.*?-->[ \t]*\n?', '', parts[i], flags=re.S); cut += k
        if cut: open(p, 'w', encoding='utf-8').write(''.join(parts)); n_files += 1; n_cut += cut
print(f'public copy at {out}: {n_cut} comment(s) out of {n_files} page(s) under beta/')
