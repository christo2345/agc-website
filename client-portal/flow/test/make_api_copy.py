import re
src=open('../wix/clientFlowApi.js').read()
src=src.replace("import { response } from 'wix-http-functions';","import { response } from './wixhttp.mock.mjs';").replace("from 'backend/clientFlowSession';","from './sess.mock.mjs';")
src=re.sub(r"^import \{ clientFlowLookup.*$","const clientFlowLookup=0;",src,flags=re.M)
src=src.replace("import { getSecret } from 'wix-secrets-backend';","const getSecret=async()=>'';")
src=src.replace("import { fetch } from 'wix-fetch';","const fetch=(...a)=>globalThis.fetch(...a);")  # Dec 25 2026 (P3): the phone page (Dec 22) added wix-fetch
src=re.sub(r"^import \{ creditInit, creditSubmit \}.*$","const creditInit=(...a)=>globalThis.CREDIT.init(...a), creditSubmit=(...a)=>globalThis.CREDIT.submit(...a);",src,flags=re.M)
open('api.mjs','w').write(src)
