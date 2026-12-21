// Lists the names a classic script declares at its top level: function, var, let, const and class.
// All the scripts in js/ and apps/ share one global scope, so a name declared in two files is a bug:
// let, const and class throw at load, but a second function or var silently replaces the first.
// This is a small scanner, not a full parser: it skips strings, template literals, comments and regex
// literals so that it counts braces correctly, which is all it needs to know what is top level.
const KW_BEFORE_REGEX=new Set(['return','typeof','case','do','else','in','of','new','delete','void','throw','instanceof','yield','await']);
const DECL=new Set(['var','let','const','class']);

function topLevelNames(src){
  const out=[],n=src.length,tmpl=[];// tmpl: brace depth at each open ${ of a template literal
  let i=0,depth=0,paren=0,bracket=0,prevChar='',prevWord='',decl=false,expectName=null,fnStart=true;
  const atTop=()=>depth===0&&paren===0&&bracket===0&&!tmpl.length;
  const regexOK=()=>prevWord?KW_BEFORE_REGEX.has(prevWord):!prevChar||'(,=:[!&|?{};+-*%<>~^'.includes(prevChar);
  // Read a template literal's text from i (just after ` or the } closing a ${), to its end or its next ${.
  const templateText=()=>{while(i<n){const c=src[i];if(c==='\\'){i+=2;continue}if(c==='`'){i++;return false}if(c==='$'&&src[i+1]==='{'){i+=2;return true}i++}return false};
  while(i<n){
    const c=src[i];
    if(c==='/'&&src[i+1]==='/'){const e=src.indexOf('\n',i);i=e<0?n:e;continue}
    if(c==='/'&&src[i+1]==='*'){const e=src.indexOf('*/',i+2);i=e<0?n:e+2;continue}
    if(c==='\n'){if(atTop()){decl=false;fnStart=true}i++;continue}
    if(/\s/.test(c)){i++;continue}
    if(c==='"'||c==="'"){i++;while(i<n&&src[i]!==c){if(src[i]==='\\')i++;i++}i++;prevChar='a';prevWord='';continue}
    if(c==='`'){i++;if(templateText())tmpl.push(depth);prevChar='a';prevWord='';continue}
    if(c==='/'&&regexOK()){i++;let cls=false;while(i<n){const d=src[i];if(d==='\\'){i+=2;continue}if(d==='[')cls=true;else if(d===']')cls=false;else if(d==='/'&&!cls)break;else if(d==='\n')break;i++}i++;while(/[a-z]/i.test(src[i]||''))i++;prevChar='a';prevWord='';continue}
    if(/[\w$]/.test(c)){
      let j=i;while(j<n&&/[\w$]/.test(src[j]))j++;const w=src.slice(i,j);i=j;
      if(expectName){if(w!=='async'){out.push({name:w,kind:expectName});expectName=null}}
      else if(atTop()&&w==='function'&&fnStart){let k=i;while(/[\s*]/.test(src[k]||''))k++;let e=k;while(/[\w$]/.test(src[e]||''))e++;if(e>k)out.push({name:src.slice(k,e),kind:'function'})}
      else if(atTop()&&DECL.has(w)&&fnStart){expectName=w;decl=w!=='class'}
      fnStart=w==='async'?fnStart:false;prevWord=/^\d/.test(w)?'':w;prevChar='a';continue}
    expectName=null;
    if(c==='{'){depth++}
    else if(c==='}'){if(tmpl.length&&tmpl.at(-1)===depth){tmpl.pop();i++;if(templateText())tmpl.push(depth);prevChar='a';prevWord='';continue}depth--}
    else if(c==='(')paren++;else if(c===')')paren--;else if(c==='[')bracket++;else if(c===']')bracket--;
    else if(c===';'&&atTop())decl=false;
    else if(c===','&&atTop()&&decl)expectName='const';
    // A declaration can start a statement: at the top, after ; or } or at the start of the file.
    fnStart=atTop()&&(c===';'||c==='}');
    prevChar=c;prevWord='';i++;
  }
  return out;
}
module.exports={topLevelNames};
