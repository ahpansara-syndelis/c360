#!/usr/bin/env python3
"""Build ONLY present-dev.html from canonical source. Never writes the production snapshot."""
from present_workflow import OUT, STATE, assemble, atomic_write, digests, read_json, source_hashes, utc, validate_html, write_json

if __name__ == '__main__':
    prod=OUT/'present-prod.html'
    before=digests(prod) if prod.exists() else None
    current=read_json(STATE)
    dev=OUT/'present-dev.html'
    if dev.exists() and current and current.get('dev') and digests(dev)['sha256']!=current['dev']['sha256']:
        raise ValueError('DEV HTML was edited outside the builder. Inspect and move those edits into canonical source before rebuilding.')
    page,manifest,fixture=assemble()
    count=validate_html(page)
    target=OUT/'present-dev.html';atomic_write(target,page.encode())
    state=read_json(STATE,{'schema':1,'prod':None,'history':[]})
    state['dev']={'path':'out/present-dev.html','built_at':utc(),**digests(target),'inline_scripts_checked':count,
                  'source_sha256':source_hashes(manifest),'fixture':fixture}
    write_json(STATE,state)
    assert (digests(prod) if prod.exists() else None)==before,'Production file changed during dev build.'
    print('DEV built',target,'md5',state['dev']['md5'],'scripts',count,'PROD unchanged')
