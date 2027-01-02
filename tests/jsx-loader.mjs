import ts from 'typescript';
import {readFile} from 'node:fs/promises';
export async function resolve(specifier,context,next){
  if(specifier.endsWith('.css'))return {url:'data:text/javascript,export default {}',shortCircuit:true};
  try{return await next(specifier,context);}catch(error){
    if(specifier.startsWith('.'))for(const extension of ['.js','.jsx','.tsx']){try{return await next(specifier+extension,context);}catch{/* Try the next source extension. */}}
    throw error;
  }
}
export async function load(url,context,next){
  if(url.endsWith('.jsx')||url.endsWith('.tsx'))return {format:'module',shortCircuit:true,source:ts.transpileModule(await readFile(new URL(url),'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText};
  return next(url,context);
}
