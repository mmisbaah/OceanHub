'use client';
import {useEffect} from 'react';
import {getProfile,getProgress,recordStudioCompletion} from '../../src/utils/unifiedProgressTracker';
const origins = {
  'https://atollingo.com':['solids','fractions','plant','reef','space','habitat','water','robot'],
  'https://lagoon.mathlagoon.com':['solids','fractions'],
  'https://explorer.mathlagoon.com':['solids','fractions'],
  'https://math-game-zone.atollingo.com':['solids','fractions'],
  'https://science.atollingo.com':['plant','reef'],
  'https://solar.atollingo.com':['space'],
  'https://habitat.atollingo.com':['habitat'],
  'https://raindrop-adventure.atollingo.com':['water'],
  'https://robot.atollingo.com':['robot'],
  'https://english.atollingo.com':[], 'https://arabic.atollingo.com':[],
};
export default function StudioConnect(){
  useEffect(()=>{
    const receive=e=>{
      const data=e.data;
      if(!origins[e.origin] || !window.opener || e.source!==window.opener || data?.channel!=='atollingo-studio-v1' || typeof data.requestId!=='string' || data.requestId.length>80)return;
      const reply=value=>e.source.postMessage({channel:data.channel,requestId:data.requestId,...value},e.origin);
      try{
        const profile=getProfile();
        if(data.action==='complete'){
          if(!profile || data.studentId!==profile.studentId)throw Error('The active learner changed. Reconnect before saving.');
          if(!origins[e.origin].includes(data.activity))throw Error('This activity is not available from this app.');
          recordStudioCompletion(data.activity,data.score,data.total,profile.studentId);
        }else if(data.action!=='read')return;
        reply({profile:profile?{studentId:profile.studentId,displayName:profile.displayName,avatarId:profile.avatarId}:null,progress:profile?getProgress():null});
      }catch(error){reply({error:error.message});}
    };
    window.addEventListener('message',receive);return()=>window.removeEventListener('message',receive);
  },[]);
  return <main className="hub-main"><h1>Your learning companion</h1><p>Return to the learning activity and choose Reconnect. Keep this window open to save rewards.</p><a href="/" target="_blank" rel="noopener noreferrer">Choose or switch a learner</a></main>;
}
