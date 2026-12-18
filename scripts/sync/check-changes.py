"""Reject all staged changes outside the generated snapshot set before auto-merge."""
import json
import re
import subprocess

SNAPSHOTS = {
    'src/data/local-images.json',
    'src/data/sync-dates.json',
    'src/data/dmz/event-calendar.json',
    'src/data/dmz/fob-recipes.json',
    'src/data/dmz/hajin-exfils-update.json',
    'src/data/dmz/official-map.json',
    'src/data/dmz/x01-recipes.json',
    'src/data/mp/builds.json',
    'src/data/mp/official-arsenal.json',
}


def verify(path, mode, content):
    if mode != '100644':
        raise ValueError(f'Unexpected change type: {path}')
    if path in SNAPSHOTS:
        json.loads(content)
    elif re.fullmatch(r'public/img/(arsenal|official)/[a-zA-Z0-9_.-]+\.webp', path):
        if content[:4] != b'RIFF' or content[8:12] != b'WEBP':
            raise ValueError(f'Invalid WebP: {path}')
    else:
        raise ValueError(f'Not a generated snapshot: {path}')


if __name__ == '__main__':
    raw = subprocess.check_output(['git','diff','--cached','--raw','--no-renames','--no-abbrev','-z'])
    parts = raw.split(b'\0')
    for i in range(0, len(parts)-1, 2):
        _, mode, _, oid, status = parts[i].decode().split()
        path = parts[i+1].decode()
        if status not in ('A','M'):
            raise ValueError(f'Unsupported change: {path}')
        verify(path, mode, subprocess.check_output(['git','cat-file','blob',oid]))
