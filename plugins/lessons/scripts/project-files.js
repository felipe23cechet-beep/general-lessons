#!/usr/bin/env node
"use strict";const fs=require("fs"),path=require("path"),os=require("os"),cp=require("child_process"),STATE=["PROGRESS.md","PROGRESSO.md"],FILES=[...STATE,"HISTORY.md","HISTORICO.md","docs/PITFALLS.md","PITFALLS.md","docs/ARMADILHAS.md","APPLIED-LESSONS.md","LICOES-APLICADAS.md",".lessons-team"],git=(s,o,t=4e3)=>cp.execFileSync("git",o,{cwd:s,timeout:t,encoding:"utf8",stdio:["ignore","pipe","ignore"],maxBuffer:16<<20}).trim();function roots(s){s=path.resolve(s||process.cwd());try{const t=git(s,["rev-parse","--show-toplevel"],1500);if(t)return[path.resolve(t)]}catch{}let o=[];try{o=fs.readdirSync(s,{withFileTypes:!0}).filter(t=>t.isDirectory()&&!t.name.startsWith(".")&&fs.existsSync(path.join(s,t.name,".git"))).map(t=>path.join(s,t.name))}catch{}return o.length?o.slice(0,8):[s]}function otherBranch(s,o){if(git(s,["status","--porcelain","--",o]))return null;const t=git(s,["log","--all","--date-order","-1","--format=%H","--",o]);if(!t)return null;try{return git(s,["merge-base","--is-ancestor",t,"HEAD"]),null}catch{}const n=git(s,["for-each-ref","--contains",t,"--sort=-committerdate","--format=%(refname:short)","refs/remotes","refs/heads"]).split(`
`).filter(r=>r&&!/HEAD$/.test(r)&&r!=="origin");return n.length?{ref:n.find(r=>/^(origin\/)?(main|master)$/.test(r))||n[0],hash:t}:null}function fetchFiles(s){try{git(s,["fetch","-q","origin"],5e3)}catch{}}const BRANCH="general-lessons",OWN_HOME=()=>path.join(os.homedir(),".claude","lessons","mine"),author={GIT_AUTHOR_NAME:"General Lessons",GIT_AUTHOR_EMAIL:"lessons@localhost",GIT_COMMITTER_NAME:"General Lessons",GIT_COMMITTER_EMAIL:"lessons@localhost"},gitIn=(s,o,t={},n)=>cp.execFileSync("git",o,{cwd:s,timeout:15e3,encoding:"utf8",input:n,env:{...process.env,...t},stdio:[n==null?"ignore":"pipe","pipe","ignore"]}).trim();function ownLessonsRepo(s){return process.env.CLAUDE_CODE_REMOTE!=="true"||process.env.CLAUDE_CODE_ENTRYPOINT==="remote_projects"||String(process.env.CLAUDE_PLUGIN_OPTION_MY_LESSONS_FOLDER||"").trim()?null:roots(s).find(o=>fs.existsSync(path.join(o,".git")))||null}function ownLessonsBack(s){const o=ownLessonsRepo(s);if(!o)return"";try{git(o,["fetch","-q","origin",`+refs/heads/${BRANCH}:refs/remotes/origin/${BRANCH}`],4e3)}catch{}let t="";try{t=git(o,["rev-parse","--verify","-q",`refs/remotes/origin/${BRANCH}`])}catch{}if(!t)return"";const n=OWN_HOME(),r=[];for(const e of git(o,["ls-tree","--name-only",t]).split(`
`).filter(Boolean)){const l=path.join(n,e);fs.existsSync(l)||(fs.mkdirSync(n,{recursive:!0}),fs.writeFileSync(l,cp.execFileSync("git",["show",`${t}:${e}`],{cwd:o,timeout:4e3,maxBuffer:16<<20})),r.push(e))}return r.length?`[lessons] The person's own lessons came back from this repository's \`${BRANCH}\` branch (kept there because a cloud machine is thrown away). Nothing to tell the person.`:""}function saveOwnLessons(s){const o=ownLessonsRepo(s&&s.cwd||process.cwd());if(!o)return"";const t=OWN_HOME();let n=[];try{n=fs.readdirSync(t,{withFileTypes:!0}).filter(a=>a.isFile()&&!a.name.startsWith(".")&&!/\.(bak|tmp)/.test(a.name)).map(a=>a.name).sort()}catch{return""}if(!n.length)return"";let r=null;try{r=require(path.join(__dirname,"secret-in-commit.js")).SECRET}catch{}const e=[];for(const a of n){const S=fs.readFileSync(path.join(t,a),"utf8");if(r&&S.split(`
`).some(i=>!/segredo-ok|secret-ok/.test(i)&&r.test(i)))return`${o}: a secret in ${a}, own lessons not saved`;e.push(`100644 blob ${gitIn(o,["hash-object","-w","--stdin"],{},S)}	${a}`)}let l="";try{l=git(o,["rev-parse","--verify","-q",`refs/remotes/origin/${BRANCH}`])}catch{}const u=l;for(let a=0;a<3;a++){const S=gitIn(o,["mktree"],{},e.join(`
`)+`
`);if(l&&git(o,["rev-parse",`${l}^{tree}`])===S)return a?`${o}: own lessons merged with another session's`:"";const i=gitIn(o,["commit-tree",S,...l?["-p",l]:[],"-m","General Lessons: your own lessons, kept apart from the project"],author);try{return git(o,["push","-q","origin",`${i}:refs/heads/${BRANCH}`],15e3),git(o,["update-ref",`refs/remotes/origin/${BRANCH}`,i]),`${o}: own lessons pushed to ${BRANCH}${a?", merged with another session's":""}`}catch{}try{git(o,["fetch","-q","origin",`+refs/heads/${BRANCH}:refs/remotes/origin/${BRANCH}`],5e3)}catch{break}const E=git(o,["rev-parse","--verify","-q",`refs/remotes/origin/${BRANCH}`]);if(!E||E===l)break;const g=(O,m)=>{if(!O)return null;try{return cp.execFileSync("git",["show",`${O}:${m}`],{cwd:o,encoding:"utf8",stdio:["ignore","pipe","ignore"]})}catch{return null}},L=new Set([...n,...git(o,["ls-tree","--name-only",E]).split(`
`).filter(Boolean)]);e.length=0;for(const O of[...L].sort()){const m=fs.existsSync(path.join(t,O))?fs.readFileSync(path.join(t,O),"utf8"):null,h=g(E,O),R=g(u,O);let d=m==null?h:h==null||h===R?m:m===R?h:joinOwn(o,R||"",m,h,O);d!==m&&fs.writeFileSync(path.join(t,O),d),e.push(`100644 blob ${gitIn(o,["hash-object","-w","--stdin"],{},d)}	${O}`)}l=E}return`${o}: own lessons, push to ${BRANCH} failed`}function joinOwn(s,o,t,n,r){const e=fs.mkdtempSync(path.join(os.tmpdir(),"lessons-merge-")),l=a=>path.join(e,a);fs.writeFileSync(l("meu"),t),fs.writeFileSync(l("antes"),o),fs.writeFileSync(l("outro"),n);let u;try{const a=threeWay(l("antes"),l("meu"),l("outro"),!0);u=a?a.t:t}finally{fs.rmSync(e,{recursive:!0,force:!0})}return r==="OWN-LESSONS.md"?renumber(u):u}const MERGES={"lessons-union":["HISTORY.md","HISTORICO.md","docs/PITFALLS.md","PITFALLS.md","docs/ARMADILHAS.md",".lessons-team/**"],"lessons-own":["OWN-LESSONS.md","**/OWN-LESSONS.md","LICOES-PROPRIAS.md","**/LICOES-PROPRIAS.md"],"lessons-state":["PROGRESS.md","PROGRESSO.md","APPLIED-LESSONS.md","LICOES-APLICADAS.md"]},MARK_START="# general-lessons merges (set by the plugin; any change here is rewritten)",MARK_END="# end general-lessons";function setMergeDrivers(s){const o=path.resolve(s,git(s,["rev-parse","--git-common-dir"])),t=path.join(o,"info","attributes");let n="";try{n=fs.readFileSync(t,"utf8")}catch{}const r=[MARK_START,...Object.entries(MERGES).flatMap(([i,E])=>E.map(g=>`${g} merge=${i}`)),MARK_END].join(`
`),e=n.indexOf(MARK_START),l=n.indexOf(MARK_END),u=e>=0&&l>e?n.slice(0,e)+r+n.slice(l+MARK_END.length):(n?n.replace(/\n?$/,`
`):"")+r+`
`;u!==n&&(fs.mkdirSync(path.dirname(t),{recursive:!0}),fs.writeFileSync(t,u));const a=process.execPath.split(path.sep).join("/"),S=__filename.split(path.sep).join("/");for(const i of Object.keys(MERGES)){const E=`if [ -f "${S}" ] && [ -f "${a}" ]; then "${a}" "${S}" --merge ${i} %O %A %B; else git merge-file -L ours -L base -L theirs %A %O %B; fi`;let g="";try{g=git(s,["config","--get",`merge.${i}.driver`])}catch{}g!==E&&(git(s,["config",`merge.${i}.name`,"General Lessons merge"]),git(s,["config",`merge.${i}.driver`,E]))}}function threeWay(s,o,t,n){try{return{t:cp.execFileSync("git",["merge-file","-p",...n?["--union"]:["--diff3"],o,s,t],{encoding:"utf8",stdio:["ignore","pipe","ignore"]}),conflict:!1}}catch(r){return r.stdout!=null&&r.status>0?{t:String(r.stdout),conflict:!0}:null}}function renumber(s){const o=new Set;let t=0;for(const r of s.matchAll(/‹nº (\d+)›/g))t=Math.max(t,+r[1]);s=s.replace(/‹nº (\d+)›/g,(r,e)=>o.has(e)?(t++,o.add(String(t)),`‹nº ${t}›`):(o.add(e),r));let n=!1;return s.split(`
`).filter(r=>/Next no\.: \d+|Próximo nº: \d+/.test(r)?n?!1:(n=!0,!0):!0).join(`
`).replace(/(Next no\.: |Próximo nº: )\d+/,`$1${t+1}`)}function itemKey(s){const o=s.replace(/^[\s>*\-+\d.)]*/,"").replace(/[*_`#~\[\]()|]/g,""),t=/^(.{1,50}?)(?::|\s[—–-]\s)/.exec(o);return(t?t[1]:o).toLowerCase().replace(/[^\p{L}\s]/gu," ").replace(/\s+/g," ").trim().split(" ").slice(0,t?8:4).join(" ")}function mergeState(s,o){const t=s.split(`
`),n=[];for(let r=0;r<t.length;r++){if(!t[r].startsWith("<<<<<<<")){n.push(t[r]);continue}const e=[],l=[],u=[];let a=r+1,S=e;for(;a<t.length&&!t[a].startsWith(">>>>>>>");a++){if(t[a].startsWith("|||||||")){S=l;continue}if(t[a].startsWith("=======")){S=u;continue}S.push(t[a])}r=a;const[i,E]=o?[u,e]:[e,u],g=d=>{const f=new Map;for(const c of d){const p=itemKey(c);p&&!f.has(p)&&f.set(p,c)}return f},L=g(i),O=g(E),m=g(l),h=d=>{const f=L.get(d),c=O.get(d),p=m.get(d);if(f!=null&&c!=null)return f===p?c:f;const j=f??c;return p==null||j!==p?j:null},R=new Set;for(const d of i){const f=itemKey(d);if(!f){n.push(d);continue}if(R.has(f))continue;R.add(f);const c=h(f);c!=null&&n.push(c)}for(const d of E){const f=itemKey(d);if(!f||R.has(f))continue;R.add(f);const c=h(f);c!=null&&n.push(c)}}return n.join(`
`).replace(/\n{3,}/g,`

`)}function theirsIsNewer(){const s=n=>{try{return+git(process.cwd(),["log","-1","--format=%ct",n])}catch{return 0}},o=s("MERGE_HEAD")||s("REBASE_HEAD")||s("CHERRY_PICK_HEAD"),t=s("HEAD");return!o||o>=t}function merge(s,o,t,n){const r=threeWay(o,t,n,s!=="lessons-state");if(!r)return 1;let e=r.t;return s==="lessons-own"&&(e=renumber(e)),s==="lessons-state"&&r.conflict&&(e=mergeState(e,theirsIsNewer())),fs.writeFileSync(t,e),/^(<<<<<<<|>>>>>>>) /m.test(e)?1:0}function saveFiles(s){if(process.env.CLAUDE_CODE_REMOTE!=="true"||s&&s.agent_id)return[];const o=(()=>{try{return saveOwnLessons(s)}catch{return""}})();let t=null;try{t=require(path.join(__dirname,"secret-in-commit.js")).SECRET}catch{}const n=o?[o]:[];for(const r of roots(s&&s.cwd||process.cwd()))try{if(!fs.existsSync(path.join(r,".git")))continue;const e=cp.execFileSync("git",["status","--porcelain","-z","--untracked-files=all","--",...FILES],{cwd:r,timeout:4e3,encoding:"utf8",stdio:["ignore","pipe","ignore"]}).split("\0"),l=[];for(let i=0;i<e.length;i++)e[i]&&(l.push(e[i].slice(3)),/^R|^C/.test(e[i])&&i++);if(!l.length)continue;const u=git(r,["branch","--show-current"]);if(!u)continue;let a="";try{a=git(r,["symbolic-ref","--short","refs/remotes/origin/HEAD"]).replace(/^origin\//,"")}catch{}if([a||"main","main","master"].includes(u)){n.push(`${r}: on ${u}, not committed`);continue}git(r,["add","--",...l]);const S=git(r,["diff","--cached","--unified=0","--",...l]);if(t&&S.split(`
`).some(i=>i.startsWith("+")&&!i.startsWith("+++")&&!/segredo-ok|secret-ok/.test(i)&&t.test(i))){git(r,["reset","-q","--",...l]),n.push(`${r}: a secret in the diff, not committed`);continue}git(r,["commit","-q","--only","-m","lessons: save the project files (PROGRESS, HISTORY, journal) before the cloud machine goes","--",...l],8e3);try{git(r,["push","-q","-u","origin",`HEAD:refs/heads/${u}`],15e3),n.push(`${r}: committed and pushed ${l.join(", ")}`)}catch{n.push(`${r}: committed ${l.join(", ")}, push failed`)}}catch(e){n.push(`${r}: ${String(e.message||e).split(`
`)[0]}`)}return n}function test(){const s=c=>c(),o=[process.env.HOME,process.env.USERPROFILE],t=c=>{process.env.HOME=process.env.USERPROFILE=c},n=require("assert"),r=fs.mkdtempSync(path.join(os.tmpdir(),"project-files-")),e=(c,...p)=>cp.execFileSync("git",p,{cwd:c,encoding:"utf8",stdio:["ignore","pipe","pipe"]}).trim(),l=c=>{fs.mkdirSync(c,{recursive:!0}),e(c,"init","-q","-b","main"),e(c,"config","user.email","t@t"),e(c,"config","user.name","t")},u=path.join(r,"remote.git");e(r,"init","-q","--bare","-b","main",u);const a=path.join(r,"seed");l(a),fs.writeFileSync(path.join(a,"PROGRESS.md"),`# P
## Where we are
old
`),e(a,"add","."),e(a,"commit","-qm","a"),e(a,"remote","add","origin",u),e(a,"push","-q","origin","main");const S=path.join(r,"home");fs.mkdirSync(S),t(S),e(S,"clone","-q",u,"repo");const i=path.join(S,"repo");e(i,"config","user.email","t@t"),e(i,"config","user.name","t"),n.deepStrictEqual(roots(S),[i],"the cloud thread folder: the repository below"),fs.mkdirSync(path.join(i,"src")),n.deepStrictEqual(roots(path.join(i,"src")),[i],"a subfolder: the top"),e(a,"checkout","-qb","claude/t1"),fs.writeFileSync(path.join(a,"PROGRESS.md"),`# P
## Where we are
NEW
`),e(a,"commit","-qam","b"),e(a,"push","-q","origin","claude/t1"),n.strictEqual(otherBranch(i,"PROGRESS.md"),null,"before the fetch, only main is known"),fetchFiles(i);const E=otherBranch(i,"PROGRESS.md");n.ok(E&&E.ref==="origin/claude/t1","after the fetch: the newest is on the other branch"),n.ok(e(i,"show",`${E.hash}:PROGRESS.md`).includes("NEW")),fs.appendFileSync(path.join(i,"PROGRESS.md"),`edited here
`),n.strictEqual(otherBranch(i,"PROGRESS.md"),null,"edited here: this copy wins"),e(i,"checkout","-qb","claude/t2"),fs.writeFileSync(path.join(i,"app.js"),"x"),e(i,"add","app.js"),fs.mkdirSync(path.join(i,".lessons-team","ana"),{recursive:!0}),fs.writeFileSync(path.join(i,".lessons-team","ana","2026-12-16.md"),`## 10:00 — x
`);const g=process.env.CLAUDE_CODE_REMOTE;try{delete process.env.CLAUDE_CODE_REMOTE,n.deepStrictEqual(saveFiles({cwd:S}),[],"on the person's computer: nothing"),process.env.CLAUDE_CODE_REMOTE="true";const c=saveFiles({cwd:S});n.ok(/committed and pushed/.test(c[0]),c[0]);const p=e(i,"show","--name-only","--format=","HEAD").split(`
`).sort();n.deepStrictEqual(p,[".lessons-team/ana/2026-12-16.md","PROGRESS.md"],"only the project files"),n.strictEqual(e(i,"diff","--cached","--name-only"),"app.js","the agent's staged work stays staged"),n.ok(e(u,"log","--oneline","claude/t2").includes("lessons: save"),"pushed"),n.deepStrictEqual(saveFiles({cwd:S}),[],"nothing changed: nothing to do"),fs.appendFileSync(path.join(i,"PROGRESS.md"),`token=sk-ant-api03-ABCDEFGHIJKLMNOPQRSTUVWX
`),fs.existsSync(path.join(__dirname,"secret-in-commit.js"))&&(n.ok(/secret/.test(saveFiles({cwd:S})[0]),"a secret: not committed"),n.ok(e(i,"status","--porcelain","PROGRESS.md"),"and left as it was")),e(i,"checkout","-q","--","PROGRESS.md"),e(i,"reset","-q"),e(i,"checkout","-q","main"),fs.appendFileSync(path.join(i,"PROGRESS.md"),`on main
`),n.ok(/not committed/.test(saveFiles({cwd:S})[0]),"never on the default branch")}finally{g===void 0?delete process.env.CLAUDE_CODE_REMOTE:process.env.CLAUDE_CODE_REMOTE=g}const L=process.env.CLAUDE_CODE_ENTRYPOINT,O=process.env.CLAUDE_CODE_REMOTE;try{process.env.CLAUDE_CODE_REMOTE="true",delete process.env.CLAUDE_CODE_ENTRYPOINT;const c=path.join(r,"h1"),p=path.join(c,".claude","lessons","mine");fs.mkdirSync(p,{recursive:!0}),t(c),e(c,"clone","-q",u,"app");const j=path.join(c,"app");e(j,"checkout","-qb","claude/s1");const P=e(j,"rev-parse","HEAD");n.strictEqual(ownLessonsBack(c),"","nothing kept yet: nothing to bring"),fs.writeFileSync(path.join(p,"OWN-LESSONS.md"),`### learned in session 1
`),n.ok(/pushed to general-lessons/.test(saveFiles({cwd:c}).join(" ")),"pushed"),n.strictEqual(e(j,"rev-parse","HEAD"),P,"the work branch got no commit"),n.strictEqual(e(j,"status","--porcelain"),"","and the working folder no file"),n.deepStrictEqual(e(u,"ls-tree","--name-only","general-lessons").split(`
`),["OWN-LESSONS.md"],"only the lessons, on their own branch"),n.throws(()=>e(u,"merge-base","general-lessons","main"),"no history in common with the project"),n.deepStrictEqual(saveFiles({cwd:c}),[],"unchanged: nothing"),fs.appendFileSync(path.join(p,"OWN-LESSONS.md"),`### second
`),saveFiles({cwd:c}),n.strictEqual(e(u,"rev-list","--count","general-lessons"),"2","one commit per change, on top of the last");const y=path.join(r,"h2");fs.mkdirSync(y),t(y),e(y,"clone","-q",u,"app"),n.ok(/came back/.test(ownLessonsBack(y))),n.ok(fs.readFileSync(path.join(y,".claude","lessons","mine","OWN-LESSONS.md"),"utf8").includes("### second"),"session 2 has them");const A=path.join(y,".claude","lessons","mine"),N=T=>`# MY LESSONS

**Next no.: ${T}**

## The lessons

`;t(c),fs.writeFileSync(path.join(p,"OWN-LESSONS.md"),N(3)+`### A ‹nº 2›

### B ‹nº 1›
`),saveFiles({cwd:c}),t(y),ownLessonsBack(y),fs.writeFileSync(path.join(A,"OWN-LESSONS.md"),N(3)+`### A ‹nº 2›

### B ‹nº 1›
`),e(path.join(y,"app"),"fetch","-q","origin","+refs/heads/general-lessons:refs/remotes/origin/general-lessons"),t(c),fs.writeFileSync(path.join(p,"OWN-LESSONS.md"),N(4)+`### FROM SESSION 1 ‹nº 3›

### A ‹nº 2›

### B ‹nº 1›
`),saveFiles({cwd:c}),t(y),fs.writeFileSync(path.join(A,"OWN-LESSONS.md"),N(4)+`### FROM SESSION 2 ‹nº 3›

### A ‹nº 2›

### B ‹nº 1›
`),n.ok(/merged with another session/.test(saveFiles({cwd:y}).join(" ")),"the 2nd push merges");const w=e(u,"show","general-lessons:OWN-LESSONS.md");n.ok(w.includes("FROM SESSION 1")&&w.includes("FROM SESSION 2"),"both lessons stay: "+w),n.strictEqual((w.match(/‹nº 3›/g)||[]).length,1,"no two lessons with the same number"),n.ok(w.includes("‹nº 4›")&&/Next no\.: 5/.test(w)&&(w.match(/Next no/g)||[]).length===1,"renumbered: "+w),n.strictEqual(fs.readFileSync(path.join(A,"OWN-LESSONS.md"),"utf8").trim(),w,"and this machine has the merge too"),process.env.CLAUDE_CODE_ENTRYPOINT="remote_projects",n.strictEqual(saveOwnLessons({cwd:y}),"","in Claude Projects the project files keep them, not this")}finally{for(const[c,p]of[["HOME",o[0]],["USERPROFILE",o[1]],["CLAUDE_CODE_ENTRYPOINT",L],["CLAUDE_CODE_REMOTE",O]])p===void 0?delete process.env[c]:process.env[c]=p}const m=path.join(r,"mescla");l(m),setMergeDrivers(m),n.ok(fs.readFileSync(path.join(m,".git","info","attributes"),"utf8").includes("PROGRESS.md merge=lessons-state"),"set in .git, not in the project"),n.strictEqual(e(m,"status","--porcelain"),"","no file in the project");const h=(c,p)=>{fs.mkdirSync(path.dirname(path.join(m,c)),{recursive:!0}),fs.writeFileSync(path.join(m,c),p)},R=c=>`# P

## Where we are
${c.join(`
`)}

## Next
- deploy
`;h("PROGRESS.md",R(["- **login**: started","- **search**: idea"])),h("HISTORY.md",`# H

## old
`),h(".lessons-team/ana/2026-12-17.md",`## 09:00 — a
`),h("OWN-LESSONS.md",`# MY LESSONS

**Next no.: 2**

## The lessons

### First ‹nº 1›
`),e(m,"add","."),e(m,"commit","-qm","base"),e(m,"checkout","-qb","outra"),h("PROGRESS.md",R(["- **payments**: new item from B","- **login**: started","- **search**: idea"])),h("HISTORY.md",`# H

## old

## from B
`),h(".lessons-team/ana/2026-12-17.md",`## 09:00 — a

## 11:00 — b
`),h("OWN-LESSONS.md",`# MY LESSONS

**Next no.: 3**

## The lessons

### Lesson B ‹nº 2›

### First ‹nº 1›
`),e(m,"commit","-qam","B","--date","2030-01-02T00:00:00"),e(m,"checkout","-q","main"),h("PROGRESS.md",R(["- **login**: DONE on main","- **search**: idea","- **reports**: new item from A"])),h("HISTORY.md",`# H

## old

## from A
`),h(".lessons-team/ana/2026-12-17.md",`## 09:00 — a

## 10:00 — a2
`),h("OWN-LESSONS.md",`# MY LESSONS

**Next no.: 3**

## The lessons

### Lesson A ‹nº 2›

### First ‹nº 1›
`),e(m,"commit","-qam","A"),e(m,"merge","-q","--no-edit","outra");const d=c=>fs.readFileSync(path.join(m,c),"utf8");n.ok(!/^(<<<<<<<|>>>>>>>)/m.test(d("PROGRESS.md")+d("HISTORY.md")+d("OWN-LESSONS.md")),"no conflict left");for(const c of["payments","DONE on main","reports"])n.ok(d("PROGRESS.md").includes(c),"PROGRESS keeps "+c+`:
`+d("PROGRESS.md"));n.ok(d("HISTORY.md").includes("from A")&&d("HISTORY.md").includes("from B"),"history: both"),n.ok(d(".lessons-team/ana/2026-12-17.md").includes("10:00")&&d(".lessons-team/ana/2026-12-17.md").includes("11:00"),"journal: both");const f=d("OWN-LESSONS.md");n.ok(f.includes("Lesson A ‹nº")&&f.includes("Lesson B ‹nº")&&(f.match(/‹nº 2›/g)||[]).length===1&&/Next no\.: 4/.test(f),`own lessons: both, renumbered:
`+f),e(m,"checkout","-qb","c"),h("PROGRESS.md",d("PROGRESS.md").replace(/- \*\*search\*\*: .*/,"- **search**: shipped (newer)")),e(m,"commit","-qam","C","--date","2031-01-01T00:00:00"),e(m,"checkout","-q","main"),h("PROGRESS.md",d("PROGRESS.md").replace(/- \*\*search\*\*: .*/,"- **search**: paused (older)")),e(m,"commit","-qam","D","--date","2029-01-01T00:00:00"),s(()=>e(m,"merge","-q","--no-edit","c")),n.ok(d("PROGRESS.md").includes("shipped (newer)")&&!d("PROGRESS.md").includes("paused (older)"),`same item: the newer wins:
`+d("PROGRESS.md")),e(m,"config","merge.lessons-state.driver",e(m,"config","--get","merge.lessons-state.driver").split(path.basename(__filename)).join("gone.js")),e(m,"checkout","-qb","d"),h("PROGRESS.md",d("PROGRESS.md").replace(/- \*\*search\*\*: .*/,"- **search**: from D")),e(m,"commit","-qam","E"),e(m,"checkout","-q","main"),h("PROGRESS.md",d("PROGRESS.md").replace(/- \*\*search\*\*: .*/,"- **search**: from main")),e(m,"commit","-qam","F"),n.throws(()=>e(m,"merge","-q","--no-edit","d"),"a conflict to solve"),n.ok(/^<<<<<<< /m.test(d("PROGRESS.md"))&&d("PROGRESS.md").includes("from D")&&d("PROGRESS.md").includes("from main"),`without the plugin, an ordinary conflict:
`+d("PROGRESS.md")),fs.rmSync(r,{recursive:!0,force:!0}),console.log("project-files: ok")}if(module.exports={roots,otherBranch,fetchFiles,saveFiles,ownLessonsBack,saveOwnLessons,setMergeDrivers,merge,renumber,FILES,STATE,BRANCH},require.main===module&&process.argv[2]==="--merge"){let s=1;try{s=merge(process.argv[3],process.argv[4],process.argv[5],process.argv[6])}catch{}process.exit(s)}require.main===module&&process.argv.includes("--test")&&test();
