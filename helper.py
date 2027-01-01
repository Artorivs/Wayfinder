"""Optional loopback-only PDF / image extraction. No uploaded file is retained."""
import os, subprocess, tempfile
from pathlib import Path
from http.server import BaseHTTPRequestHandler, HTTPServer

ROOT = Path(__file__).resolve().parent
HOST = '127.0.0.1'
PORT = 8765
ORIGIN = f'http://{HOST}:{PORT}'

def run(*cmd):
    return subprocess.run(cmd, check=True, capture_output=True, timeout=60, env={**os.environ,"OMP_THREAD_LIMIT":"1"}).stdout.decode('utf-8')

def extract(data):
    if len(data) > 8_000_000:
        raise ValueError('Size')
    with tempfile.TemporaryDirectory() as d:
        path = Path(d) / 'source'
        path.write_bytes(data)
        def ocr(img):
            return run('tesseract',str(img),'stdout','-l',os.getenv('WF_LANG','chi_sim'))
        if data.startswith(b'%PDF-'):
            text = run('pdftotext','-f','1','-l','12','-enc','UTF-8',str(path),'-')
            if not text.strip():
                subprocess.run(['pdftoppm','-f','1','-l','3','-scale-to','2000','-png',str(path),d+'/pg'],check=True,timeout=25,capture_output=True)
                text='\n'.join(ocr(str(img)) for img in sorted(Path(d).glob('pg*.png')))
        elif data.startswith((b'\x89PNG\r\n\x1a\n',b'\xff\xd8\xff')):
            text=ocr(path)
        else:
            raise ValueError('Format')
        if not text.strip():
            raise ValueError('Empty')
        return text[:12000]

class Handler(BaseHTTPRequestHandler):
    def reply(self,data,kind='text/plain'):
        self.send_response(200)
        self.send_header('Content-Type',kind+'; charset=utf-8')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('X-Frame-Options','DENY')
        self.send_header('Cache-Control','no-store')
        self.end_headers()
        self.wfile.write(data)
    def do_GET(self):
        files={'Wayfinder.html':'text/html','icon192.png':'image/png','icon512.png':'image/png','sw.js':'text/javascript','manifest.webmanifest':'application/manifest+json'}
        name='Wayfinder.html' if self.path=='/' else self.path[1:]
        if self.headers.get('Host')!=f'{HOST}:{PORT}' or name not in files:
            return self.send_error(404)
        self.reply((ROOT/name).read_bytes(),files[name])
    def do_POST(self):
        if self.path!='/extract' or self.headers.get('Host')!=f'{HOST}:{PORT}' or self.headers.get('Origin')!=ORIGIN or self.headers.get('X-Wayfinder')!='extract':
            return self.send_error(403)
        try:
            n=int(self.headers.get('Content-Length','0'))
            if not 0<n<=8_000_000:
                return self.send_error(413)
            self.reply(extract(self.rfile.read(n)).encode())
        except (OSError,ValueError,subprocess.SubprocessError):
            self.send_error(422)
    def log_message(self,*args):
        pass

if __name__=='__main__':
    print('Open '+ORIGIN+' in a browser. Stop with Ctrl+C.',flush=True)
    HTTPServer((HOST,PORT),Handler).serve_forever()
