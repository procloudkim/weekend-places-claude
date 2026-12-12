"""Check data/places.json. Prints one line per problem and exits 1 if any."""
import json
import os
import sys
import time
import urllib.request

UA = 'weekend-places-data-check/1.0 (+https://github.com/procloudkim/weekend-places-claude)'


def image_problem(url, root):
    if not url.startswith('https://'):
        return None if os.path.isfile(os.path.join(root, url)) else f'image 파일이 저장소에 없음: {url}'
    last = ''
    for attempt in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=20) as r:
                kind = r.headers.get('Content-Type', '')
                if r.status == 200 and kind.startswith('image/'):
                    return None
                last = f'응답 {r.status}, 형식 {kind or "없음"}'
        except Exception as e:  # HTTP errors, timeouts, DNS: all mean "does not open"
            last = f'{type(e).__name__}: {e}'
        time.sleep(2 * (attempt + 1))
    return f'image 가 이미지로 열리지 않음 ({last}): {url}'


def check(path):
    root = os.path.dirname(os.path.dirname(os.path.abspath(path)))
    data = json.load(open(path, encoding='utf-8'))
    problems = []
    for i, p in enumerate(data['places'], 1):
        label = f'{i}번째 장소 ({p.get("name") or "이름 없음"})'
        for key in ('region', 'name', 'desc'):
            if not isinstance(p.get(key), str) or not p[key].strip():
                problems.append(f'{label}: {key} 가 비어 있거나 없음')
        if isinstance(p.get('region'), str) and p['region'].strip() and p['region'] not in data['regions']:
            # the app only shows places whose region has a button, so a typo hides the place
            problems.append(f'{label}: region 「{p["region"]}」 가 regions 목록에 없음 (목록: {", ".join(data["regions"])})')
        if not isinstance(p.get('indoor'), bool):
            problems.append(f'{label}: indoor 가 true/false 가 아님 ({json.dumps(p.get("indoor"), ensure_ascii=False)})')
        if not isinstance(p.get('image'), str) or not p['image']:
            problems.append(f'{label}: image 가 없음')
        else:
            msg = image_problem(p['image'], root)
            if msg:
                problems.append(f'{label}: {msg}')
    return data, problems


if __name__ == '__main__':
    path = sys.argv[1] if len(sys.argv) > 1 else 'data/places.json'
    data, problems = check(path)
    for msg in problems:
        print(f'::error file={path}::{msg}' if os.environ.get('GITHUB_ACTIONS') else f'실패: {msg}')
    print(f'장소 {len(data["places"])}곳 검사, 문제 {len(problems)}건')
    sys.exit(1 if problems else 0)
