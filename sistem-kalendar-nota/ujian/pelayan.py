"""pelayan ujian: pengepala sama seperti firebase.json (termasuk CSP) + emulator dibenarkan
   python3 -I pelayan.py [port] [folder] [fail kawalan]   fail kawalan = lengah (milisaat) setiap permintaan, dibaca semula setiap kali"""
import http.server, json, os, sys, time
A=os.path.dirname(os.path.abspath(__file__)); R=os.path.join(A,'../'); H=[h for x in json.load(open(R+'firebase.json'))['hosting']['headers'] if x['source']=='**' for h in x['headers']]
PORT=int(sys.argv[1]) if len(sys.argv)>1 else 5056; FOLDER=sys.argv[2] if len(sys.argv)>2 else R+'public'; KAWAL=sys.argv[3] if len(sys.argv)>3 else None
class S(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=FOLDER,**k)
    def do_GET(s):
        if KAWAL:
            try: time.sleep(int(open(KAWAL).read())/1000)
            except Exception: pass
            print(s.path,flush=True)
        super().do_GET()
    def end_headers(s):
        for h in H:
            v=h['value']
            if h['key']=='Content-Security-Policy': v=v.replace('; upgrade-insecure-requests','').replace("connect-src 'self'","connect-src 'self' http://127.0.0.1:9099 http://127.0.0.1:8080").replace("frame-src 'self'","frame-src 'self' http://127.0.0.1:9099")
            s.send_header(h['key'],v)
        if s.path.split('?')[0].endswith(('.js','.css','.json','/','.html')): s.send_header('Cache-Control','no-cache')
        super().end_headers()
    def log_message(s,*a): pass
http.server.ThreadingHTTPServer(('127.0.0.1',PORT),S).serve_forever()
