import {readFile} from 'node:fs/promises';
const config=JSON.parse(await readFile(new URL('../personal-storage.config.json',import.meta.url),'utf8'));
if(!/^[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(config.googleClientId)||!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(config.microsoftClientId)){
  throw Error('Configure the Google OAuth web client ID and Microsoft Entra SPA client ID for atollingo.com before deploying personal-storage sign-in. See PERSONAL_STORAGE.md. These are public IDs, not client secrets.');
}
