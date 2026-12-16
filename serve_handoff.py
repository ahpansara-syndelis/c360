#!/usr/bin/env python3
"""Portable loopback preview; only canonical HTML, selected out media and exact read-only reference assets."""
from pathlib import Path
import argparse,http.server,urllib.parse,mimetypes
ROOT=Path(__file__).resolve().parent

def choose(raw):
 path=urllib.parse.unquote(urllib.parse.urlsplit(raw).path)
 if '\\' in path or '..' in Path(path).parts:return None
 if path=='/':path='/present-dev.html'
 fixed={'/present-dev.html':'out/present-dev.html','/present-prod.html':'out/present-prod.html','/c360-registers.xlsx':'presentation-src/assets/c360-registers.xlsx','/references/round5/sentinel-round5.html':'references/round5/sentinel-round5.html','/references/round5/c360-registers.xlsx':'references/round5/c360-registers.xlsx','/references/brand/clean-mesh-reference.mp4':'references/brand/clean-mesh-reference.mp4'}
 name=fixed.get(path)
 if not name and path.startswith('/shots/') and Path(path).suffix.lower() in {'.png','.jpg','.jpeg'}:name='out'+path
 if not name and path.startswith('/media/') and Path(path).suffix.lower() in {'.webm','.mp4'}:name='out'+path
 if not name:return None
 p=ROOT/name
 return p if p.is_file() and not p.is_symlink() and p.resolve().is_relative_to(ROOT.resolve()) else None
class Handler(http.server.BaseHTTPRequestHandler):
 def send_file(self,body):
  p=choose(self.path)
  if not p:self.send_error(404,'Not a public handoff preview asset.');return
  self.send_response(200);self.send_header('Content-Type',mimetypes.guess_type(p.name)[0] or 'application/octet-stream');self.send_header('Content-Length',str(p.stat().st_size));self.send_header('Cache-Control','no-store');self.end_headers()
  if body:
   import shutil
   with p.open('rb') as f:shutil.copyfileobj(f,self.wfile)
 def do_GET(self):self.send_file(True)
 def do_HEAD(self):self.send_file(False)
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--port',type=int,default=8772);a=p.parse_args()
 print('Portable Present: http://127.0.0.1:'+str(a.port)+'/present-dev.html?quick#a/P-002',flush=True)
 http.server.ThreadingHTTPServer(('127.0.0.1',a.port),Handler).serve_forever()
