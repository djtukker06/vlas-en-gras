import http.server, os
ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'versie-2')

class H(http.server.SimpleHTTPRequestHandler):
    """Lokale voorbeeldserver. Stuurt bij elk bestand mee dat de browser het niet mag bewaren,
    zodat een herlaad altijd de nieuwste opmaak toont."""
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, max-age=0")
        super().end_headers()
    def send_head(self):
        # geen 304 op basis van een oud tijdstempel: altijd het bestand zelf sturen
        for h in ("If-Modified-Since", "If-None-Match"):
            if h in self.headers: del self.headers[h]
        return super().send_head()

http.server.ThreadingHTTPServer.allow_reuse_address = True
http.server.ThreadingHTTPServer(("127.0.0.1", 4174), H).serve_forever()
