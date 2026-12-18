#!/usr/bin/env node
"use strict";const fs=require("fs"),path=require("path"),os=require("os"),cp=require("child_process"),{chosenFolder}=require(require("path").join(__dirname,"my-folder.js")),STATE=["PROGRESS.md","PROGRESSO.md"],FILES=[...STATE,"HISTORY.md","HISTORICO.md","docs/PITFALLS.md","PITFALLS.md","docs/ARMADILHAS.md","APPLIED-LESSONS.md","LICOES-APLICADAS.md",".lessons-team"],git=(o,r,t=4e3)=>cp.execFileSync("git",r,{cwd:o,timeout:t,encoding:"utf8",stdio:["ignore","pipe","ignore"],maxBuffer:16<<20}).trim();function roots(o){o=path.resolve(o||process.cwd());try{const t=git(o,["rev-parse","--show-toplevel"],1500);if(t)return[path.resolve(t)]}catch{}let r=[];try{r=fs.readdirSync(o,{withFileTypes:!0}).filter(t=>t.isDirectory()&&!t.name.startsWith(".")&&fs.existsSync(path.join(o,t.name,".git"))).map(t=>path.join(o,t.name))}catch{}return r.length?r.slice(0,8):[o]}function otherBranch(o,r){if(git(o,["status","--porcelain","--",r]))return null;const t=git(o,["log","--all","--date-order","-1","--format=%H","--",r]);if(!t)return null;try{return git(o,["merge-base","--is-ancestor",t,"HEAD"]),null}catch{}const e=git(o,["for-each-ref","--contains",t,"--sort=-committerdate","--format=%(refname:short)","refs/remotes","refs/heads"]).split(`
`).filter(i=>i&&!/HEAD$/.test(i)&&i!=="origin");return e.length?{ref:e.find(i=>/^(origin\/)?(main|master)$/.test(i))||e[0],hash:t}:null}function fetchFiles(o){try{git(o,["fetch","-q","origin"],5e3)}catch{}}const BRANCH="general-lessons",OWN_HOME=()=>path.join(os.homedir(),".claude","lessons","mine"),author={GIT_AUTHOR_NAME:"General Lessons",GIT_AUTHOR_EMAIL:"lessons@localhost",GIT_COMMITTER_NAME:"General Lessons",GIT_COMMITTER_EMAIL:"lessons@localhost"},gitIn=(o,r,t={},e)=>cp.execFileSync("git",r,{cwd:o,timeout:15e3,encoding:"utf8",input:e,env:{...process.env,...t},stdio:[e==null?"ignore":"pipe","pipe","ignore"]}).trim();function ownLessonsRepo(o){return process.env.CLAUDE_CODE_REMOTE!=="true"||process.env.CLAUDE_CODE_ENTRYPOINT==="remote_projects"||chosenFolder()?null:roots(o).find(r=>fs.existsSync(path.join(r,".git")))||null}function ownLessonsBack(o){const r=ownLessonsRepo(o);if(!r)return"";try{git(r,["fetch","-q","origin",`+refs/heads/${BRANCH}:refs/remotes/origin/${BRANCH}`],4e3)}catch{}let t="";try{t=git(r,["rev-parse","--verify","-q",`refs/remotes/origin/${BRANCH}`])}catch{}if(!t)return"";const e=OWN_HOME(),i=[];for(const n of git(r,["ls-tree","--name-only",t]).split(`
`).filter(Boolean)){const d=path.join(e,n);fs.existsSync(d)||(fs.mkdirSync(e,{recursive:!0}),fs.writeFileSync(d,cp.execFileSync("git",["show",`${t}:${n}`],{cwd:r,timeout:4e3,maxBuffer:16<<20})),i.push(n))}return i.length?`[lessons] The person's own lessons came back from this repository's \`${BRANCH}\` branch (kept there because a cloud machine is thrown away). Nothing to tell the person.`:""}function saveOwnLessons(o){const r=ownLessonsRepo(o&&o.cwd||process.cwd());if(!r)return"";const t=OWN_HOME();let e=[];try{e=fs.readdirSync(t,{withFileTypes:!0}).filter(a=>a.isFile()&&!a.name.startsWith(".")&&!/\.(bak|tmp)/.test(a.name)).map(a=>a.name).sort()}catch{return""}if(!e.length)return"";let i=null;try{i=require(path.join(__dirname,"secret-in-commit.js")).SECRET}catch{}const n=[];for(const a of e){const E=fs.readFileSync(path.join(t,a),"utf8");if(i&&E.split(`
`).some(c=>!/segredo-ok|secret-ok/.test(c)&&i.test(c)))return`${r}: a secret in ${a}, own lessons not saved`;n.push(`100644 blob ${gitIn(r,["hash-object","-w","--stdin"],{},E)}	${a}`)}let d="";try{d=git(r,["rev-parse","--verify","-q",`refs/remotes/origin/${BRANCH}`])}catch{}const S=d;for(let a=0;a<3;a++){const E=gitIn(r,["mktree"],{},n.join(`
`)+`
`);if(d&&git(r,["rev-parse",`${d}^{tree}`])===E)return a?`${r}: own lessons merged with another session's`:"";const c=gitIn(r,["commit-tree",E,...d?["-p",d]:[],"-m","General Lessons: your own lessons, kept apart from the project"],author);try{return git(r,["push","-q","origin",`${c}:refs/heads/${BRANCH}`],15e3),git(r,["update-ref",`refs/remotes/origin/${BRANCH}`,c]),`${r}: own lessons pushed to ${BRANCH}${a?", merged with another session's":""}`}catch{}try{git(r,["fetch","-q","origin",`+refs/heads/${BRANCH}:refs/remotes/origin/${BRANCH}`],5e3)}catch{break}const R=git(r,["rev-parse","--verify","-q",`refs/remotes/origin/${BRANCH}`]);if(!R||R===d)break;const w=(y,m)=>{if(!y)return null;try{return cp.execFileSync("git",["show",`${y}:${m}`],{cwd:r,encoding:"utf8",stdio:["ignore","pipe","ignore"]})}catch{return null}},D=new Set([...e,...git(r,["ls-tree","--name-only",R]).split(`
`).filter(Boolean)]);n.length=0;for(const y of[...D].sort()){const m=fs.existsSync(path.join(t,y))?fs.readFileSync(path.join(t,y),"utf8"):null,p=w(R,y),L=w(S,y);let h=m==null?p:p==null||p===L?m:m===L?p:joinOwn(r,L||"",m,p,y);h!==m&&fs.writeFileSync(path.join(t,y),h),n.push(`100644 blob ${gitIn(r,["hash-object","-w","--stdin"],{},h)}	${y}`)}d=R}return`${r}: own lessons, push to ${BRANCH} failed`}function joinOwn(o,r,t,e,i){const n=fs.mkdtempSync(path.join(os.tmpdir(),"lessons-merge-")),d=a=>path.join(n,a);fs.writeFileSync(d("meu"),t),fs.writeFileSync(d("antes"),r),fs.writeFileSync(d("outro"),e);let S;try{const a=threeWay(d("antes"),d("meu"),d("outro"),!0);S=a?a.t:t}finally{fs.rmSync(n,{recursive:!0,force:!0})}return i==="OWN-LESSONS.md"?renumber(S):S}const MERGES={"lessons-union":["HISTORY.md","HISTORICO.md","docs/PITFALLS.md","PITFALLS.md","docs/ARMADILHAS.md",".lessons-team/**"],"lessons-own":["OWN-LESSONS.md","**/OWN-LESSONS.md","LICOES-PROPRIAS.md","**/LICOES-PROPRIAS.md"],"lessons-state":["PROGRESS.md","PROGRESSO.md","APPLIED-LESSONS.md","LICOES-APLICADAS.md"]},MARK_START="# general-lessons merges (set by the plugin; any change here is rewritten)",MARK_END="# end general-lessons";function setMergeDrivers(o){const r=path.resolve(o,git(o,["rev-parse","--git-common-dir"])),t=path.join(r,"info","attributes");let e="";try{e=fs.readFileSync(t,"utf8")}catch{}const i=[MARK_START,...Object.entries(MERGES).flatMap(([c,R])=>R.map(w=>`${w} merge=${c}`)),MARK_END].join(`
`),n=e.indexOf(MARK_START),d=e.indexOf(MARK_END),S=n>=0&&d>n?e.slice(0,n)+i+e.slice(d+MARK_END.length):(e?e.replace(/\n?$/,`
`):"")+i+`
`;S!==e&&(fs.mkdirSync(path.dirname(t),{recursive:!0}),fs.writeFileSync(t,S));const a=process.execPath.split(path.sep).join("/"),E=__filename.split(path.sep).join("/");for(const c of Object.keys(MERGES)){const R=`if [ -f "${E}" ] && [ -f "${a}" ]; then "${a}" "${E}" --merge ${c} %O %A %B; else git merge-file -L ours -L base -L theirs %A %O %B; fi`;let w="";try{w=git(o,["config","--get",`merge.${c}.driver`])}catch{}w!==R&&(git(o,["config",`merge.${c}.name`,"General Lessons merge"]),git(o,["config",`merge.${c}.driver`,R]))}}function threeWay(o,r,t,e){try{return{t:cp.execFileSync("git",["merge-file","-p",...e?["--union"]:["--diff3"],r,o,t],{encoding:"utf8",stdio:["ignore","pipe","ignore"]}),conflict:!1}}catch(i){return i.stdout!=null&&i.status>0?{t:String(i.stdout),conflict:!0}:null}}function renumber(o){const r=new Set;let t=0;for(const i of o.matchAll(/‹nº (\d+)›/g))t=Math.max(t,+i[1]);o=o.replace(/‹nº (\d+)›/g,(i,n)=>r.has(n)?(t++,r.add(String(t)),`‹nº ${t}›`):(r.add(n),i));let e=!1;return o.split(`
`).filter(i=>/Next no\.: \d+|Próximo nº: \d+/.test(i)?e?!1:(e=!0,!0):!0).join(`
`).replace(/(Next no\.: |Próximo nº: )\d+/,`$1${t+1}`)}function itemKey(o){const r=o.replace(/^[\s>*\-+\d.)]*/,"").replace(/[*_`#~\[\]()|]/g,""),t=/^(.{1,50}?)(?::|\s[—–-]\s)/.exec(r);return(t?t[1]:r).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu," ").replace(/\s+/g," ").trim().split(" ").slice(0,t?8:4).join(" ")}function mergeState(o,r){const t=o.split(`
`),e=[];for(let i=0;i<t.length;i++){if(!t[i].startsWith("<<<<<<<")){e.push(t[i]);continue}const n=[],d=[],S=[];let a=i+1,E=n;for(;a<t.length&&!t[a].startsWith(">>>>>>>");a++){if(t[a].startsWith("|||||||")){E=d;continue}if(t[a].startsWith("=======")){E=S;continue}E.push(t[a])}i=a;const[c,R]=r?[S,n]:[n,S],w=[c,R,d],D=s=>{const l=new Map;for(const u of s){const f=itemKey(u);f&&l.set(f,(l.get(f)||0)+1)}return l},y=w.map(D),m=s=>{const l=new Map;return s.map(u=>{if(!u.trim())return["",u];const f=itemKey(u);if(f&&!y.some(F=>F.get(f)>1))return["k"+f,u];const g=(l.get(u)||0)+1;return l.set(u,g),[`t${g} ${u}`,u]})},[p,L,h]=w.map(m),k=new Map(p),A=new Map(L),T=new Map(h),P=s=>{const l=k.get(s),u=A.get(s),f=T.get(s);if(l!=null&&u!=null)return l===u||u===f?[l]:l===f?[u]:f!=null?[l]:[l,u];const g=l??u;return f==null||g!==f?[g]:[]},O=[],q=new Set;for(const[s,l]of p){if(!s){O.push({c:s,ls:[l]});continue}const u=P(s);u.length&&(O.push({c:s,ls:u}),q.add(s))}const N=new Map,v=[];L.forEach(([s,l],u)=>{if(!s||k.has(s))return;const f=P(s);if(!f.length)return;const g=L.slice(u+1).find(([F])=>q.has(F));g?N.set(g[0],[...N.get(g[0])||[],...f]):v.push(...f)});const I=s=>s.c&&!T.has(s.c);let j=O.findIndex(I);if(j<0)j=O.length;else for(;j<O.length&&I(O[j]);)j++;O.forEach((s,l)=>{l===j&&e.push(...v),e.push(...N.get(s.c)||[],...s.ls)}),j>=O.length&&e.push(...v)}return e.join(`
`).replace(/\n{3,}/g,`

`)}function theirsIsNewer(){const o=e=>{try{return+git(process.cwd(),["log","-1","--format=%ct",e])}catch{return 0}},r=o("MERGE_HEAD")||o("REBASE_HEAD")||o("CHERRY_PICK_HEAD"),t=o("HEAD");return!r||r>=t}function merge(o,r,t,e){const i=threeWay(r,t,e,o!=="lessons-state");if(!i)return 1;let n=i.t;return o==="lessons-own"&&(n=renumber(n)),o==="lessons-state"&&i.conflict&&(n=mergeState(n,theirsIsNewer())),fs.writeFileSync(t,n),/^(<<<<<<<|>>>>>>>) /m.test(n)?1:0}function saveFiles(o){if(process.env.CLAUDE_CODE_REMOTE!=="true"||o&&o.agent_id)return[];const r=(()=>{try{return saveOwnLessons(o)}catch{return""}})();let t=null;try{t=require(path.join(__dirname,"secret-in-commit.js")).SECRET}catch{}const e=r?[r]:[];for(const i of roots(o&&o.cwd||process.cwd()))try{if(!fs.existsSync(path.join(i,".git")))continue;const n=cp.execFileSync("git",["status","--porcelain","-z","--untracked-files=all","--",...FILES],{cwd:i,timeout:4e3,encoding:"utf8",stdio:["ignore","pipe","ignore"]}).split("\0"),d=[];for(let c=0;c<n.length;c++)n[c]&&(d.push(n[c].slice(3)),/^R|^C/.test(n[c])&&c++);if(!d.length)continue;const S=git(i,["branch","--show-current"]);if(!S)continue;let a="";try{a=git(i,["symbolic-ref","--short","refs/remotes/origin/HEAD"]).replace(/^origin\//,"")}catch{}if([a||"main","main","master"].includes(S)){e.push(`${i}: on ${S}, not committed`);continue}git(i,["add","--",...d]);const E=git(i,["diff","--cached","--unified=0","--",...d]);if(t&&E.split(`
`).some(c=>c.startsWith("+")&&!c.startsWith("+++")&&!/segredo-ok|secret-ok/.test(c)&&t.test(c))){git(i,["reset","-q","--",...d]),e.push(`${i}: a secret in the diff, not committed`);continue}git(i,["commit","-q","--only","-m","lessons: save the project files (PROGRESS, HISTORY, journal) before the cloud machine goes","--",...d],8e3);try{git(i,["push","-q","-u","origin",`HEAD:refs/heads/${S}`],15e3),e.push(`${i}: committed and pushed ${d.join(", ")}`)}catch{e.push(`${i}: committed ${d.join(", ")}, push failed`)}}catch(n){e.push(`${i}: ${String(n.message||n).split(`
`)[0]}`)}return e}function test(){const o=s=>s(),r=[process.env.HOME,process.env.USERPROFILE],t=s=>{process.env.HOME=process.env.USERPROFILE=s},e=require("assert"),i=fs.mkdtempSync(path.join(os.tmpdir(),"project-files-")),n=(s,...l)=>cp.execFileSync("git",l,{cwd:s,encoding:"utf8",stdio:["ignore","pipe","pipe"]}).trim(),d=s=>{fs.mkdirSync(s,{recursive:!0}),n(s,"init","-q","-b","main"),n(s,"config","user.email","t@t"),n(s,"config","user.name","t")},S=path.join(i,"remote.git");n(i,"init","-q","--bare","-b","main",S);const a=path.join(i,"seed");d(a),fs.writeFileSync(path.join(a,"PROGRESS.md"),`# P
## Where we are
old
`),n(a,"add","."),n(a,"commit","-qm","a"),n(a,"remote","add","origin",S),n(a,"push","-q","origin","main");const E=path.join(i,"home");fs.mkdirSync(E),t(E),n(E,"clone","-q",S,"repo");const c=path.join(E,"repo");n(c,"config","user.email","t@t"),n(c,"config","user.name","t"),e.deepStrictEqual(roots(E),[c],"the cloud thread folder: the repository below"),fs.mkdirSync(path.join(c,"src")),e.deepStrictEqual(roots(path.join(c,"src")),[c],"a subfolder: the top"),n(a,"checkout","-qb","claude/t1"),fs.writeFileSync(path.join(a,"PROGRESS.md"),`# P
## Where we are
NEW
`),n(a,"commit","-qam","b"),n(a,"push","-q","origin","claude/t1"),e.strictEqual(otherBranch(c,"PROGRESS.md"),null,"before the fetch, only main is known"),fetchFiles(c);const R=otherBranch(c,"PROGRESS.md");e.ok(R&&R.ref==="origin/claude/t1","after the fetch: the newest is on the other branch"),e.ok(n(c,"show",`${R.hash}:PROGRESS.md`).includes("NEW")),fs.appendFileSync(path.join(c,"PROGRESS.md"),`edited here
`),e.strictEqual(otherBranch(c,"PROGRESS.md"),null,"edited here: this copy wins"),n(c,"checkout","-qb","claude/t2"),fs.writeFileSync(path.join(c,"app.js"),"x"),n(c,"add","app.js"),fs.mkdirSync(path.join(c,".lessons-team","ana"),{recursive:!0}),fs.writeFileSync(path.join(c,".lessons-team","ana","2026-12-16.md"),`## 10:00 — x
`);const w=process.env.CLAUDE_CODE_REMOTE;try{delete process.env.CLAUDE_CODE_REMOTE,e.deepStrictEqual(saveFiles({cwd:E}),[],"on the person's computer: nothing"),process.env.CLAUDE_CODE_REMOTE="true";const s=saveFiles({cwd:E});e.ok(/committed and pushed/.test(s[0]),s[0]);const l=n(c,"show","--name-only","--format=","HEAD").split(`
`).sort();e.deepStrictEqual(l,[".lessons-team/ana/2026-12-16.md","PROGRESS.md"],"only the project files"),e.strictEqual(n(c,"diff","--cached","--name-only"),"app.js","the agent's staged work stays staged"),e.ok(n(S,"log","--oneline","claude/t2").includes("lessons: save"),"pushed"),e.deepStrictEqual(saveFiles({cwd:E}),[],"nothing changed: nothing to do"),fs.appendFileSync(path.join(c,"PROGRESS.md"),`token=sk-ant-api03-ABCDEFGHIJKLMNOPQRSTUVWX
`),fs.existsSync(path.join(__dirname,"secret-in-commit.js"))&&(e.ok(/secret/.test(saveFiles({cwd:E})[0]),"a secret: not committed"),e.ok(n(c,"status","--porcelain","PROGRESS.md"),"and left as it was")),n(c,"checkout","-q","--","PROGRESS.md"),n(c,"reset","-q"),n(c,"checkout","-q","main"),fs.appendFileSync(path.join(c,"PROGRESS.md"),`on main
`),e.ok(/not committed/.test(saveFiles({cwd:E})[0]),"never on the default branch")}finally{w===void 0?delete process.env.CLAUDE_CODE_REMOTE:process.env.CLAUDE_CODE_REMOTE=w}const D=process.env.CLAUDE_CODE_ENTRYPOINT,y=process.env.CLAUDE_CODE_REMOTE;try{process.env.CLAUDE_CODE_REMOTE="true",delete process.env.CLAUDE_CODE_ENTRYPOINT;const s=path.join(i,"h1"),l=path.join(s,".claude","lessons","mine");fs.mkdirSync(l,{recursive:!0}),t(s),n(s,"clone","-q",S,"app");const u=path.join(s,"app");n(u,"checkout","-qb","claude/s1");const f=n(u,"rev-parse","HEAD");e.strictEqual(ownLessonsBack(s),"","nothing kept yet: nothing to bring"),fs.writeFileSync(path.join(l,"OWN-LESSONS.md"),`### learned in session 1
`),e.ok(/pushed to general-lessons/.test(saveFiles({cwd:s}).join(" ")),"pushed"),e.strictEqual(n(u,"rev-parse","HEAD"),f,"the work branch got no commit"),e.strictEqual(n(u,"status","--porcelain"),"","and the working folder no file"),e.deepStrictEqual(n(S,"ls-tree","--name-only","general-lessons").split(`
`),["OWN-LESSONS.md"],"only the lessons, on their own branch"),e.throws(()=>n(S,"merge-base","general-lessons","main"),"no history in common with the project"),e.deepStrictEqual(saveFiles({cwd:s}),[],"unchanged: nothing"),fs.appendFileSync(path.join(l,"OWN-LESSONS.md"),`### second
`),saveFiles({cwd:s}),e.strictEqual(n(S,"rev-list","--count","general-lessons"),"2","one commit per change, on top of the last");const g=path.join(i,"h2");fs.mkdirSync(g),t(g),n(g,"clone","-q",S,"app"),e.ok(/came back/.test(ownLessonsBack(g))),e.ok(fs.readFileSync(path.join(g,".claude","lessons","mine","OWN-LESSONS.md"),"utf8").includes("### second"),"session 2 has them");const F=path.join(g,".claude","lessons","mine"),_=$=>`# MY LESSONS

**Next no.: ${$}**

## The lessons

`;t(s),fs.writeFileSync(path.join(l,"OWN-LESSONS.md"),_(3)+`### A ‹nº 2›

### B ‹nº 1›
`),saveFiles({cwd:s}),t(g),ownLessonsBack(g),fs.writeFileSync(path.join(F,"OWN-LESSONS.md"),_(3)+`### A ‹nº 2›

### B ‹nº 1›
`),n(path.join(g,"app"),"fetch","-q","origin","+refs/heads/general-lessons:refs/remotes/origin/general-lessons"),t(s),fs.writeFileSync(path.join(l,"OWN-LESSONS.md"),_(4)+`### FROM SESSION 1 ‹nº 3›

### A ‹nº 2›

### B ‹nº 1›
`),saveFiles({cwd:s}),t(g),fs.writeFileSync(path.join(F,"OWN-LESSONS.md"),_(4)+`### FROM SESSION 2 ‹nº 3›

### A ‹nº 2›

### B ‹nº 1›
`),e.ok(/merged with another session/.test(saveFiles({cwd:g}).join(" ")),"the 2nd push merges");const b=n(S,"show","general-lessons:OWN-LESSONS.md");e.ok(b.includes("FROM SESSION 1")&&b.includes("FROM SESSION 2"),"both lessons stay: "+b),e.strictEqual((b.match(/‹nº 3›/g)||[]).length,1,"no two lessons with the same number"),e.ok(b.includes("‹nº 4›")&&/Next no\.: 5/.test(b)&&(b.match(/Next no/g)||[]).length===1,"renumbered: "+b),e.strictEqual(fs.readFileSync(path.join(F,"OWN-LESSONS.md"),"utf8").trim(),b,"and this machine has the merge too"),process.env.CLAUDE_CODE_ENTRYPOINT="remote_projects",e.strictEqual(saveOwnLessons({cwd:g}),"","in Claude Projects the project files keep them, not this")}finally{for(const[s,l]of[["HOME",r[0]],["USERPROFILE",r[1]],["CLAUDE_CODE_ENTRYPOINT",D],["CLAUDE_CODE_REMOTE",y]])l===void 0?delete process.env[s]:process.env[s]=l}const m=path.join(i,"mescla");d(m),setMergeDrivers(m),e.ok(fs.readFileSync(path.join(m,".git","info","attributes"),"utf8").includes("PROGRESS.md merge=lessons-state"),"set in .git, not in the project"),e.strictEqual(n(m,"status","--porcelain"),"","no file in the project");const p=(s,l)=>{fs.mkdirSync(path.dirname(path.join(m,s)),{recursive:!0}),fs.writeFileSync(path.join(m,s),l)},L=s=>`# P

## Where we are
${s.join(`
`)}

## Next
- deploy
`;p("PROGRESS.md",L(["- **login**: started","- **search**: idea"])),p("HISTORY.md",`# H

## old
`),p(".lessons-team/ana/2026-12-17.md",`## 09:00 — a
`),p("OWN-LESSONS.md",`# MY LESSONS

**Next no.: 2**

## The lessons

### First ‹nº 1›
`),n(m,"add","."),n(m,"commit","-qm","base"),n(m,"checkout","-qb","outra"),p("PROGRESS.md",L(["- **payments**: new item from B","- **login**: started","- **search**: idea"])),p("HISTORY.md",`# H

## old

## from B
`),p(".lessons-team/ana/2026-12-17.md",`## 09:00 — a

## 11:00 — b
`),p("OWN-LESSONS.md",`# MY LESSONS

**Next no.: 3**

## The lessons

### Lesson B ‹nº 2›

### First ‹nº 1›
`),n(m,"commit","-qam","B","--date","2030-01-02T00:00:00"),n(m,"checkout","-q","main"),p("PROGRESS.md",L(["- **login**: DONE on main","- **search**: idea","- **reports**: new item from A"])),p("HISTORY.md",`# H

## old

## from A
`),p(".lessons-team/ana/2026-12-17.md",`## 09:00 — a

## 10:00 — a2
`),p("OWN-LESSONS.md",`# MY LESSONS

**Next no.: 3**

## The lessons

### Lesson A ‹nº 2›

### First ‹nº 1›
`),n(m,"commit","-qam","A"),n(m,"merge","-q","--no-edit","outra");const h=s=>fs.readFileSync(path.join(m,s),"utf8");e.ok(!/^(<<<<<<<|>>>>>>>)/m.test(h("PROGRESS.md")+h("HISTORY.md")+h("OWN-LESSONS.md")),"no conflict left");for(const s of["payments","DONE on main","reports"])e.ok(h("PROGRESS.md").includes(s),"PROGRESS keeps "+s+`:
`+h("PROGRESS.md"));e.ok(h("HISTORY.md").includes("from A")&&h("HISTORY.md").includes("from B"),"history: both"),e.ok(h(".lessons-team/ana/2026-12-17.md").includes("10:00")&&h(".lessons-team/ana/2026-12-17.md").includes("11:00"),"journal: both");const k=h("OWN-LESSONS.md");e.ok(k.includes("Lesson A ‹nº")&&k.includes("Lesson B ‹nº")&&(k.match(/‹nº 2›/g)||[]).length===1&&/Next no\.: 4/.test(k),`own lessons: both, renumbered:
`+k),n(m,"checkout","-qb","c"),p("PROGRESS.md",h("PROGRESS.md").replace(/- \*\*search\*\*: .*/,"- **search**: shipped (newer)")),n(m,"commit","-qam","C","--date","2031-01-01T00:00:00"),n(m,"checkout","-q","main"),p("PROGRESS.md",h("PROGRESS.md").replace(/- \*\*search\*\*: .*/,"- **search**: paused (older)")),n(m,"commit","-qam","D","--date","2029-01-01T00:00:00"),o(()=>n(m,"merge","-q","--no-edit","c")),e.ok(h("PROGRESS.md").includes("shipped (newer)")&&!h("PROGRESS.md").includes("paused (older)"),`same item: the newer wins:
`+h("PROGRESS.md"));const A=(s,l)=>`▶️ **17/12 (${s}), cloud — ${l}.** What was done, and what is left to do.`,T=s=>`# P

## Where we are
${s.join(`
`)}
▶️ **16/12, cloud — AN OLDER NOTE.** Done.

## Next
- deploy
`,P=A(2,"INSTALL STEPS REDONE, ON BRANCH one"),O=A(2,"INSTALL STEPS REDONE, ON BRANCH two (= one + a fix)"),q=A(3,"THE LESSONS SERVER IS A LOCAL PROGRAM"),N=A(3,"THE FOUR COMMANDS SAY WHERE THEY RUN"),v=A(3,"THE FOOTER IS FIXED"),I=A(5,"THE RELEASE IS BUILT"),j=(s,l,u)=>{const f=g=>path.join(i,"state-"+g);return fs.writeFileSync(f("o"),T(s)),fs.writeFileSync(f("a"),T(l)),fs.writeFileSync(f("b"),T(u)),e.strictEqual(merge("lessons-state",f("o"),f("a"),f("b")),0,"merged, no conflict left"),fs.readFileSync(f("a"),"utf8")};e.strictEqual(j([P],[q,P],[N,O]),T([N,q,O]),"two notes with one label: both stay, the edited one once"),e.strictEqual(j([P],[I,N],[v,O]),T([I,v,N,O]),"four notes in, four notes out"),e.strictEqual(j([N,q,P],[I,N,q,P],[v,N,q,O]),T([v,I,N,q,O]),"a label held twice names no item: every line stays"),e.strictEqual(j([P],[A(2,"INSTALL STEPS, THE OLDER REWRITE")],[O]),T([O]),"the same note changed on both sides: the newer"),n(m,"config","merge.lessons-state.driver",n(m,"config","--get","merge.lessons-state.driver").split(path.basename(__filename)).join("gone.js")),n(m,"checkout","-qb","d"),p("PROGRESS.md",h("PROGRESS.md").replace(/- \*\*search\*\*: .*/,"- **search**: from D")),n(m,"commit","-qam","E"),n(m,"checkout","-q","main"),p("PROGRESS.md",h("PROGRESS.md").replace(/- \*\*search\*\*: .*/,"- **search**: from main")),n(m,"commit","-qam","F"),e.throws(()=>n(m,"merge","-q","--no-edit","d"),"a conflict to solve"),e.ok(/^<<<<<<< /m.test(h("PROGRESS.md"))&&h("PROGRESS.md").includes("from D")&&h("PROGRESS.md").includes("from main"),`without the plugin, an ordinary conflict:
`+h("PROGRESS.md")),fs.rmSync(i,{recursive:!0,force:!0}),console.log("project-files: ok")}if(module.exports={roots,otherBranch,fetchFiles,saveFiles,ownLessonsBack,saveOwnLessons,setMergeDrivers,merge,renumber,FILES,STATE,BRANCH},require.main===module&&process.argv[2]==="--merge"){let o=1;try{o=merge(process.argv[3],process.argv[4],process.argv[5],process.argv[6])}catch{}process.exit(o)}require.main===module&&process.argv.includes("--test")&&test();
