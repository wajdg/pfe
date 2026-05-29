import urllib.request
urls = [
 'http://127.0.0.1:8000/uploads/models/bmw-x1.glb',
 'http://127.0.0.1:8000/uploads/models/mercedes-a.glb',
 'http://127.0.0.1:8000/uploads/models/audi-a3.glb',
]
for url in urls:
    try:
        req = urllib.request.Request(url, method='HEAD')
        with urllib.request.urlopen(req, timeout=5) as r:
            print(url, r.status, r.getheader('Content-Type'))
    except Exception as e:
        print(url, 'ERROR', e)
