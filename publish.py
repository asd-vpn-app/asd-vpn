"""Создаёт релиз на GitHub, загружает файлы и включает Pages. Токен берётся из git credential и не печатается."""
import json, os, subprocess, sys, urllib.request, urllib.error

REPO = 'asd-vpn-app/asd-vpn'
VERSION = sys.argv[1]
DIST = sys.argv[2]

env = dict(os.environ, GCM_INTERACTIVE='never', GIT_TERMINAL_PROMPT='0')
out = subprocess.run(['git', 'credential', 'fill'], input='protocol=https\nhost=github.com\n\n',
                     capture_output=True, text=True, env=env, timeout=60).stdout
token = dict(l.split('=', 1) for l in out.splitlines() if '=' in l).get('password')
if not token:
    sys.exit('Нет входа в GitHub: выполните git push один раз и войдите')


def api(method, url, data=None, ctype='application/json'):
    body = json.dumps(data).encode() if isinstance(data, dict) else data
    req = urllib.request.Request(url, data=body, method=method, headers={
        'Authorization': 'Bearer ' + token, 'Accept': 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28', 'Content-Type': ctype, 'User-Agent': 'asd-vpn-release'})
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            return r.status, json.loads(r.read() or b'{}')
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read() or b'{}')


notes = open(os.path.join(DIST, 'notes.md'), encoding='utf-8').read()
st, rel = api('GET', f'https://api.github.com/repos/{REPO}/releases/tags/v{VERSION}')
if st != 200:
    st, rel = api('POST', f'https://api.github.com/repos/{REPO}/releases', {
        'tag_name': f'v{VERSION}', 'target_commitish': 'main', 'name': f'ASD VPN {VERSION}', 'body': notes})
    print('release create:', st, rel.get('html_url') or rel.get('message'))
    if st != 201:
        sys.exit(1)
else:
    print('release exists:', rel['html_url'])

have = {a['name'] for a in rel.get('assets', [])}
upload = rel['upload_url'].split('{')[0]
for name in sorted(os.listdir(DIST)):
    if name == 'notes.md' or name in have:
        continue
    data = open(os.path.join(DIST, name), 'rb').read()
    ctype = 'application/vnd.android.package-archive' if name.endswith('.apk') else 'text/plain'
    st, a = api('POST', f'{upload}?name={name}', data, ctype)
    print('upload', name, st, a.get('browser_download_url') or a.get('message'))

st, p = api('POST', f'https://api.github.com/repos/{REPO}/pages', {'source': {'branch': 'main', 'path': '/docs'}})
print('pages:', st, p.get('html_url') or p.get('message'))
