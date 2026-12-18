#!/usr/bin/env python3
"""Builds public/index.html from src/. Live mode: no prototype labels, no demo shortcuts, real API calls."""
import re, pathlib
R = pathlib.Path(__file__).parent
rd = lambda n: (R / 'src' / n).read_text(encoding='utf-8')

head = rd('head.html')
head = head.replace('<title>Emveto Growth Plan: quiz funnel prototype</title>', '<title>Brand Growth</title>')
head = re.sub(r'<meta name="claude:search"[^>]*>\n?', '', head)
head = re.sub(r'<span class="proto">[^<]*</span>', '', head)
head = head.replace('</style>', rd('about.css') + '.log{display:none}.ai{border:1px solid var(--line);border-left:4px solid var(--p);border-radius:12px;padding:6px 16px 12px;margin:22px 0;background:#faf8ff}\n</style>', 1)

import json
about = rd('about.js').replace('__ABOUT__', json.dumps(json.load(open(R/'src'/'about.json',encoding='utf-8')), ensure_ascii=False, separators=(',',':')))
engine = rd('engine.js')
engine = engine.replace("location.hash==='#demo'", 'false')
engine = engine.replace("var steps=['Reading your answers','Reading your website','Mapping audiences and creative angles','Building your funnel and budget split','Plan ready'];",
                        "var steps=['Reading your answers','Scoring your set-up','Matching fixes to your budget','Ranking what matters most','Score ready'];")
deck = rd('deck.js').replace('Payment received (prototype)', 'Payment received')
deck = deck.replace('<p class="small">Prototype: no message is sent.</p>', '')

out = (head + '\n<button class="nextcta" id="nextcta" hidden></button>\n<script>var CRO=' + rd('cro.json') + ';</script>\n'
       '<script>\n' + rd('data.js') + '\n</script>\n<script>\n' + (R / 'lib' / 'contactcheck.js').read_text(encoding='utf-8') + '\n' + rd('flag.js') + '\n' + about + '\n</script>\n<script>\n' + engine + '\n</script>\n<script>\n' + deck + '\n' + rd('media.js') + '\n' + rd('svc_data.js') + '\n' + rd('svc.js') + '\n</script>\n<script>\n' + rd('live.js') + '\n</script>\n</body>\n</html>\n')
(R / 'public').mkdir(exist_ok=True)
(R / 'public' / 'index.html').write_text(out, encoding='utf-8')
print('public/index.html', len(out), 'bytes')
import subprocess
try:
    print(subprocess.run(['node', str(R / 'scripts' / 'qnames.js')], capture_output=True, text=True, timeout=30).stdout.strip())
except Exception as e:
    print('qnames skipped:', e)
