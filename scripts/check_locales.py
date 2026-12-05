#!/usr/bin/env python3
"""Check localized pages, assets, language links, anchors, and default entry points."""
from pathlib import Path
from urllib.parse import urlparse, unquote
from bs4 import BeautifulSoup
import json
from build_locales import ROOT, ROUTES

errors = []
cache = {}
def parse(path):
    if path not in cache:
        cache[path] = BeautifulSoup(path.read_text(), 'html.parser')
    return cache[path]

for language in ['en', 'pl']:
    for route in ROUTES:
        file = ROOT / language / route / 'index.html'
        soup = parse(file)
        expected = f'https://kuddos.me/{language}/{route}'
        assert soup.html['lang'] == language, file
        assert soup.select_one('link[rel=canonical]')['href'] == expected, file
        assert len(soup.select('link[hreflang]')) == 3, file
        assert len(soup.select('[data-language][aria-current=true]')) == 1, file
        for code in ['en', 'pl']:
            assert soup.select_one(f'[data-language={code}]')['href'] == f'/{code}/{route}', file
        ids = [tag['id'] for tag in soup.select('[id]')]
        assert len(ids) == len(set(ids)), f'Duplicate IDs: {file}'
        for tag in soup.find_all(True):
            for attr in ['href', 'src', 'poster', 'data-motion-video', 'data-still', 'data-animated']:
                value = tag.get(attr)
                if not value:
                    continue
                url = urlparse(value)
                if url.scheme or url.netloc:
                    continue
                target = (ROOT / unquote(url.path).lstrip('/')) if url.path.startswith('/') else (file.parent / unquote(url.path)) if url.path else file
                if target.is_dir():
                    target /= 'index.html'
                if not target.exists():
                    errors.append(f'{file.relative_to(ROOT)}: missing {value}')
                elif target.suffix == '.html' and url.fragment and not parse(target).find(id=unquote(url.fragment)):
                    errors.append(f'{file.relative_to(ROOT)}: missing anchor {value}')
                if tag.name == 'a' and url.path and target.suffix == '.html' and not tag.has_attr('data-language'):
                    if not url.path.startswith(f'/{language}/'):
                        errors.append(f'{file.relative_to(ROOT)}: leaves language via {value}')
        for p in soup.select('.legal-copy p'):
            assert p.get_text(strip=True), f'Empty legal paragraph: {file}'

for route in ROUTES:
    default = parse(ROOT / route / 'index.html')
    assert default.html['lang'] == 'pl'
    assert f'location.replace("/pl/{route}"' in str(default)
    assert default.select_one('noscript meta')['content'] == f'0; url=/pl/{route}'
    for selector in ['.legal-copy p', '.legal-section']:
        assert len(parse(ROOT/'en'/route/'index.html').select(selector)) == len(parse(ROOT/'pl'/route/'index.html').select(selector))

catalog = json.loads((ROOT/'localization/pl.json').read_text())
assert all(catalog['text'].values()) and all(catalog['paragraphs'].values())
assert all(catalog['text'].get(key) or value for key, value in catalog['dynamic'].items())
assert not errors, '\n'.join(errors)
print('Passed: 10 localized pages, 5 Polish-default aliases, local assets, language routes, anchors, metadata, and complete translations.')
