#!/usr/bin/env python3
"""Writes the latest headlines into the pages listed in SLOTS, between <!--news:x--> and <!--/news:x-->.
joshsfinance.com collects, filters and ranks the headlines every hour; this only copies the ones this site needs.
news.js does the same in the visitor's browser, so people see fresh headlines even between runs."""
import html, json, os, re, sys, urllib.request
from datetime import datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCE = 'https://raw.githubusercontent.com/BeforeTheAI/joshsfinance-site/main/data/news.json'
SITE = 'https://beforethetrade.com'
CATS = ['stocks', 'crypto']
SLOTS = {'index.html': 3, 'news/index.html': 99}   # page: headlines per category
LABEL = {'crypto': 'Crypto', 'stocks': 'Stocks', 'ai': 'AI'}
e = lambda s: html.escape(str(s), quote=True)

def day(iso, f): return datetime.strptime(iso, '%Y-%m-%dT%H:%M:%SZ').strftime(f)

def story(i):
    also = i.get('also') or []
    also = f'<span>Also covered by {e(" and ".join([", ".join(also[:-1]), also[-1]] if len(also) > 1 else also))}</span>' if also else ''
    return (f'<li data-cat="{i["cat"]}"><a href="{e(i["url"])}" target="_blank" rel="noopener">{e(i["title"])}</a><p><span class="tag {i["cat"]}">{LABEL[i["cat"]]}</span>'
            f'<span>{e(i["source"])}</span><time datetime="{i["date"]}">{day(i["date"], "%b %-d")}</time>{also}</p></li>')

def main():
    raw = open(sys.argv[1]).read() if len(sys.argv) > 1 else urllib.request.urlopen(SOURCE, timeout=20).read(4_000_000)
    news = json.loads(raw)
    items = [i for i in news['items'] if i['cat'] in LABEL and i['url'].startswith('https://')]
    changed = False
    for page, per in SLOTS.items():
        got = sorted((i for c in CATS for i in [x for x in items if x['cat'] == c][:per]), key=lambda i: -i['score'])
        if len(got) < 3: print(page, 'too few headlines, left alone'); continue
        block = (f'<!--news--><ol class="news" data-news="{",".join(CATS)}" data-per="{per}" data-updated="{news["updated"]}">{"".join(map(story, got))}</ol>'
                 f'<p class="note">Last new headline added <time data-last datetime="{news["updated"]}">{day(news["updated"], "%b %-d, %Y")}</time>.</p><!--/news-->')
        path = os.path.join(ROOT, page); old = open(path, encoding='utf-8').read()
        new, n = re.subn(r'<!--news-->.*?<!--/news-->', lambda m: block, old, flags=re.S)
        if n != 1: raise SystemExit(f'{page}: expected one news slot, found {n}')
        # "updated" also moves when only this site's unused categories change: compare the stories themselves
        same = lambda s: re.findall(r'<li data-cat=.*?</li>', re.search(r'<!--news-->.*?<!--/news-->', s, re.S).group(0), re.S)
        if same(new) != same(old): open(path, 'w', encoding='utf-8').write(new); changed = True
    if changed:
        path = os.path.join(ROOT, 'sitemap.xml'); s = open(path).read()
        open(path, 'w').write(re.sub(r'(<loc>' + re.escape(SITE) + r'/news/</loc><lastmod>)[^<]*', lambda m: m.group(1) + day(news['updated'], '%Y-%m-%d'), s))
    print('updated' if changed else 'nothing new')

if __name__ == '__main__': main()
