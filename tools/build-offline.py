#!/usr/bin/env python3
"""Package the existing game without new artwork, dependencies, or a build server."""
import argparse
import base64
import hashlib
import json
import mimetypes
from pathlib import Path
import re
import zipfile

parser = argparse.ArgumentParser()
parser.add_argument('--web-root', default='dist')
parser.add_argument('--html-output', help='Optional unzipped HTML for local verification')
args = parser.parse_args()
root = Path(args.web_root).resolve()
scripts = []

def production(path):
    name = path.relative_to(root).as_posix()
    return (not any(part.startswith('.') for part in Path(name).parts)
            and not name.startswith(('downloads/', 'tools/', 'assets/v22/original/', 'assets/v22/liquid_reference/'))
            and path.suffix.lower() in {'.js', '.css', '.html', '.json', '.webmanifest', '.webp', '.jpg', '.png', '.svg', '.woff2'}
            and name != 'sw.js')

files = sorted(path for path in root.rglob('*') if path.is_file() and production(path))
assets = {}
for path in files:
    if path.suffix.lower() in {'.webp', '.jpg', '.png', '.svg', '.woff2'}:
        mime = mimetypes.guess_type(path)[0] or 'application/octet-stream'
        assets[path.relative_to(root).as_posix()] = 'data:' + mime + ';base64,' + base64.b64encode(path.read_bytes()).decode()

def embed_url(match):
    path = match.group(1).strip('"\' ')
    if path not in assets:
        raise ValueError('Missing CSS asset: ' + path)
    return 'url("' + assets[path] + '")'

css = re.sub(r'url\(([^)]+)\)', embed_url, (root / 'style.css').read_text())
html = (root / 'index.html').read_text()
html = re.sub(r'<script\b[^>]*src="([^"?]+)(?:\?[^"]*)?"[^>]*></script>', lambda m: scripts.append(m.group(1)) or '', html)
html = re.sub(r'<link\b[^>]*rel="(?:manifest|preload)"[^>]*>', '', html)
html = re.sub(r'<link\b[^>]*rel="stylesheet"[^>]*>', lambda _: '<style>' + css + '</style>', html)
html = html.replace('href="assets/mark.svg"', 'href="' + assets['assets/mark.svg'] + '"')
payload = {'assets': assets, 'fixedRecipes': json.loads((root / 'fixed_recipes.json').read_text())}
inline = ['window.MoodEmbedded=' + json.dumps(payload, ensure_ascii=False, separators=(',', ':')) + ';']
inline += [(root / name).read_text() for name in scripts]
html = html.replace('</body>', '\n'.join('<script>' + re.sub(r'</script', r'<\\/script', js, flags=re.I) + '</script>' for js in inline) + '\n</body>')
html_bytes = html.encode()
downloads = root / 'downloads'
downloads.mkdir(exist_ok=True)
zip_path = downloads / 'Moodtail-Offline.zip'
instructions = '''Moodtail 完整离线版

1. 解压 ZIP，将整个文件夹保存在电脑上。
2. 用 Chrome、Edge、Firefox 或 Safari 打开 Moodtail-离线版.html。
3. 无需网络、账号、VPN、安装程序或本地服务器。

全部原料、28款限定特调、配方、动态调酒和海报导出均已内置。
如浏览器限制本地文件存储，请使用「离线与备份 → 导出酒藏与日记」保存作品。
更换浏览器、网址或文件位置时，请先导出备份，再在新位置导入。
请勿清理浏览器数据后再寻找未导出的收藏。移动端建议使用在线版缓存。

在线版：https://sadonglee6-hash.github.io/moodtail/
赠礼分享链接需要接收者联网打开；离线时可导出礼物文件分享。
'''
with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as archive:
    for name, content in [('Moodtail-离线版.html', html_bytes), ('使用说明.txt', instructions.encode())]:
        info = zipfile.ZipInfo(name, (2026, 12, 3, 0, 0, 0))
        info.compress_type = zipfile.ZIP_DEFLATED
        archive.writestr(info, content)
if args.html_output:
    Path(args.html_output).write_bytes(html_bytes)

digest = hashlib.sha256()
for path in files:
    digest.update(path.relative_to(root).as_posix().encode())
    digest.update(path.read_bytes())
template = Path(__file__).with_name('sw-template.js').read_text()
digest.update(template.encode())
version = digest.hexdigest()[:16]
worker = template.replace('__VERSION__', json.dumps(version)).replace('__FILES__', json.dumps([p.relative_to(root).as_posix() for p in files]))
(root / 'sw.js').write_text(worker)
print(json.dumps({'version':version, 'cached_files':len(files), 'cache_bytes':sum(p.stat().st_size for p in files), 'html_bytes':len(html_bytes), 'zip_bytes':zip_path.stat().st_size}))
