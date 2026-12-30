import re,sys,pathlib
R=pathlib.Path(__file__).resolve().parents[2]; js=(R/'tools/agc-select/agc-select.js').read_text().strip()
S='<script id="agc-select">\n'; blk=S+js+'\n</script>'
for f in sys.argv[1:]:
    p=R/f; h=p.read_text(encoding='utf-8')
    if S in h: a=h.index(S); b=h.index('</script>',a)+9; h=h[:a]+blk+h[b:]
    else: i=h.rindex('</body>'); h=h[:i]+blk+'\n'+h[i:]
    p.write_text(h,encoding='utf-8'); print('ok',f)
