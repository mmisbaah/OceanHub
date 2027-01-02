import {readFile,writeFile} from 'node:fs/promises';
const source=new URL('../node_modules/@azure/msal-browser/lib/redirect-bridge/msal-redirect-bridge.min.js',import.meta.url);
const destination=new URL('../public/storage-msal-bridge.js',import.meta.url);
const sdk=await readFile(source,'utf8');
await writeFile(destination,sdk+'\n;window.msalRedirectBridge.broadcastResponseToMainFrame();\n');
