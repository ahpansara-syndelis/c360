#!/usr/bin/env python3
"""Optional loopback server for only the two official presentation HTMLs.
They embed their fictional workbook, so no other workspace/private files are served.
"""
from pathlib import Path
import argparse
import http.server
import urllib.parse

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--root',default=str(Path(__file__).resolve().parent/'out'));p.add_argument('--port',type=int,default=8773);a=p.parse_args()
    root=Path(a.root).resolve()
    allowed={'/present-dev.html':'present-dev.html','/present-prod.html':'present-prod.html'}
    class Handler(http.server.BaseHTTPRequestHandler):
        def send_file(self,body=True):
            key=urllib.parse.unquote(urllib.parse.urlsplit(self.path).path)
            if key=='/':key='/present-dev.html' if (root/'present-dev.html').is_file() else '/present-prod.html'
            name=allowed.get(key);f=root/name if name else None
            if not f or f.is_symlink() or not f.is_file():self.send_error(404);return
            self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8');self.send_header('Content-Length',str(f.stat().st_size));self.end_headers()
            if body:
                with f.open('rb') as src:
                    import shutil
                    shutil.copyfileobj(src,self.wfile)
        def do_GET(self):self.send_file()
        def do_HEAD(self):self.send_file(False)
    print(f'Present DEV/PROD only: http://127.0.0.1:{a.port}/',flush=True)
    http.server.ThreadingHTTPServer(('127.0.0.1',a.port),Handler).serve_forever()
