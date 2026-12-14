#!/usr/bin/env python3
"""Build Polish pages and legacy Polish-default aliases from the English pages.
Requires: python -m pip install -r scripts/requirements.txt
"""
from pathlib import Path
from urllib.parse import urlparse, urljoin
import copy
import json
import re
from bs4 import BeautifulSoup, Comment, Doctype

ROOT = Path(__file__).resolve().parents[1]
ROUTES = ['', 'contact/', 'privacy/', 'terms/', 'delete-account/']
CATALOG = json.loads((ROOT / 'localization/pl.json').read_text())

def norm(value):
    return ' '.join(value.split())

def translated(value, group='text'):
    key = norm(value)
    if not re.search('[a-zA-Z]', key):
        return value
    result = CATALOG[group].get(key)
    if not result:
        raise ValueError(f'Missing Polish {group} translation: {key}')
    return result

def set_metadata(soup, route, language):
    url = f'https://kuddos.me/{language}/{route}'
    soup.html['lang'] = language
    soup.select_one('link[rel=canonical]')['href'] = url
    for old in soup.select('link[hreflang], meta[property="og:locale"], meta[property="og:locale:alternate"]'):
        old.decompose()
    for code, destination in [('pl', 'pl'), ('en', 'en'), ('x-default', 'pl')]:
        soup.head.append(soup.new_tag('link', rel='alternate', hreflang=code, href=f'https://kuddos.me/{destination}/{route}'))
    for key, value in [('og:locale', 'pl_PL' if language == 'pl' else 'en_US'), ('og:locale:alternate', 'en_US' if language == 'pl' else 'pl_PL')]:
        soup.head.append(soup.new_tag('meta', property=key, content=value))
    og_url = soup.select_one('meta[property="og:url"]')
    if og_url:
        og_url['content'] = url
    for old in soup.select('.language-switch'):
        old.decompose()
    switch = soup.new_tag('div', attrs={'class':'language-switch', 'role':'group', 'aria-label':'Język strony' if language == 'pl' else 'Website language'})
    for code, label in [('en','English'),('pl','Polski')]:
        a = soup.new_tag('a', href=f'/{code}/{route}', hreflang=code, lang=code, attrs={'data-language':code,'aria-label':label})
        if language == code:
            a['aria-current'] = 'true'
        a.string = code.upper()
        switch.append(a)
    soup.select_one('.nav').append(switch)

def build_polish(english, route):
    soup = copy.deepcopy(english)
    # Paragraphs are translated as complete units, preserving their meaning and links.
    for p in soup.select('.legal-copy p'):
        html = translated(p.get_text(' ', strip=True), 'paragraphs')
        p.clear()
        for child in list(BeautifulSoup(html, 'html.parser').contents):
            p.append(child)
        p['data-translated-paragraph'] = ''
    for n in list(soup.find_all(string=True)):
        if isinstance(n, (Comment, Doctype)) or n.parent.name in ['style','script']:
            continue
        if n.find_parent(attrs={'data-translated-paragraph':True}) or n.find_parent(class_='language-switch'):
            continue
        if norm(n):
            original = str(n)
            result = translated(original)
            # Keep whitespace between inline elements, but discard indentation.
            n.replace_with((' ' if original[0].isspace() else '') + result + (' ' if original[-1].isspace() else ''))
    for tag in soup.find_all(True):
        if tag.find_parent(class_='language-switch') or 'language-switch' in tag.get('class',[]):
            continue
        for attr in ['aria-label','alt','title','placeholder']:
            if tag.get(attr):
                tag[attr] = translated(tag[attr])
        if tag.name == 'meta' and (tag.get('name') == 'description' or tag.get('property') in ['og:title','og:description']):
            tag['content'] = translated(tag['content'])
        if tag.name == 'a' and tag.get('href','').startswith('/en/'):
            tag['href'] = '/pl/' + tag['href'][4:]
    for p in soup.select('[data-translated-paragraph]'):
        del p['data-translated-paragraph']
    # Polish grammatical case depends on the surrounding sentence.
    faq_privacy = soup.select_one('#faq a[href="/pl/privacy/"]')
    if faq_privacy:
        faq_privacy.string = 'Politykę prywatności'
    for node in soup.select('.gallery-hint'):
        node.append(' Zrzuty przedstawiają angielską wersję aplikacji.')
    homepage_script = soup.select_one('script[src="/js/kuddos.js"]')
    if homepage_script:
        homepage_script.insert_before(soup.new_tag('script', src='/js/kuddos-pl.js', defer=''))
    set_metadata(soup, route, 'pl')
    return soup

def main():
    outputs = {}
    for route in ROUTES:
        source = ROOT / 'en' / route / 'index.html'
        english = BeautifulSoup(source.read_text(), 'html.parser')
        set_metadata(english, route, 'en')
        if route in ('terms/', 'privacy/'):
            # Both versions come directly from the published bilingual admin content.
            polish = BeautifulSoup((ROOT / 'pl' / route / 'index.html').read_text(), 'html.parser')
            set_metadata(polish, route, 'pl')
        else:
            polish = build_polish(english, route)
        outputs[source] = str(english) + '\n'
        outputs[ROOT / 'pl' / route / 'index.html'] = str(polish) + '\n'
        # Existing root URLs always enter Polish. The complete Polish HTML also works
        # without JS, while the redirect preserves deep links and query parameters.
        alias = copy.deepcopy(polish)
        script = alias.new_tag('script')
        script.string = f'location.replace({json.dumps("/pl/" + route)} + location.search + location.hash);'
        alias.head.insert(1, script)
        nojs = alias.new_tag('noscript')
        nojs.append(alias.new_tag('meta', attrs={'http-equiv':'refresh','content':f'0; url=/pl/{route}'}))
        alias.head.insert(2, nojs)
        outputs[ROOT / route / 'index.html'] = str(alias) + '\n'
    # Only interactive copy is loaded at runtime; legal translations stay in HTML.
    dynamic = {key:CATALOG['text'].get(key) or CATALOG['dynamic'][key] for key in CATALOG['dynamic']}
    outputs[ROOT / 'js/kuddos-pl.js'] = '// Generated by scripts/build_locales.py.\nwindow.KuddosPolish = ' + json.dumps(dynamic, ensure_ascii=False, indent=2) + ';\n'
    for path, content in outputs.items():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content)
    print(f'Generated {len(ROUTES)} English/Polish page pairs and Polish-default aliases.')

if __name__ == '__main__':
    main()
