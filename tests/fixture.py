from pathlib import Path
from urllib.parse import urlparse
def route(r):
 path=Path(__file__).resolve().parents[1]/urlparse(r.request.url).path.strip('/')
 if path.is_dir():path=path/'index.html'
 if not path.is_file():print('missing',path);r.fulfill(status=404);return
 r.fulfill(path=str(path))
