'use client';
import { useEffect, useState } from 'react';
import { personalStorageState, subscribePersonalStorage } from '../utils/personalStorage';

// Link to the optional Google storage account page. Sync itself is started by HubShell.
export default function PersonalStorageLink() {
  const [state, setState] = useState(personalStorageState);
  useEffect(() => {
    const unsubscribe = subscribePersonalStorage(() => setState(personalStorageState()));
    setState(personalStorageState());
    return unsubscribe;
  }, []);
  return <a href="/account">{state.account ? 'My storage account' : 'Student sign in · save worksheets to Google'}</a>;
}
