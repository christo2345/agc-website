# usage: python3 -I compare_drafts.py <DRAFT LOG export.json>
import sys
import json,glob,re,html,difflib,collections
d=json.load(open(sys.argv[1])); R=d['records']
def g(r,k):
    v=r['cellValuesByFieldId'].get(k,'')
    return v['name'] if isinstance(v,dict) and 'name' in v else ('' if v is None else str(v))
def clean(s):
    s=re.sub(r'(?is)<(style|script|title)[^>]*>.*?</\1>','',s); s=re.sub(r'(?i)<br\s*/?>|</(p|div|tr|li|td|h\d)>','\n',s); s=re.sub(r'<[^>]+>','',s)
    s=html.unescape(s); s=re.sub(r'[\u200b\u200c\u200d\u034f\xad\ufeff]','',s)
    return [x for x in (re.sub(r'\s+',' ',l).strip() for l in s.split('\n')) if x]
print(len(R),collections.Counter((g(r,'fldcLyyv9rUqt9pSF')) for r in R))
for r in sorted(R,key=lambda r:g(r,'fldU5AstRLFdKuh6X')):
    st=g(r,'fldcLyyv9rUqt9pSF')
    a,b=clean(g(r,'fldYM8v8UuvWKgtT5')),clean(g(r,'fldHB85fpoqRzVscw'))
    print('\n##',g(r,'fldU5AstRLFdKuh6X')[:16],st,'|',g(r,'fldEa8CKL7pBnXvfX'),'>',g(r,'fldqONobCPME8YFBQ'),'|',g(r,'fldkTAm7JwxZdl5tK')[:110],'| len',len(a),len(b),'score',g(r,'fldx2zTqhTzAe8RM0'))
    if 'EDITED' in st or 'REWR' in st:
        A,B=set(a),set(b)
        for l in [x for x in a if x not in B][:14]: print('   -',l[:170])
        for l in [x for x in b if x not in A][:14]: print('   +',l[:170])
