#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import urllib.request, urllib.parse, ssl, re, json, os, time
from datetime import datetime

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

DATA_DIR = "/var/www/jiayuguan/monitor"
os.makedirs(DATA_DIR, exist_ok=True)
HEADERS = {"User-Agent": "Mozilla/5.0"}

KEYWORDS = ["合同纠纷", "交通事故", "离婚", "工伤", "借贷", "欠款", "赔偿", "股权", "工程", "租赁", "劳务", "买卖"]

def fetch(url, timeout=20):
    for retry in range(3):
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            resp = urllib.request.urlopen(req, context=ctx, timeout=timeout)
            return resp.read().decode("utf-8", errors="replace")
        except:
            if retry < 2: time.sleep(2)
    return None

def scrape_sources():
    results = []
    jyg = chr(23478)+chr(23532)+chr(20851)+chr(24066)
    sources = [
        ("嘉峪关市政府", "https://www.jyg.gov.cn"),
        ("人民法院公告网", "https://rmfygg.court.gov.cn/web/notice/search?searchWord=" + urllib.parse.quote(jyg) + "&pageNum=1&pageSize=20"),
    ]
    for name, url in sources:
        print("  [fetch] " + name)
        html = fetch(url, 15)
        if html:
            results.append({"source": name, "url": url, "content": html[:3000], "date": datetime.now().strftime("%Y-%m-%d")})
            print("    OK (" + str(len(html)) + " chars)")
        else:
            print("    FAILED")
    return results

def filter_hits(items):
    hits = []
    for item in items:
        c = item.get("content", "")
        for kw in KEYWORDS:
            if kw in c:
                item["matched_keyword"] = kw
                hits.append(item)
                break
    return hits

def gen_brief(all_r, hits):
    now = datetime.now().strftime("%Y-%m-%d %H:%M")
    brief = []
    brief.append("=" * 50)
    brief.append("  嘉峪关法律动态简报 (" + now + ")")
    brief.append("=" * 50)
    brief.append("")
    brief.append("【关键词命中线索】")
    if hits:
        for i, h in enumerate(hits):
            brief.append("  " + str(i+1) + ". [" + h["source"] + "] 关键词: " + h.get("matched_keyword","?"))
            brief.append("     " + h.get("url","")[:80])
    else:
        brief.append("  今日无关键词命中")
    brief.append("")
    brief.append("【数据源状态】")
    for item in all_r:
        ok = item.get("content") and len(item["content"]) > 100
        brief.append("  " + ("OK" if ok else "FAIL") + " " + item.get("source","?"))
    brief.append("")
    brief.append("陈世正律师 · 自动监控")
    return "\n".join(brief)

def main():
    print("嘉峪关法律动态监控 开始")
    all_r = scrape_sources()
    hits = filter_hits(all_r)
    brief = gen_brief(all_r, hits)
    print("")
    print(brief)
    ds = datetime.now().strftime("%Y%m%d")
    with open(os.path.join(DATA_DIR, "brief_" + ds + ".txt"), "w", encoding="utf-8") as f:
        f.write(brief)
    with open(os.path.join(DATA_DIR, "data_" + ds + ".json"), "w", encoding="utf-8") as f:
        json.dump({"results": all_r, "hits": hits}, f, ensure_ascii=False)
    print("")
    print("Saved to " + DATA_DIR + "/")

if __name__ == "__main__":
    main()
