"""Shared, local-only Present build/release utilities. No deployment or real-workspace merge."""
from pathlib import Path
from datetime import datetime, timezone
from zipfile import ZipFile
from xml.etree import ElementTree as ET
import base64
import hashlib
import json
import re
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parent
SRC = ROOT / 'presentation-src'
OUT = ROOT / 'out'
STATE = ROOT / 'presentation-state.json'


def utc():
    return datetime.now(timezone.utc).isoformat(timespec='seconds')


def digests(path):
    data = Path(path).read_bytes()
    return {'md5': hashlib.md5(data).hexdigest(), 'sha256': hashlib.sha256(data).hexdigest(), 'bytes': len(data)}


def local_path(relative):
    p = ROOT / relative
    if p.is_symlink() or not p.resolve().is_relative_to(ROOT.resolve()):
        raise ValueError('Source path is outside the workspace or is a symlink: ' + str(relative))
    if any(x.startswith('.env') or x in {'.git', '.rehearsal'} or x.startswith('private-brand-browser-') for x in p.parts):
        raise ValueError('Not a release asset: ' + str(relative))
    return p


def read_json(path, default=None):
    return json.loads(Path(path).read_text()) if Path(path).exists() else default


def write_json(path, value):
    atomic_write(Path(path), (json.dumps(value, indent=2) + '\n').encode())


def atomic_write(path, data):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent, prefix='.' + path.name + '.', delete=False) as f:
        temp = Path(f.name)
        f.write(data)
    temp.replace(path)


def workbook_check(path):
    """Reject the known real-account feed; the handoff contains the fictional register only."""
    ns = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
    with ZipFile(path) as z:
        strings = [''.join(s.itertext()) for s in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('m:si', ns)] if 'xl/sharedStrings.xml' in z.namelist() else []
        sheets = ET.fromstring(z.read('xl/workbook.xml')).findall('m:sheets/m:sheet', ns)
        accounts = next(s for s in sheets if s.attrib['name'] == 'accounts')
        rid = accounts.attrib['{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id']
        rel = next(x for x in ET.fromstring(z.read('xl/_rels/workbook.xml.rels')) if x.attrib['Id'] == rid)
        target = rel.attrib['Target'].lstrip('/')
        if not target.startswith('xl/'):
            target = 'xl/' + target
        rows = ET.fromstring(z.read(target)).findall('m:sheetData/m:row', ns)
        def value(c):
            v = c.find('m:v', ns)
            if c.attrib.get('t') == 's': return strings[int(v.text)]
            if c.attrib.get('t') == 'inlineStr': return ''.join(c.find('m:is', ns).itertext())
            return v.text if v is not None else ''
        column = next(re.sub(r'\d', '', c.attrib['r']) for c in rows[0] if value(c) == 'id')
        ids = [value(c) for row in rows[1:] for c in row if re.sub(r'\d', '', c.attrib['r']) == column and value(c)]
    if any(x.startswith('R-') or x == 'P-RT10' for x in ids):
        raise ValueError('Real-account workbook is not permitted in this mock handoff.')
    return {'accounts': len(ids), 'real_account_markers': 0, 'fixture': 'fictional customer-360 register'}


def source_files(manifest):
    return sorted(set(['presentation-src/manifest.json', 'presentation-src/page.template'] +
        [s['file'] for s in manifest['slots']] + manifest['support_files']))


def source_hashes(manifest):
    return {name: digests(local_path(name))['sha256'] for name in source_files(manifest)}


def assemble():
    manifest = read_json(SRC / 'manifest.json')
    if digests(SRC / 'page.template')['sha256'] != manifest['base_template_sha256']:
        raise ValueError('The legacy/base template changed. Rebase deliberately; do not silently alter other tabs.')
    workbook = SRC / 'assets/c360-registers.xlsx'
    fixture = workbook_check(workbook)
    page = (SRC / 'page.template').read_bytes().decode('utf-8')
    for slot in manifest['slots']:
        marker = slot['marker']
        if page.count(marker) != 1: raise ValueError('Missing or duplicate source slot: ' + slot['id'])
        text = local_path(slot['file']).read_bytes().decode('utf-8')
        if slot.get('generated') == 'embedded-workbook':
            if text.count('__WORKBOOK_BASE64__') != 1: raise ValueError('Workbook bootstrap placeholder changed.')
            text = text.replace('__WORKBOOK_BASE64__', base64.b64encode(workbook.read_bytes()).decode('ascii'))
        page = page.replace(marker, text, 1)
    return page, manifest, fixture


def validate_html(page):
    scripts = re.findall(r'<script\b([^>]*)>(.*?)</script\s*>', page, re.S | re.I)
    count = 0
    for attrs, body in scripts:
        if re.search(r'\bsrc=', attrs) or not body.strip(): continue
        result = subprocess.run(['node', '--check'], input=body, text=True, capture_output=True, timeout=60)
        if result.returncode:
            name = re.search(r'\bid=["\']([^"\']+)', attrs)
            raise ValueError('JavaScript syntax failed: ' + (name.group(1) if name else 'inline') + '\n' + result.stderr[:2000])
        count += 1
    return count
