'use client';
import {useEffect,useState} from 'react';
import ProfileSwitcher from './ProfileSwitcher';
import {personalStorageState,subscribePersonalStorage,startPersonalStorage} from '../utils/personalStorage';
export default function PersonalStorageLink(){
  const [state,setState]=useState(personalStorageState);
  useEffect(()=>{const unsubscribe=subscribePersonalStorage(()=>setState(personalStorageState()));startPersonalStorage();setState(personalStorageState());return unsubscribe;},[]);
  return <div className="row"><a href="/account">{state.account?'My storage account':'Student sign in'}</a>{!state.account&&<ProfileSwitcher/>}</div>;
}
