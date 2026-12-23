import sys,io,re
from pdfminer.high_level import extract_text
data=sys.stdin.buffer.read(5000001)
if len(data)>5000000 or not data.startswith(b"%PDF-"):sys.exit(2)
page=int(sys.argv[1])
if page:
 pages=extract_text(io.BytesIO(data),page_numbers={page-1,page,page+1}).split('\f')
 order=range(len(pages))
else:
 pages=extract_text(io.BytesIO(data),maxpages=220).split('\f')
 priority=re.compile(r'operating conditions|absolute maximum|supply voltage|electrical characteristics|recommended operating|pin description|絶対最大|動作条件|電源電圧|電気的特性|主要指標|統計表',re.I)
 order=sorted(range(len(pages)),key=lambda i: (0 if i==0 else 1 if re.search(r'(?im)^.{0,16}(general operating conditions|absolute maximum ratings|recommended operating conditions)\s*$',pages[i]) else 2 if priority.search(pages[i]) else 3,i))
out='PDF text extraction. Use web_fetch with #page=N on the same URL for other pages, never redownload. Selected pages; table columns may be misaligned.\n'
for i in order:
 part=pages[i].strip()
 if part:out+=f'\n[PDF p.{(page or 1)+i}]\n{part}\n'
 if len(out)>32000:break
sys.stdout.buffer.write(out[:32000].encode('utf8'))