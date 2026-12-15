import json,os,shutil
d=open('/tmp/ma/v4/data4.json').read().replace('<','\\u003c')
h=open('/tmp/ma/v4/head.html').read();a=open('/tmp/ma/v4/app.js').read()
html=h+'<script>const D='+d+';</script>\n<script>\n'+a+'\n</script>\n</body>\n</html>\n'
for ch in ['−','–','—']:
    assert ch not in html,repr(ch)
open('/home/user/ma4/index.html','w').write(html)
print(len(html))
