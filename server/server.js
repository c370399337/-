
const http = require("http");
const fs = require("fs");
const path = require("path");

const DATA_FILE = "/var/www/jiayuguan/leads.json";
const PORT = 3001;

// 确保数据目录存在
const dir = path.dirname(DATA_FILE);
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, "[]");

const server = http.createServer((req, res) => {
  // CORS
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  if (req.method === "OPTIONS") {
    res.writeHead(200); res.end();
    return;
  }

  // POST /submit - 提交咨询
  if (req.method === "POST" && req.url === "/submit") {
    let body = "";
    req.on("data", chunk => body += chunk);
    req.on("end", () => {
      try {
        const data = JSON.parse(body);
        data.time = new Date().toLocaleString("zh-CN", {timeZone:"Asia/Shanghai"});
        data.ip = req.connection.remoteAddress;
        
        const leads = JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
        leads.push(data);
        fs.writeFileSync(DATA_FILE, JSON.stringify(leads, null, 2));
        
        console.log(`[新咨询] ${data.name} | ${data.phone} | ${data.consultType || "未选择"}`);
        
        res.writeHead(200);
        res.end(JSON.stringify({ ok: true, message: "提交成功！陈律师会尽快联系您。" }));
      } catch (e) {
        res.writeHead(400);
        res.end(JSON.stringify({ ok: false, message: "提交失败，请重试" }));
      }
    });
    return;
  }

  // GET /leads - 查看收到的咨询（简易）
  if (req.method === "GET" && req.url === "/leads") {
    const leads = JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
    const html = leads.map((l, i) => `<tr><td>${i+1}</td><td>${l.time}</td><td>${l.name}</td><td>${l.phone}</td><td>${l.consultType||""}</td><td>${(l.description||"").slice(0,30)}</td></tr>`).join("");
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.end(`<html><head><meta charset="utf-8"><title>咨询记录</title><style>body{font-family:sans-serif;padding:20px;background:#f5f5f5}table{width:100%;border-collapse:collapse;background:#fff}th,td{padding:10px;border:1px solid #ddd;text-align:left}th{background:#1a3a5c;color:#fff}</style></head><body><h2>咨询记录（共${leads.length}条）</h2><table><tr><th>#</th><th>时间</th><th>姓名</th><th>电话</th><th>类型</th><th>描述</th></tr>${html}</table></body></html>`);
    return;
  }

  res.writeHead(404); res.end("{}");
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`咨询收集服务运行在端口 ${PORT}`);
});
