#!/usr/bin/env python3
"""Freeze DEV into a local PROD checkpoint only with an explicit approval and matching QA.
This never commits, deploys, or merges the real project.
"""
import argparse
from datetime import datetime, timezone
import re
import shutil
from present_workflow import ROOT, OUT, SRC, STATE, atomic_write, digests, local_path, read_json, source_files, source_hashes, utc, write_json

ROOT_FILES=['README.md','PRESENT_HANDOFF.md','CLAUDE.md','AGENTS.md','WORKLOG.md','present_workflow.py','build_present.py','promote_present.py','package_present.py','verify_present_workflow.py','serve_present.py']
DOCS=['PRESENT_PRODUCT.md','PRESENT_ARCHITECTURE.md','PRESENT_QA.md','PRESENT_KNOWN_ISSUES.md','PRESENT_MERGE_HANDOFF.md','PRESENT_WORKFLOW.md','PRESENT_BRAND.md']
QA_FILES=['present-all-verification.json','present-full-verification.json','present-brief-verification.json','present-agg-verification.json','present-brand-motion-verification.json','present-config-verification.json','present-config-refined-verification.json','present-welcome-verification.json','present-welcome-health-verification.json','snapshot-options.json','metric-access.json','config-restored.json','save-resume.json','finalization.json','chart-layout.json','deals-decisions.json','self-profile-health.json','clv-layout.json','metric-hierarchy.json','three-zone.json','motion-tooltips.json','mark-motion.json','mark-motion-media.json','mark-motion-media-full.json','controlled-mark-frames-fixed.json','controlled-mark-frames-synced.json','compact-tooltips.json','tooltip-pointer-paths.json','tooltip-repair-media.json','breakdown-tooltips.json','tooltip-toggle.json','workflow-latest.json']


def check_gate(state):
    dev=OUT/'present-dev.html';manifest=read_json(SRC/'manifest.json');qa=read_json(ROOT/'qa-evidence/workflow-latest.json')
    if not state or not state.get('dev') or not qa:raise ValueError('Build DEV and run verify_present_workflow.py before promotion.')
    actual=digests(dev)
    if actual['sha256']!=state['dev']['sha256'] or actual['sha256']!=qa.get('sha256'):raise ValueError('QA does not match the current DEV HTML.')
    if qa.get('findings') or qa.get('errors'):raise ValueError('QA has unresolved findings/errors.')
    if qa.get('source_sha256')!=source_hashes(manifest):raise ValueError('Source changed after QA; rebuild and verify.')
    return manifest,qa,actual


def main():
    p=argparse.ArgumentParser();p.add_argument('--approval',required=True,help='The actual user approval or initialization request, not an invented approval.')
    p.add_argument('--label',default='approved');p.add_argument('--initialize',action='store_true');p.add_argument('--dry-run',action='store_true');a=p.parse_args()
    if not a.approval.strip():p.error('A nonempty actual approval is required.')
    state=read_json(STATE);manifest,qa,actual=check_gate(state);prod=OUT/'present-prod.html'
    if a.initialize and (prod.exists() or state.get('prod')):raise ValueError('PROD already exists. Initialization cannot overwrite it.')
    if not a.initialize and not state.get('prod'):raise ValueError('Use --initialize for the first requested checkpoint.')
    if state.get('prod') and digests(prod)['sha256']!=state['prod']['sha256']:raise ValueError('PROD was modified outside promotion; inspect it before proceeding.')
    for name in ROOT_FILES:assert (ROOT/name).is_file(),'Missing handoff file: '+name
    for name in DOCS:assert (ROOT/'docs'/name).is_file(),'Missing documentation: '+name
    if a.dry_run:print('Promotion gate PASS; dry run, no files written.');return
    slug=re.sub(r'[^a-z0-9-]+','-',a.label.lower()).strip('-')[:48] or 'approved'
    rid=datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ')+'-'+slug
    dest=ROOT/'releases'/rid;dest.mkdir(parents=True,exist_ok=False)
    files=['presentation-src/manifest.json','presentation-src/page.template']+source_files(manifest)
    files=sorted(set(files))
    for name in files:
        if not name.startswith('presentation-src/'):raise ValueError('Invalid source whitelist entry.')
        src=local_path(name);target=dest/name;target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(src,target)
    for name in ROOT_FILES:shutil.copyfile(ROOT/name,dest/name)
    for name in DOCS:
        target=dest/'docs'/name;target.parent.mkdir(exist_ok=True);shutil.copyfile(ROOT/'docs'/name,target)
    # Carry the feature review/decision document when present; it does not approve the experiment.
    for name in ['PRESENT_SNAPSHOT_OPTIONS.md','PRESENT_ACCESS_REQUESTS.md','PRESENT_CONFIG_HEADER.md','PRESENT_SAVE_RESUME.md','PRESENT_FINALIZATION.md','PRESENT_CHART_LAYOUT.md','PRESENT_DEALS_DECISIONS.md','PRESENT_SELF_PROFILE.md','PRESENT_CLV_LAYOUT.md','PRESENT_METRIC_HIERARCHY.md','PRESENT_THREE_ZONE_LAYOUT.md','PRESENT_TOOLTIPS_MOTION.md','PRESENT_DATA_MARK_MOTION.md','PRESENT_COMPACT_TOOLTIPS.md','PRESENT_TOOLTIP_POINTER_REPAIR.md','PRESENT_BREAKDOWN_TOOLTIPS.md','PRESENT_TOOLTIP_TOGGLE.md']:
        optional=ROOT/'docs'/name
        if optional.is_file():shutil.copyfile(optional,dest/'docs'/optional.name)
    for name in QA_FILES:
        f=ROOT/'qa-evidence'/name
        if not f.is_file():continue
        if f.is_symlink():raise ValueError('QA symlink is not a handoff asset.')
        target=dest/'qa-evidence'/f.name;target.parent.mkdir(exist_ok=True);shutil.copyfile(f,target)
    shutil.copyfile(OUT/'present-dev.html',dest/'present-prod.html')
    release={'schema':1,'release_id':rid,'created_at':utc(),'kind':'local-presentation-reference-not-deployment',
      'approval':{'text':a.approval,'type':'workflow-initialization' if a.initialize else 'explicit-change-approval'},
      'html':{'path':'present-prod.html',**actual},'source_sha256':source_hashes(manifest),
      'qa_target':qa['target'],'qa_sha256':qa['sha256'],'pending_decisions':manifest.get('pending_decisions',[]),
      'previous_release':state.get('prod',{}).get('release_id') if state.get('prod') else None}
    state['prod']={'path':'out/present-prod.html','release_id':rid,'promoted_at':release['created_at'],**actual}
    state.setdefault('history',[]).append({'release_id':rid,'sha256':actual['sha256'],'at':release['created_at'],'approval_type':release['approval']['type']})
    write_json(dest/'presentation-state.json',state)
    release['files']={str(f.relative_to(dest)):digests(f)['sha256'] for f in sorted(dest.rglob('*')) if f.is_file()}
    write_json(dest/'release.json',release)
    atomic_write(prod,(dest/'present-prod.html').read_bytes())
    write_json(STATE,state)
    print('Local PROD frozen:',prod,'release',rid,'md5',actual['md5'],'No real-project merge or deployment.')

if __name__=='__main__':main()
