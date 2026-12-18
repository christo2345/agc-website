import re
src=open('../wix/clientFlowApi.js').read()
src=src.replace("import { response } from 'wix-http-functions';","import { response } from './wixhttp.mock.mjs';").replace("from 'backend/clientFlowSession';","from './sess.mock.mjs';")
src=re.sub(r"^import \{ clientFlowLookup.*$","const clientFlowLookup=0;",src,flags=re.M)
src=src.replace("import { getSecret } from 'wix-secrets-backend';","const getSecret=async()=>'';")
open('api.mjs','w').write(src)
