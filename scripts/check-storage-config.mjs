import {readFile} from 'node:fs/promises';
const config=JSON.parse(await readFile(new URL('../personal-storage.config.json',import.meta.url),'utf8'));
if(!/^[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(config.googleClientId)){
  throw Error('Configure the Google OAuth web client ID for atollingo.com before deploying personal-storage sign-in. See PERSONAL_STORAGE.md. This is a public ID, not a client secret.');
}
if(config.microsoftClientId)throw Error('This release is Google-only. Leave Microsoft disabled until its registration is available.');
