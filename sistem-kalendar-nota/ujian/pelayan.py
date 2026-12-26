"""pelayan ujian: pengepala sama seperti firebase.json (termasuk CSP) + emulator dibenarkan"""
import http.server, json, os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../'); H=[h for x in json.load(open(R+'firebase.json'))['hosting']['headers'] if x['source']=='**' for h in x['headers']]
class S(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=R+'public',**k)
    def end_headers(s):
        for h in H:
            v=h['value']
            if h['key']=='Content-Security-Policy': v=v.replace('; upgrade-insecure-requests','').replace("connect-src 'self'","connect-src 'self' http://127.0.0.1:9099 http://127.0.0.1:8080").replace("frame-src 'self'","frame-src 'self' http://127.0.0.1:9099")
            s.send_header(h['key'],v)
        super().end_headers()
    def log_message(s,*a): pass
http.server.ThreadingHTTPServer(('127.0.0.1',5056),S).serve_forever()
