"""Refresh independent snapshots in a temporary checkout and validate before installing."""
from datetime import datetime, timezone
from pathlib import Path
import argparse
import json
import os
import shutil
import subprocess
import tempfile
import community as c

ROOT = Path(__file__).resolve().parents[2]
TODAY = datetime.now(timezone.utc).date().isoformat()
FILES = {'exfils':['dmz/hajin-exfils-update'], 'events':['dmz/event-calendar'], 'recipes':['dmz/fob-recipes','dmz/x01-recipes'],
         'builds':['mp/builds'], 'map':['dmz/official-map'], 'arsenal':['mp/official-arsenal']}
DATES = Path('src/data/sync-dates.json')


def read(p):
    return json.loads(p.read_text())


def dump(p, value):
    if p.name in ('fob-recipes.json','hajin-exfils-update.json'):
        raw = '[\n'+',\n'.join('  '+json.dumps(r,ensure_ascii=False) for r in value)+'\n]'
    else:
        raw = json.dumps(value,ensure_ascii=False,indent=1 if p.name in ('builds.json','official-map.json','official-arsenal.json') else 2)
    p.write_text(raw+'\n')


def run(stage,*args):
    subprocess.run(args,cwd=stage,check=True,timeout=300)


def validate_official(key, old, data):
    if key == 'map':
        ids = {m['id'] for m in data['markers']}
        c.require(len(ids)==len(data['markers']) and all(m['id'] in ids for m in old['markers']), 'Missing or duplicate markers')
        for m in data['markers']:
            c.require(isinstance(m['id'],int) and m['id']>0 and m['category'] and
                      all(0<=m[k]<=4096 for k in ('x','y')), 'Invalid coordinates')
        for label, prior in old['details'].items():
            for field in ('paragraphs','images'):
                c.require(not prior[field] or data['details'][label][field], 'Missing map details')
    else:
        weapons = {w['name']['en']:w for w in data['weapons']}
        c.require(len(weapons)==len(data['weapons']), 'Duplicate weapons')
        for w in old['weapons']:
            row = weapons[w['name']['en']]
            c.require(row['levels']>0 and (row['image'] or not w['image']), 'Missing weapon data')
        c.require(old['camoImages'].keys() <= data['camoImages'].keys(), 'Missing camo images')


def refresh(stage,key):
    files = [stage/'src/data'/(name+'.json') for name in FILES[key]]
    old = [read(f) for f in files]
    if key=='events':
        data = [c.calendar(old[0],c.page(c.EVENTS))]
    elif key=='exfils':
        data = [c.exfils(old[0],c.page(c.EXFILS))]
    elif key=='recipes':
        data = c.recipes(*[group.copy() for group in old],c.page(c.PRINTER),c.page(c.BOXES),c.page(c.FIELD))
    elif key=='builds':
        data = [c.builds(old[0])]
    else:
        run(stage,'node',f'scripts/sync-official-{key}.mjs')
        data = [read(files[0])]
        validate_official(key,old[0],data[0])
    if key in ('map','arsenal','builds'):
        data[0]['fetched'] = old[0]['fetched']
    changed = data != old
    if changed:
        if key in ('map','arsenal','builds'):
            data[0]['fetched'] = TODAY
        for path,value,prior in zip(files,data,old):
            if value!=prior:
                dump(path,value)
    elif key in ('map','arsenal'):
        shutil.copyfile(ROOT/files[0].relative_to(stage),files[0])
    return changed


def snapshot(root):
    return {p.relative_to(root): p.read_bytes() for folder in ('src/data','public/img/official','public/img/arsenal')
            for p in (root/folder).rglob('*') if p.is_file()}


def install(before, updates):
    for rel in updates:
        dest = ROOT/rel
        c.require((dest.read_bytes() if dest.exists() else None)==before.get(rel), f'Concurrent edit: {rel}')
    # Same-directory renames keep Vite and other readers away from partial JSON.
    for rel,raw in updates.items():
        dest = ROOT/rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile(dir=dest.parent,delete=False) as tmp:
            tmp.write(raw)
        os.chmod(tmp.name,0o644)
        os.replace(tmp.name,dest)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--only',choices=list(FILES))
    parser.add_argument('--check',action='store_true',help='Validate changes without installing them')
    args = parser.parse_args()
    failures = []
    with tempfile.TemporaryDirectory(prefix='cod-intel-') as tmp:
        stage = Path(tmp)
        before = snapshot(ROOT)
        for folder in ('scripts','src','public'):
            shutil.copytree(ROOT/folder,stage/folder)
        for name in ('index.html','package.json','tsconfig.json','vite.config.ts'):
            shutil.copy2(ROOT/name,stage/name)
        (stage/'node_modules').symlink_to(ROOT/'node_modules',target_is_directory=True)
        dates = read(stage/DATES)
        for key in ([args.only] if args.only else FILES):
            print(f'Checking {key}',flush=True)
            checkpoint = snapshot(stage)
            try:
                changed = refresh(stage,key)
                if key in ('map','arsenal') and changed:
                    run(stage,'node','scripts/localize-images.mjs')
                if changed:
                    dates[key] = TODAY
                print(f'{key}: '+('updated' if changed else 'unchanged'),flush=True)
            except Exception as exc:
                print(f'{key}: kept previous data ({exc})',flush=True)
                failures.append(key)
                for rel, raw in snapshot(stage).items():
                    if rel not in checkpoint:
                        (stage/rel).unlink()
                    elif raw != checkpoint[rel]:
                        (stage/rel).write_bytes(checkpoint[rel])
        dump(stage/DATES,dates)
        updates = {p:raw for p,raw in snapshot(stage).items() if raw!=before.get(p)}
        if updates:
            print('Changed:',*[str(p) for p in updates][:18],flush=True)
            run(stage,'npm','test')
            run(stage,'npm','run','build')
            if not args.check:
                install(before, updates)
        else:
            print('No data changes')
    if failures:
        print('Failed sources: '+', '.join(failures))
        # Code 2 signals a completed run with some sources kept at their last snapshot.
        # A failed test/build or a total outage must never be treated as partial success.
        raise SystemExit(1 if args.only or len(failures) == len(FILES) else 2)


if __name__ == '__main__':
    main()
