import config from '../../personal-storage.config.json' with {type:'json'};
import {GOOGLE_SCOPES,MICROSOFT_SCOPES} from './personalStorageProviders.js';

export const SESSION_KEY='atollingo_personal_storage_session_v1';
let microsoft=null,googleScript=null;
export function configuredProviders(){return {google:/^[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(config.googleClientId),microsoft:/^[a-f0-9-]{36}$/i.test(config.microsoftClientId)};}
export function readStorageSession(storage){
  try{const value=JSON.parse(storage.getItem(SESSION_KEY)||'null');
    return value&&['google','microsoft'].includes(value.provider)&&typeof value.id==='string'&&/^[A-Za-z0-9._:-]{1,256}$/.test(value.id)&&typeof value.email==='string'&&value.email.length<256&&typeof value.accessToken==='string'&&value.accessToken.length>0&&value.accessToken.length<20000&&Number.isFinite(value.expiresAt)?value:null;
  }catch{return null;}
}
async function loadGoogle(){
  if(window.google?.accounts?.oauth2)return;
  if(!googleScript)googleScript=new Promise((resolve,reject)=>{
    const script=document.createElement('script');script.src='https://accounts.google.com/gsi/client';script.async=true;script.onload=()=>resolve();script.onerror=()=>{googleScript=null;reject(Error('Google sign-in could not load. Check your connection.'));};document.head.appendChild(script);
  });
  await googleScript;
}
export async function prepareSignIn(provider){
  if(!configuredProviders()[provider])return;
  if(provider==='google')await loadGoogle();
  else if(!microsoft){
    const {PublicClientApplication}=await import('@azure/msal-browser');
    microsoft=new PublicClientApplication({auth:{clientId:config.microsoftClientId,authority:'https://login.microsoftonline.com/common',redirectUri:location.origin+'/storage-callback.html'},cache:{cacheLocation:'sessionStorage'}});
    await microsoft.initialize();
  }
}
export async function connectStorage(provider){
  if(!configuredProviders()[provider])throw Error('This provider is awaiting site-owner setup. Browser-saved worksheets are still available.');
  // prepareSignIn runs when the UI mounts so popups start from a user click.
  if(provider==='google'){
    if(!window.google?.accounts?.oauth2)throw Error('Google sign-in is still loading. Try again.');
    const token=await new Promise((resolve,reject)=>{
      const client=window.google.accounts.oauth2.initTokenClient({client_id:config.googleClientId,scope:GOOGLE_SCOPES,include_granted_scopes:false,
        callback:result=>result.error?reject(Error('Google sign-in was not completed.')):resolve(result),error_callback:()=>reject(Error('Google sign-in was closed or blocked. Allow the popup and try again.'))});
      client.requestAccessToken({prompt:'select_account'});
    });
    if(!window.google.accounts.oauth2.hasGrantedAllScopes(token,'openid','https://www.googleapis.com/auth/userinfo.email','https://www.googleapis.com/auth/drive.appdata'))throw Error('Allow private app-folder storage to continue.');
    const response=await fetch('https://openidconnect.googleapis.com/v1/userinfo',{headers:{Authorization:'Bearer '+token.access_token},cache:'no-store'});
    if(!response.ok)throw Error('Google account details could not be confirmed.');
    const user=await response.json();if(!user.sub||!user.email||user.email_verified!==true)throw Error('Choose a verified Google email account.');
    return {provider,id:user.sub,email:user.email,accessToken:token.access_token,expiresAt:Date.now()+Number(token.expires_in)*1000};
  }
  if(!microsoft)throw Error('Microsoft sign-in is still loading. Try again.');
  const result=await microsoft.loginPopup({scopes:MICROSOFT_SCOPES,prompt:'select_account'});
  if(!result.account?.homeAccountId||!result.accessToken)throw Error('Microsoft storage access was not completed.');
  return {provider,id:result.account.homeAccountId,email:result.account.username||'Microsoft account',accessToken:result.accessToken,expiresAt:result.expiresOn?.getTime()||Date.now()+3000000};
}
export async function clearStorageSession(session){
  // Clear only the app's tab session. Do not sign the student out of their
  // Google/Microsoft account in other applications or delete saved progress.
  if(session?.provider==='microsoft'&&microsoft){const account=microsoft.getAllAccounts().find(item=>item.homeAccountId===session.id);if(account)await microsoft.clearCache({account});}
}
export async function storageAccessToken(session){
  if(Date.now()<session.expiresAt-30000)return session.accessToken;
  if(session.provider!=='microsoft'||!configuredProviders().microsoft)return null;
  try{
    await prepareSignIn('microsoft');
    const account=microsoft.getAllAccounts().find(item=>item.homeAccountId===session.id);if(!account)return null;
    const result=await microsoft.acquireTokenSilent({scopes:MICROSOFT_SCOPES,account});
    session.accessToken=result.accessToken;session.expiresAt=result.expiresOn?.getTime()||Date.now()+3000000;
    return session.accessToken;
  }catch{return null;}
}
