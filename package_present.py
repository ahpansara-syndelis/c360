#!/usr/bin/env python3
"""Package the immutable PROD release, never current unapproved DEV or unrelated workspace files."""
from zipfile import ZipFile, ZIP_DEFLATED
from pathlib import Path
import json
from present_workflow import ROOT, OUT, STATE, digests, read_json, utc

if __name__=='__main__':
    state=read_json(STATE)
    if not state or not state.get('prod'):raise ValueError('No local PROD checkpoint. Promote an approved DEV first.')
    rid=state['prod']['release_id'];release_dir=ROOT/'releases'/rid
    if not release_dir.resolve().is_relative_to((ROOT/'releases').resolve()):raise ValueError('Invalid release path.')
    release=read_json(release_dir/'release.json')
    if not release or digests(OUT/'present-prod.html')['sha256']!=release['html']['sha256']:raise ValueError('PROD does not match its immutable release.')
    listed=set(release['files']);actual={str(f.relative_to(release_dir)) for f in release_dir.rglob('*') if f.is_file()}
    if actual!=listed|{'release.json'}:raise ValueError('Unexpected/missing files in release; inspect before packaging.')
    files={}
    for name,expected in release['files'].items():
        p=release_dir/name
        if p.is_symlink() or not p.resolve().is_relative_to(release_dir.resolve()):raise ValueError('Unsafe release path: '+name)
        if any(x.startswith('.env') or x in {'.git','.rehearsal'} or x.startswith('private-brand-browser-') for x in p.parts):raise ValueError('Not a handoff asset: '+name)
        if digests(p)['sha256']!=expected:raise ValueError('Immutable release file changed: '+name)
        target='out/present-prod.html' if name=='present-prod.html' else name
        files[target]=p
        # Carry the frozen release itself so the dev/prod workflow can continue after handoff.
        files['releases/'+rid+'/'+name]=p
    files['releases/'+rid+'/release.json']=release_dir/'release.json'
    # Seed the portable DEV lane from APPROVED PROD, never the working/unapproved DEV file.
    files['out/present-dev.html']=release_dir/'present-prod.html'
    qa=ROOT/'qa-evidence/workflow-prod.json'
    if qa.exists():
        q=read_json(qa)
        if q.get('sha256')==release['html']['sha256'] and q.get('source_sha256')==release['source_sha256'] and not q.get('findings') and not q.get('errors'):
            files['qa-evidence/workflow-prod.json']=qa
    info={'schema':1,'created_at':utc(),'release_id':rid,'kind':'local-reference-not-live-production',
          'entrypoint':'out/present-prod.html','files':{n:digests(p) for n,p in sorted(files.items())}}
    target=OUT/'present-prod-handoff.zip'
    with ZipFile(target,'w',ZIP_DEFLATED,compresslevel=6) as z:
        for name,p in sorted(files.items()):z.write(p,name)
        z.writestr('PACKAGE_MANIFEST.json',json.dumps(info,indent=2)+'\n')
    print('Handoff package',target,'files',len(files)+1,'bytes',target.stat().st_size,'release',rid)
