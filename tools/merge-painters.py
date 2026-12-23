# Brings finished scenes from the painters' branches (origin/paint/<book>) into this one, leaving shared files alone.
#   python3 tools/merge-painters.py luke:LUK john:JOH acts:ACT revelation:REV
# What was last taken from each branch is kept in tools/painters.json, so fixes made here are not overwritten. Commit it with the scenes.
import json,re,subprocess,sys,os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
def git(*a,b=False):
    r=subprocess.run(['git',*a],capture_output=True); assert r.returncode==0,r.stderr.decode(); return r.stdout if b else r.stdout.decode()
new=[]; state=json.load(open('tools/painters.json')); start=state['start']
for arg in sys.argv[1:]:
    book,code=arg.split(':'); git('fetch','-q','origin',f'+refs/heads/paint/{book}:refs/remotes/origin/paint/{book}'); br='origin/paint/'+book; base=state['taken'].get(book,start); tip=git('rev-parse',br).strip()
    for f in git('diff','--name-only',base,br).split():
        ok=re.match(r'js/diorama/scenes/|data/thumbs/|\.claude/skills/paint-scene/references/books/',f)
        if not ok:
            if f not in('index.html','data/outline.js','SCENES.md'): print('SKIPPED shared file changed by',book,':',f)
            continue
        if f.startswith('js/') and git('ls-tree',start,f): print('SKIPPED existing scene edited:',f); continue
        os.makedirs(os.path.dirname(f),exist_ok=True); open(f,'wb').write(git('show',f'{br}:{f}',b=True))
    mine=open('index.html').read()
    for sid in re.findall(r'js/diorama/scenes/([\w-]+)\.js"',git('show',br+':index.html')):
        if f'scenes/{sid}.js"' not in mine:
            last=re.findall(r'<script src="js/diorama/scenes/[\w-]+\.js"></script>',mine)[-1]
            mine=mine.replace(last,last+f'\n<script src="js/diorama/scenes/{sid}.js"></script>'); new.append(sid)
    open('index.html','w').write(mine)
    pat=re.compile(r"\n  '?%s'?: \[.*?\n  \],"%code,re.S); o=open('data/outline.js').read(); t=pat.search(git('show',br+':data/outline.js')).group(0)
    open('data/outline.js','w').write(o.replace(pat.search(o).group(0),t)); state['taken'][book]=tip
print(' '.join(new))
json.dump(state,open('tools/painters.json','w'),indent=2)
