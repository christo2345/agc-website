src=open('../wix/clientFlowApi.js').read()
src=src.replace("import { response } from 'wix-http-functions';","import { response } from './wixhttp.mock.mjs';").replace("from 'backend/clientFlowSession';","from './sess.mock.mjs';")
open('api.mjs','w').write(src)
