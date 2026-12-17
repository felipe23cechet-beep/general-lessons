#!/usr/bin/env node
"use strict";const fs=require("fs"),path=require("path"),os=require("os"),cp=require("child_process"),STATE=["PROGRESS.md","PROGRESSO.md"],FILES=[...STATE,"HISTORY.md","HISTORICO.md","docs/PITFALLS.md","PITFALLS.md","docs/ARMADILHAS.md","APPLIED-LESSONS.md","LICOES-APLICADAS.md",".lessons-team"],git=(s,e,t=4e3)=>cp.execFileSync("git",e,{cwd:s,timeout:t,encoding:"utf8",stdio:["ignore","pipe","ignore"],maxBuffer:16<<20}).trim();function roots(s){s=path.resolve(s||process.cwd());try{const t=git(s,["rev-parse","--show-toplevel"],1500);if(t)return[path.resolve(t)]}catch{}let e=[];try{e=fs.readdirSync(s,{withFileTypes:!0}).filter(t=>t.isDirectory()&&!t.name.startsWith(".")&&fs.existsSync(path.join(s,t.name,".git"))).map(t=>path.join(s,t.name))}catch{}return e.length?e.slice(0,8):[s]}function otherBranch(s,e){if(git(s,["status","--porcelain","--",e]))return null;const t=git(s,["log","--all","--date-order","-1","--format=%H","--",e]);if(!t)return null;try{return git(s,["merge-base","--is-ancestor",t,"HEAD"]),null}catch{}const n=git(s,["for-each-ref","--contains",t,"--sort=-committerdate","--format=%(refname:short)","refs/remotes","refs/heads"]).split(`
`).filter(i=>i&&!/HEAD$/.test(i)&&i!=="origin");return n.length?{ref:n.find(i=>/^(origin\/)?(main|master)$/.test(i))||n[0],hash:t}:null}function fetchFiles(s){try{git(s,["fetch","-q","origin"],5e3)}catch{}}const BRANCH="general-lessons",OWN_HOME=()=>path.join(os.homedir(),".claude","lessons","mine"),author={GIT_AUTHOR_NAME:"General Lessons",GIT_AUTHOR_EMAIL:"lessons@localhost",GIT_COMMITTER_NAME:"General Lessons",GIT_COMMITTER_EMAIL:"lessons@localhost"},gitIn=(s,e,t={},n)=>cp.execFileSync("git",e,{cwd:s,timeout:15e3,encoding:"utf8",input:n,env:{...process.env,...t},stdio:[n==null?"ignore":"pipe","pipe","ignore"]}).trim();function ownLessonsRepo(s){return process.env.CLAUDE_CODE_REMOTE!=="true"||process.env.CLAUDE_CODE_ENTRYPOINT==="remote_projects"||String(process.env.CLAUDE_PLUGIN_OPTION_MY_LESSONS_FOLDER||"").trim()?null:roots(s).find(e=>fs.existsSync(path.join(e,".git")))||null}function ownLessonsBack(s){const e=ownLessonsRepo(s);if(!e)return"";try{git(e,["fetch","-q","origin",`+refs/heads/${BRANCH}:refs/remotes/origin/${BRANCH}`],4e3)}catch{}let t="";try{t=git(e,["rev-parse","--verify","-q",`refs/remotes/origin/${BRANCH}`])}catch{}if(!t)return"";const n=OWN_HOME(),i=[];for(const c of git(e,["ls-tree","--name-only",t]).split(`
`).filter(Boolean)){const a=path.join(n,c);fs.existsSync(a)||(fs.mkdirSync(n,{recursive:!0}),fs.writeFileSync(a,cp.execFileSync("git",["show",`${t}:${c}`],{cwd:e,timeout:4e3,maxBuffer:16<<20})),i.push(c))}return i.length?`[lessons] The person's own lessons came back from this repository's \`${BRANCH}\` branch (kept there because a cloud machine is thrown away). Nothing to tell the person.`:""}function saveOwnLessons(s){const e=ownLessonsRepo(s&&s.cwd||process.cwd());if(!e)return"";const t=OWN_HOME();let n=[];try{n=fs.readdirSync(t,{withFileTypes:!0}).filter(o=>o.isFile()&&!o.name.startsWith(".")&&!/\.(bak|tmp)/.test(o.name)).map(o=>o.name).sort()}catch{return""}if(!n.length)return"";let i=null;try{i=require(path.join(__dirname,"secret-in-commit.js")).SECRET}catch{}const c=[];for(const o of n){const p=fs.readFileSync(path.join(t,o),"utf8");if(i&&p.split(`
`).some(m=>!/segredo-ok|secret-ok/.test(m)&&i.test(m)))return`${e}: a secret in ${o}, own lessons not saved`;c.push(`100644 blob ${gitIn(e,["hash-object","-w","--stdin"],{},p)}	${o}`)}let a="";try{a=git(e,["rev-parse","--verify","-q",`refs/remotes/origin/${BRANCH}`])}catch{}const d=a;for(let o=0;o<3;o++){const p=gitIn(e,["mktree"],{},c.join(`
`)+`
`);if(a&&git(e,["rev-parse",`${a}^{tree}`])===p)return o?`${e}: own lessons merged with another session's`:"";const m=gitIn(e,["commit-tree",p,...a?["-p",a]:[],"-m","General Lessons: your own lessons, kept apart from the project"],author);try{return git(e,["push","-q","origin",`${m}:refs/heads/${BRANCH}`],15e3),git(e,["update-ref",`refs/remotes/origin/${BRANCH}`,m]),`${e}: own lessons pushed to ${BRANCH}${o?", merged with another session's":""}`}catch{}try{git(e,["fetch","-q","origin",`+refs/heads/${BRANCH}:refs/remotes/origin/${BRANCH}`],5e3)}catch{break}const E=git(e,["rev-parse","--verify","-q",`refs/remotes/origin/${BRANCH}`]);if(!E||E===a)break;const g=(l,S)=>{if(!l)return null;try{return cp.execFileSync("git",["show",`${l}:${S}`],{cwd:e,encoding:"utf8",stdio:["ignore","pipe","ignore"]})}catch{return null}},j=new Set([...n,...git(e,["ls-tree","--name-only",E]).split(`
`).filter(Boolean)]);c.length=0;for(const l of[...j].sort()){const S=fs.existsSync(path.join(t,l))?fs.readFileSync(path.join(t,l),"utf8"):null,O=g(E,l),h=g(d,l);let f=S==null?O:O==null||O===h?S:S===h?O:joinOwn(e,h||"",S,O,l);f!==S&&fs.writeFileSync(path.join(t,l),f),c.push(`100644 blob ${gitIn(e,["hash-object","-w","--stdin"],{},f)}	${l}`)}a=E}return`${e}: own lessons, push to ${BRANCH} failed`}function joinOwn(s,e,t,n,i){const c=fs.mkdtempSync(path.join(os.tmpdir(),"lessons-merge-")),a=o=>path.join(c,o);fs.writeFileSync(a("meu"),t),fs.writeFileSync(a("antes"),e),fs.writeFileSync(a("outro"),n);let d;try{const o=threeWay(a("antes"),a("meu"),a("outro"),!0);d=o?o.t:t}finally{fs.rmSync(c,{recursive:!0,force:!0})}return i==="OWN-LESSONS.md"?renumber(d):d}const MERGES={"lessons-union":["HISTORY.md","HISTORICO.md","docs/PITFALLS.md","PITFALLS.md","docs/ARMADILHAS.md",".lessons-team/**"],"lessons-own":["OWN-LESSONS.md","**/OWN-LESSONS.md","LICOES-PROPRIAS.md","**/LICOES-PROPRIAS.md"],"lessons-state":["PROGRESS.md","PROGRESSO.md","APPLIED-LESSONS.md","LICOES-APLICADAS.md"]},MARK_START="# general-lessons merges (set by the plugin; any change here is rewritten)",MARK_END="# end general-lessons";function setMergeDrivers(s){const e=path.resolve(s,git(s,["rev-parse","--git-common-dir"])),t=path.join(e,"info","attributes");let n="";try{n=fs.readFileSync(t,"utf8")}catch{}const i=[MARK_START,...Object.entries(MERGES).flatMap(([m,E])=>E.map(g=>`${g} merge=${m}`)),MARK_END].join(`
`),c=n.indexOf(MARK_START),a=n.indexOf(MARK_END),d=c>=0&&a>c?n.slice(0,c)+i+n.slice(a+MARK_END.length):(n?n.replace(/\n?$/,`
`):"")+i+`
`;d!==n&&(fs.mkdirSync(path.dirname(t),{recursive:!0}),fs.writeFileSync(t,d));const o=process.execPath.split(path.sep).join("/"),p=__filename.split(path.sep).join("/");for(const m of Object.keys(MERGES)){const E=`"${o}" "${p}" --merge ${m} %O %A %B`;let g="";try{g=git(s,["config","--get",`merge.${m}.driver`])}catch{}g!==E&&(git(s,["config",`merge.${m}.name`,"General Lessons merge"]),git(s,["config",`merge.${m}.driver`,E]))}}function threeWay(s,e,t,n){try{return{t:cp.execFileSync("git",["merge-file","-p",...n?["--union"]:["--diff3"],e,s,t],{encoding:"utf8",stdio:["ignore","pipe","ignore"]}),conflito:!1}}catch(i){return i.stdout!=null&&i.status>0?{t:String(i.stdout),conflito:!0}:null}}function renumber(s){const e=new Set;let t=0;for(const i of s.matchAll(/‹nº (\d+)›/g))t=Math.max(t,+i[1]);s=s.replace(/‹nº (\d+)›/g,(i,c)=>e.has(c)?(t++,e.add(String(t)),`‹nº ${t}›`):(e.add(c),i));let n=!1;return s.split(`
`).filter(i=>/Next no\.: \d+|Próximo nº: \d+/.test(i)?n?!1:(n=!0,!0):!0).join(`
`).replace(/(Next no\.: |Próximo nº: )\d+/,`$1${t+1}`)}function itemKey(s){const e=s.replace(/^[\s>*\-+\d.)]*/,"").replace(/[*_`#~\[\]()|]/g,""),t=/^(.{1,50}?)(?::|\s[—–-]\s)/.exec(e);return(t?t[1]:e).toLowerCase().replace(/[^\p{L}\s]/gu," ").replace(/\s+/g," ").trim().split(" ").slice(0,t?8:4).join(" ")}function mergeState(s,e){const t=s.split(`
`),n=[];for(let i=0;i<t.length;i++){if(!t[i].startsWith("<<<<<<<")){n.push(t[i]);continue}const c=[],a=[],d=[];let o=i+1,p=c;for(;o<t.length&&!t[o].startsWith(">>>>>>>");o++){if(t[o].startsWith("|||||||")){p=a;continue}if(t[o].startsWith("=======")){p=d;continue}p.push(t[o])}i=o;const[m,E]=e?[d,c]:[c,d],g=f=>{const r=new Map;for(const u of f){const R=itemKey(u);R&&!r.has(R)&&r.set(R,u)}return r},j=g(m),l=g(E),S=g(a),O=f=>{const r=j.get(f),u=l.get(f),R=S.get(f);if(r!=null&&u!=null)return r===R?u:r;const N=r??u;return R==null||N!==R?N:null},h=new Set;for(const f of m){const r=itemKey(f);if(!r){n.push(f);continue}if(h.has(r))continue;h.add(r);const u=O(r);u!=null&&n.push(u)}for(const f of E){const r=itemKey(f);if(!r||h.has(r))continue;h.add(r);const u=O(r);u!=null&&n.push(u)}}return n.join(`
`).replace(/\n{3,}/g,`

`)}function theirsIsNewer(){const s=n=>{try{return+git(process.cwd(),["log","-1","--format=%ct",n])}catch{return 0}},e=s("MERGE_HEAD")||s("REBASE_HEAD")||s("CHERRY_PICK_HEAD"),t=s("HEAD");return!e||e>=t}function merge(s,e,t,n){const i=threeWay(e,t,n,s!=="lessons-state");if(!i)return 1;let c=i.t;return s==="lessons-own"&&(c=renumber(c)),s==="lessons-state"&&i.conflito&&(c=mergeState(c,theirsIsNewer())),fs.writeFileSync(t,c),/^(<<<<<<<|>>>>>>>) /m.test(c)?1:0}function saveFiles(s){if(process.env.CLAUDE_CODE_REMOTE!=="true"||s&&s.agent_id)return[];const e=(()=>{try{return saveOwnLessons(s)}catch{return""}})();let t=null;try{t=require(path.join(__dirname,"secret-in-commit.js")).SECRET}catch{}const n=e?[e]:[];for(const i of roots(s&&s.cwd||process.cwd()))try{if(!fs.existsSync(path.join(i,".git")))continue;const c=cp.execFileSync("git",["status","--porcelain","-z","--untracked-files=all","--",...FILES],{cwd:i,timeout:4e3,encoding:"utf8",stdio:["ignore","pipe","ignore"]}).split("\0"),a=[];for(let m=0;m<c.length;m++)c[m]&&(a.push(c[m].slice(3)),/^R|^C/.test(c[m])&&m++);if(!a.length)continue;const d=git(i,["branch","--show-current"]);if(!d)continue;let o="";try{o=git(i,["symbolic-ref","--short","refs/remotes/origin/HEAD"]).replace(/^origin\//,"")}catch{}if([o||"main","main","master"].includes(d)){n.push(`${i}: on ${d}, not committed`);continue}git(i,["add","--",...a]);const p=git(i,["diff","--cached","--unified=0","--",...a]);if(t&&p.split(`
`).some(m=>m.startsWith("+")&&!m.startsWith("+++")&&!/segredo-ok|secret-ok/.test(m)&&t.test(m))){git(i,["reset","-q","--",...a]),n.push(`${i}: a secret in the diff, not committed`);continue}git(i,["commit","-q","--only","-m","lessons: save the project files (PROGRESS, HISTORY, journal) before the cloud machine goes","--",...a],8e3);try{git(i,["push","-q","-u","origin",`HEAD:refs/heads/${d}`],15e3),n.push(`${i}: committed and pushed ${a.join(", ")}`)}catch{n.push(`${i}: committed ${a.join(", ")}, push failed`)}}catch(c){n.push(`${i}: ${String(c.message||c).split(`
`)[0]}`)}return n}function test(){const s=r=>r(),e=require("assert"),t=fs.mkdtempSync(path.join(os.tmpdir(),"project-files-")),n=(r,...u)=>cp.execFileSync("git",u,{cwd:r,encoding:"utf8",stdio:["ignore","pipe","pipe"]}).trim(),i=r=>{fs.mkdirSync(r,{recursive:!0}),n(r,"init","-q","-b","main"),n(r,"config","user.email","t@t"),n(r,"config","user.name","t")},c=path.join(t,"remote.git");n(t,"init","-q","--bare","-b","main",c);const a=path.join(t,"seed");i(a),fs.writeFileSync(path.join(a,"PROGRESS.md"),`# P
## Where we are
old
`),n(a,"add","."),n(a,"commit","-qm","a"),n(a,"remote","add","origin",c),n(a,"push","-q","origin","main");const d=path.join(t,"home");fs.mkdirSync(d),n(d,"clone","-q",c,"repo");const o=path.join(d,"repo");n(o,"config","user.email","t@t"),n(o,"config","user.name","t"),e.deepStrictEqual(roots(d),[o],"the cloud thread folder: the repository below"),fs.mkdirSync(path.join(o,"src")),e.deepStrictEqual(roots(path.join(o,"src")),[o],"a subfolder: the top"),n(a,"checkout","-qb","claude/t1"),fs.writeFileSync(path.join(a,"PROGRESS.md"),`# P
## Where we are
NEW
`),n(a,"commit","-qam","b"),n(a,"push","-q","origin","claude/t1"),e.strictEqual(otherBranch(o,"PROGRESS.md"),null,"before the fetch, only main is known"),fetchFiles(o);const p=otherBranch(o,"PROGRESS.md");e.ok(p&&p.ref==="origin/claude/t1","after the fetch: the newest is on the other branch"),e.ok(n(o,"show",`${p.hash}:PROGRESS.md`).includes("NEW")),fs.appendFileSync(path.join(o,"PROGRESS.md"),`edited here
`),e.strictEqual(otherBranch(o,"PROGRESS.md"),null,"edited here: this copy wins"),n(o,"checkout","-qb","claude/t2"),fs.writeFileSync(path.join(o,"app.js"),"x"),n(o,"add","app.js"),fs.mkdirSync(path.join(o,".lessons-team","ana"),{recursive:!0}),fs.writeFileSync(path.join(o,".lessons-team","ana","2026-12-16.md"),`## 10:00 — x
`);const m=process.env.CLAUDE_CODE_REMOTE;try{delete process.env.CLAUDE_CODE_REMOTE,e.deepStrictEqual(saveFiles({cwd:d}),[],"on the person's computer: nothing"),process.env.CLAUDE_CODE_REMOTE="true";const r=saveFiles({cwd:d});e.ok(/committed and pushed/.test(r[0]),r[0]);const u=n(o,"show","--name-only","--format=","HEAD").split(`
`).sort();e.deepStrictEqual(u,[".lessons-team/ana/2026-12-16.md","PROGRESS.md"],"only the project files"),e.strictEqual(n(o,"diff","--cached","--name-only"),"app.js","the agent's staged work stays staged"),e.ok(n(c,"log","--oneline","claude/t2").includes("lessons: save"),"pushed"),e.deepStrictEqual(saveFiles({cwd:d}),[],"nothing changed: nothing to do"),fs.appendFileSync(path.join(o,"PROGRESS.md"),`token=sk-ant-api03-ABCDEFGHIJKLMNOPQRSTUVWX
`),fs.existsSync(path.join(__dirname,"secret-in-commit.js"))&&(e.ok(/secret/.test(saveFiles({cwd:d})[0]),"a secret: not committed"),e.ok(n(o,"status","--porcelain","PROGRESS.md"),"and left as it was")),n(o,"checkout","-q","--","PROGRESS.md"),n(o,"reset","-q"),n(o,"checkout","-q","main"),fs.appendFileSync(path.join(o,"PROGRESS.md"),`on main
`),e.ok(/not committed/.test(saveFiles({cwd:d})[0]),"never on the default branch")}finally{m===void 0?delete process.env.CLAUDE_CODE_REMOTE:process.env.CLAUDE_CODE_REMOTE=m}const E=process.env.HOME,g=process.env.CLAUDE_CODE_ENTRYPOINT,j=process.env.CLAUDE_CODE_REMOTE;try{process.env.CLAUDE_CODE_REMOTE="true",delete process.env.CLAUDE_CODE_ENTRYPOINT;const r=path.join(t,"h1"),u=path.join(r,".claude","lessons","mine");fs.mkdirSync(u,{recursive:!0}),process.env.HOME=r,n(r,"clone","-q",c,"app");const R=path.join(r,"app");n(R,"checkout","-qb","claude/s1");const N=n(R,"rev-parse","HEAD");e.strictEqual(ownLessonsBack(r),"","nothing kept yet: nothing to bring"),fs.writeFileSync(path.join(u,"OWN-LESSONS.md"),`### learned in session 1
`),e.ok(/pushed to general-lessons/.test(saveFiles({cwd:r}).join(" ")),"pushed"),e.strictEqual(n(R,"rev-parse","HEAD"),N,"the work branch got no commit"),e.strictEqual(n(R,"status","--porcelain"),"","and the working folder no file"),e.deepStrictEqual(n(c,"ls-tree","--name-only","general-lessons").split(`
`),["OWN-LESSONS.md"],"only the lessons, on their own branch"),e.throws(()=>n(c,"merge-base","general-lessons","main"),"no history in common with the project"),e.deepStrictEqual(saveFiles({cwd:r}),[],"unchanged: nothing"),fs.appendFileSync(path.join(u,"OWN-LESSONS.md"),`### second
`),saveFiles({cwd:r}),e.strictEqual(n(c,"rev-list","--count","general-lessons"),"2","one commit per change, on top of the last");const y=path.join(t,"h2");fs.mkdirSync(y),process.env.HOME=y,n(y,"clone","-q",c,"app"),e.ok(/came back/.test(ownLessonsBack(y))),e.ok(fs.readFileSync(path.join(y,".claude","lessons","mine","OWN-LESSONS.md"),"utf8").includes("### second"),"session 2 has them");const v=path.join(y,".claude","lessons","mine"),L=A=>`# MY LESSONS

**Next no.: ${A}**

## The lessons

`;process.env.HOME=r,fs.writeFileSync(path.join(u,"OWN-LESSONS.md"),L(3)+`### A ‹nº 2›

### B ‹nº 1›
`),saveFiles({cwd:r}),process.env.HOME=y,ownLessonsBack(y),fs.writeFileSync(path.join(v,"OWN-LESSONS.md"),L(3)+`### A ‹nº 2›

### B ‹nº 1›
`),n(path.join(y,"app"),"fetch","-q","origin","+refs/heads/general-lessons:refs/remotes/origin/general-lessons"),process.env.HOME=r,fs.writeFileSync(path.join(u,"OWN-LESSONS.md"),L(4)+`### FROM SESSION 1 ‹nº 3›

### A ‹nº 2›

### B ‹nº 1›
`),saveFiles({cwd:r}),process.env.HOME=y,fs.writeFileSync(path.join(v,"OWN-LESSONS.md"),L(4)+`### FROM SESSION 2 ‹nº 3›

### A ‹nº 2›

### B ‹nº 1›
`),e.ok(/merged with another session/.test(saveFiles({cwd:y}).join(" ")),"the 2nd push merges");const w=n(c,"show","general-lessons:OWN-LESSONS.md");e.ok(w.includes("FROM SESSION 1")&&w.includes("FROM SESSION 2"),"both lessons stay: "+w),e.strictEqual((w.match(/‹nº 3›/g)||[]).length,1,"no two lessons with the same number"),e.ok(w.includes("‹nº 4›")&&/Next no\.: 5/.test(w)&&(w.match(/Next no/g)||[]).length===1,"renumbered: "+w),e.strictEqual(fs.readFileSync(path.join(v,"OWN-LESSONS.md"),"utf8").trim(),w,"and this machine has the merge too"),process.env.CLAUDE_CODE_ENTRYPOINT="remote_projects",e.strictEqual(saveOwnLessons({cwd:y}),"","in Claude Projects the project files keep them, not this")}finally{for(const[r,u]of[["HOME",E],["CLAUDE_CODE_ENTRYPOINT",g],["CLAUDE_CODE_REMOTE",j]])u===void 0?delete process.env[r]:process.env[r]=u}const l=path.join(t,"mescla");i(l),setMergeDrivers(l),e.ok(fs.readFileSync(path.join(l,".git","info","attributes"),"utf8").includes("PROGRESS.md merge=lessons-state"),"set in .git, not in the project"),e.strictEqual(n(l,"status","--porcelain"),"","no file in the project");const S=(r,u)=>{fs.mkdirSync(path.dirname(path.join(l,r)),{recursive:!0}),fs.writeFileSync(path.join(l,r),u)},O=r=>`# P

## Where we are
${r.join(`
`)}

## Next
- deploy
`;S("PROGRESS.md",O(["- **login**: started","- **search**: idea"])),S("HISTORY.md",`# H

## old
`),S(".lessons-team/ana/2026-12-17.md",`## 09:00 — a
`),S("OWN-LESSONS.md",`# MY LESSONS

**Next no.: 2**

## The lessons

### First ‹nº 1›
`),n(l,"add","."),n(l,"commit","-qm","base"),n(l,"checkout","-qb","outra"),S("PROGRESS.md",O(["- **payments**: new item from B","- **login**: started","- **search**: idea"])),S("HISTORY.md",`# H

## old

## from B
`),S(".lessons-team/ana/2026-12-17.md",`## 09:00 — a

## 11:00 — b
`),S("OWN-LESSONS.md",`# MY LESSONS

**Next no.: 3**

## The lessons

### Lesson B ‹nº 2›

### First ‹nº 1›
`),n(l,"commit","-qam","B","--date","2030-01-02T00:00:00"),n(l,"checkout","-q","main"),S("PROGRESS.md",O(["- **login**: DONE on main","- **search**: idea","- **reports**: new item from A"])),S("HISTORY.md",`# H

## old

## from A
`),S(".lessons-team/ana/2026-12-17.md",`## 09:00 — a

## 10:00 — a2
`),S("OWN-LESSONS.md",`# MY LESSONS

**Next no.: 3**

## The lessons

### Lesson A ‹nº 2›

### First ‹nº 1›
`),n(l,"commit","-qam","A"),n(l,"merge","-q","--no-edit","outra");const h=r=>fs.readFileSync(path.join(l,r),"utf8");e.ok(!/^(<<<<<<<|>>>>>>>)/m.test(h("PROGRESS.md")+h("HISTORY.md")+h("OWN-LESSONS.md")),"no conflict left");for(const r of["payments","DONE on main","reports"])e.ok(h("PROGRESS.md").includes(r),"PROGRESS keeps "+r+`:
`+h("PROGRESS.md"));e.ok(h("HISTORY.md").includes("from A")&&h("HISTORY.md").includes("from B"),"history: both"),e.ok(h(".lessons-team/ana/2026-12-17.md").includes("10:00")&&h(".lessons-team/ana/2026-12-17.md").includes("11:00"),"journal: both");const f=h("OWN-LESSONS.md");e.ok(f.includes("Lesson A ‹nº")&&f.includes("Lesson B ‹nº")&&(f.match(/‹nº 2›/g)||[]).length===1&&/Next no\.: 4/.test(f),`own lessons: both, renumbered:
`+f),n(l,"checkout","-qb","c"),S("PROGRESS.md",h("PROGRESS.md").replace(/- \*\*search\*\*: .*/,"- **search**: shipped (newer)")),n(l,"commit","-qam","C","--date","2031-01-01T00:00:00"),n(l,"checkout","-q","main"),S("PROGRESS.md",h("PROGRESS.md").replace(/- \*\*search\*\*: .*/,"- **search**: paused (older)")),n(l,"commit","-qam","D","--date","2029-01-01T00:00:00"),s(()=>n(l,"merge","-q","--no-edit","c")),e.ok(h("PROGRESS.md").includes("shipped (newer)")&&!h("PROGRESS.md").includes("paused (older)"),`same item: the newer wins:
`+h("PROGRESS.md")),fs.rmSync(t,{recursive:!0,force:!0}),console.log("project-files: ok")}if(module.exports={roots,otherBranch,fetchFiles,saveFiles,ownLessonsBack,saveOwnLessons,setMergeDrivers,merge,renumber,FILES,STATE,BRANCH},require.main===module&&process.argv[2]==="--merge"){let s=1;try{s=merge(process.argv[3],process.argv[4],process.argv[5],process.argv[6])}catch{}process.exit(s)}require.main===module&&process.argv.includes("--test")&&test();
