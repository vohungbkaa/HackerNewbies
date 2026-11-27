(function () {
  "use strict";

  /* ============ THEME TOGGLE ============ */
  var themeBtn = document.getElementById("themeToggle");
  if (themeBtn) {
    function syncTheme() {
      var light = document.documentElement.getAttribute("data-theme") === "light";
      themeBtn.textContent = light ? "☾ Tối" : "☀ Sáng";
    }
    themeBtn.addEventListener("click", function () {
      var nextLight = document.documentElement.getAttribute("data-theme") !== "light";
      if (nextLight) document.documentElement.setAttribute("data-theme", "light");
      else document.documentElement.removeAttribute("data-theme");
      try { localStorage.setItem("theme", nextLight ? "light" : "dark"); } catch (e) {}
      syncTheme();
    });
    syncTheme();
  }

  /* ============ TIẾN ĐỘ (lưu localStorage đồng bộ giữa các trang) ============ */
  var STORAGE_KEY = "hhmt_p1_progress_v1";
  var TOTAL = 32; /* 14 bài tập + 7 checklist lab + 4 nhiệm vụ terminal + 7 quiz */

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        return {
          exercises: parsed.exercises || {},
          checks: parsed.checks || {},
          missions: parsed.missions || {},
          quizzes: parsed.quizzes || {}
        };
      }
    } catch (e) {}
    return { exercises: {}, checks: {}, missions: {}, quizzes: {} };
  }

  var state = loadState();
  var doneExercises = state.exercises;
  var doneChecks = state.checks;
  var doneMissions = state.missions;
  var passedQuizzes = state.quizzes;

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function countObj(o) {
    var n = 0;
    for (var k in o) { if (o[k]) n++; }
    return n;
  }

  var NAVMAP = {
    phaply: "bai-1",
    kientruc: "bai-2",
    hedieuhanh: "bai-3",
    mang: "bai-4",
    linux: "bai-5",
    lab: "bai-6",
    final: "thi-cuoi"
  };

  function updateProgress() {
    var done = countObj(doneExercises) + countObj(doneChecks) + countObj(doneMissions) + countObj(passedQuizzes);
    var pct = TOTAL ? Math.round((done / TOTAL) * 100) : 0;
    var bar = document.getElementById("progressBar");
    var txt = document.getElementById("progressText");
    if (bar) bar.style.width = pct + "%";
    if (txt) txt.textContent = done + " / " + TOTAL + " mục (" + pct + "%)";

    Object.keys(NAVMAP).forEach(function (qKey) {
      if (!passedQuizzes[qKey]) return;
      var navId = NAVMAP[qKey];
      document.querySelectorAll('[data-nav="' + navId + '"]').forEach(function (el) {
        el.classList.add("complete");
      });
    });

    saveState();
  }

  /* Bài tập: nút đánh dấu hoàn thành */
  document.querySelectorAll("[data-exercise]").forEach(function (ex, idx) {
    var btn = ex.querySelector(".done-btn");
    if (!btn) return;
    var key = ex.getAttribute("data-exercise") || ("ex" + idx);
    if (doneExercises[key]) {
      btn.classList.add("done");
      btn.textContent = "✓ Đã hoàn thành";
    }
    btn.addEventListener("click", function () {
      if (doneExercises[key]) {
        delete doneExercises[key];
        btn.classList.remove("done");
        btn.textContent = "Đánh dấu đã làm xong";
      } else {
        doneExercises[key] = true;
        btn.classList.add("done");
        btn.textContent = "✓ Đã hoàn thành";
      }
      updateProgress();
    });
  });

  /* Checklist dựng lab */
  document.querySelectorAll("#labChecklist .check-item").forEach(function (item, i) {
    var key = "ck" + i;
    var box = item.querySelector(".box");
    if (doneChecks[key]) {
      item.classList.add("done");
      if (box) box.textContent = "✓";
    }
    item.addEventListener("click", function () {
      if (doneChecks[key]) {
        delete doneChecks[key];
        item.classList.remove("done");
        if (box) box.textContent = "";
      } else {
        doneChecks[key] = true;
        item.classList.add("done");
        if (box) box.textContent = "✓";
      }
      updateProgress();
    });
  });

  /* Khôi phục trạng thái nhiệm vụ terminal */
  Object.keys(doneMissions).forEach(function (mKey) {
    if (!doneMissions[mKey]) return;
    var el = document.querySelector('[data-mission="' + mKey + '"]');
    if (el) {
      el.classList.add("done");
      var mb = el.querySelector(".mbox");
      if (mb) mb.textContent = "✓";
    }
  });

  updateProgress();

  /* ============ NÚT COPY CODE ============ */
  document.querySelectorAll(".copy-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var pre = btn.parentElement.querySelector("pre");
      if (!pre) return;
      var text = pre.innerText;
      function ok() {
        btn.textContent = "Đã copy ✓";
        setTimeout(function () { btn.textContent = "Copy"; }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(ok, ok);
      } else {
        var ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch (e) {}
        document.body.removeChild(ta);
        ok();
      }
    });
  });

  /* ============ TÌNH HUỐNG PHÁP LÝ (Bài 1) ============ */
  var scWrap = document.getElementById("scenarios");
  if (scWrap) {
    var SCENARIOS = [
      {
        text: "Bạn dùng Nmap quét các máy ảo trong phòng lab Kali trên Mac mini của chính mình để luyện tập.",
        legal: true,
        fb: "Đúng — hợp lệ. Hệ thống là của bạn, chạy trong lab tách biệt. Đây chính là môi trường Bài 6 dựng lên để bạn làm việc này thoải mái."
      },
      {
        text: "Ngồi quán cà phê, bạn tò mò quét thử mạng Wi-Fi của quán để xem có máy nào mở cổng lạ không.",
        legal: false,
        fb: "Vi phạm. Mạng và các máy trong đó không phải của bạn và bạn không có văn bản cho phép nào. “Chỉ quét xem thôi” vẫn là hành vi dò xét trái phép hệ thống của người khác."
      },
      {
        text: "Một công ty có chương trình bug bounty công khai, scope ghi rõ gồm ứng dụng mobile của họ. Bạn kiểm thử đúng ứng dụng đó, đúng phạm vi đã công bố.",
        legal: true,
        fb: "Đúng — hợp lệ. Chương trình bug bounty công khai chính là giấy phép: công ty mời bạn tìm lỗ hổng trong phạm vi (scope) họ quy định và trả thưởng cho báo cáo đạt yêu cầu."
      },
      {
        text: "Bạn phát hiện website của trường có lỗ hổng, tự khai thác và tải toàn bộ cơ sở dữ liệu sinh viên về máy “để làm bằng chứng” rồi mới báo cho nhà trường.",
        legal: false,
        fb: "Vi phạm. Dù mục đích là báo cáo, việc khai thác và tải dữ liệu thật của người khác đã vượt qua ranh giới pháp lý. Cách đúng: dừng ở bằng chứng tối thiểu (ví dụ ảnh chụp mô tả), báo ngay cho nhà trường qua kênh chính thức."
      }
    ];
    SCENARIOS.forEach(function (sc, idx) {
      var div = document.createElement("div"); div.className = "scenario";
      var p = document.createElement("p");
      p.innerHTML = "<strong>Tình huống " + (idx + 1) + ":</strong> " + sc.text;
      var btns = document.createElement("div"); btns.className = "sc-btns";
      var bOk = document.createElement("button"); bOk.type = "button"; bOk.className = "sc-btn"; bOk.textContent = "✓ Hợp lệ";
      var bBad = document.createElement("button"); bBad.type = "button"; bBad.className = "sc-btn"; bBad.textContent = "✗ Vi phạm";
      var fb = document.createElement("div"); fb.className = "sc-fb";
      function answer(choice) {
        var right = choice === sc.legal;
        fb.className = "sc-fb show " + (right ? "ok" : "bad");
        fb.innerHTML = (right ? "<strong>Chính xác.</strong> " : "<strong>Chưa đúng.</strong> ") + sc.fb;
        bOk.disabled = true; bBad.disabled = true;
        bOk.style.opacity = bBad.style.opacity = ".55";
      }
      bOk.addEventListener("click", function () { answer(true); });
      bBad.addEventListener("click", function () { answer(false); });
      btns.appendChild(bOk); btns.appendChild(bBad);
      div.appendChild(p); div.appendChild(btns); div.appendChild(fb);
      scWrap.appendChild(div);
    });
  }

  /* ============ HÀNH TRÌNH CỦA MỘT REQUEST (Bài 4) ============ */
  var jDesc = document.getElementById("journeyDesc");
  var jBtns = document.querySelectorAll("#journeyBtns .jstep");
  if (jDesc && jBtns.length) {
    var JOURNEY = [
      { t: "Bước 1 — Phân giải DNS", d: "Trình duyệt cần địa chỉ IP của play.edensoft.net trước khi nói chuyện được với nó. Nó hỏi máy chủ DNS (cổng 53): “tên miền này là IP nào?” và nhận lại một địa chỉ IP. DNS giống danh bạ điện thoại của Internet. Chưa rõ máy chủ DNS là gì, từ đâu ra, vì sao lại là cổng 53? Đọc ngay mục giải thích từ số 0 ngay bên dưới." },
      { t: "Bước 2 — Bắt tay TCP", d: "Trình duyệt mở kết nối TCP tới IP đó, cổng 443, bằng cái bắt tay 3 bước: SYN → SYN-ACK → ACK. Xong bước này, hai bên có một “đường ống” tin cậy để truyền dữ liệu có thứ tự." },
      { t: "Bước 3 — Bắt tay TLS", d: "Vì là HTTPS, hai bên thương lượng mã hoá TLS: trình duyệt kiểm tra chứng chỉ của server (đúng tên miền không, còn hạn không) rồi thống nhất khoá bí mật. Từ đây mọi dữ liệu đều được mã hoá trên đường truyền." },
      { t: "Bước 4 — Gửi HTTP request", d: "Trình duyệt gửi yêu cầu dạng văn bản: “GET / HTTP/2” kèm các header (Host, User-Agent, Cookie…). Đây chính là thứ Burp Suite sẽ chặn lại cho bạn xem và sửa ở Phần 3." },
      { t: "Bước 5 — Nhận HTTP response", d: "Server trả về mã trạng thái (200 OK, 404 không tìm thấy, 500 lỗi server…) kèm nội dung trang. Trình duyệt nhận, dựng giao diện, và có thể lặp lại cả chuỗi này hàng chục lần cho ảnh, script, dữ liệu của cùng một trang." }
    ];
    function showStep(i) {
      jBtns.forEach(function (b, j) { b.classList.toggle("active", j === i); });
      jDesc.innerHTML = "<b>" + JOURNEY[i].t + "</b>" + JOURNEY[i].d;
    }
    jBtns.forEach(function (b) {
      b.addEventListener("click", function () { showStep(parseInt(b.getAttribute("data-step"), 10)); });
    });
    showStep(0);
  }

  /* ============ MÁY TÍNH SUBNET (Bài 4) ============ */
  var subnetBtn = document.getElementById("subnetBtn");
  if (subnetBtn) {
    function ipToNum(ip) {
      var parts = ip.split(".");
      if (parts.length !== 4) return null;
      var n = 0;
      for (var i = 0; i < 4; i++) {
        if (!/^\d{1,3}$/.test(parts[i])) return null;
        var v = parseInt(parts[i], 10);
        if (v < 0 || v > 255) return null;
        n = n * 256 + v;
      }
      return n >>> 0;
    }
    function numToIp(n) {
      return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
    }
    subnetBtn.addEventListener("click", function () {
      var ipStr = document.getElementById("ipInput").value.trim();
      var prefix = parseInt(document.getElementById("prefixInput").value, 10);
      var err = document.getElementById("subnetErr"), out = document.getElementById("subnetOut");
      var ip = ipToNum(ipStr);
      if (ip === null) { err.classList.add("show"); out.classList.remove("show"); return; }
      err.classList.remove("show");
      var mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
      var net = (ip & mask) >>> 0;
      var bcast = (net | (~mask >>> 0)) >>> 0;
      var hosts = Math.pow(2, 32 - prefix);
      document.getElementById("outNet").textContent = numToIp(net);
      document.getElementById("outBcast").textContent = numToIp(bcast);
      document.getElementById("outMask").textContent = numToIp(mask);
      if (prefix >= 31) {
        document.getElementById("outFirst").textContent = "—";
        document.getElementById("outLast").textContent = "—";
        document.getElementById("outHosts").textContent = "0";
      } else {
        document.getElementById("outFirst").textContent = numToIp((net + 1) >>> 0);
        document.getElementById("outLast").textContent = numToIp((bcast - 1) >>> 0);
        document.getElementById("outHosts").textContent = (hosts - 2).toLocaleString("vi-VN");
      }
      out.classList.add("show");
    });
  }

  /* ============ TERMINAL MÔ PHỎNG (Bài 5) ============ */
  var termOut = document.getElementById("termOut");
  var termInput = document.getElementById("termInput");
  var termPrompt = document.getElementById("termPrompt");
  if (termOut && termInput && termPrompt) {
    var FS = {
      type: "dir",
      children: {
        "ghi-chu.txt": { type: "file", content: "Ghi chú buổi học đầu tiên:\n- Lab này là máy của mình, muốn thử gì trong đây cũng được.\n- Đề bài: có một lá cờ (flag) giấu trong thư mục DuAn/lab.\n- Nhắc nhỏ: file bắt đầu bằng dấu chấm là file ẩn — ls thường không thấy, phải dùng ls -la." },
        "tai-lieu.txt": { type: "file", content: "Danh sách cần ôn:\n1. Bắt tay TCP 3 bước\n2. Quyền file rwx và chmod\n3. Cách đọc subnet /24 /26" },
        "DuAn": {
          type: "dir",
          children: {
            "bao-cao.txt": { type: "file", content: "Báo cáo tuần 1: đã học xong mạng và terminal cơ bản." },
            "lab": {
              type: "dir",
              children: {
                "huong-dan.txt": { type: "file", content: "Gần tới rồi. Lá cờ nằm trong một file ẩn ở chính thư mục này." },
                ".flag.txt": { type: "file", content: "FLAG{terminal_dau_tien_cua_ban}\n\nChúc mừng! Bạn vừa đi đúng quy trình kinh điển của một bài CTF:\nkhám phá xung quanh -> đọc gợi ý -> tìm file ẩn -> lấy cờ." }
              }
            }
          }
        }
      }
    };
    var ROOT = {
      type: "dir",
      children: {
        "home": { type: "dir", children: { "vo": FS } },
        "etc": {
          type: "dir",
          children: {
            "hostname": { type: "file", content: "kali-lab" },
            "passwd": { type: "file", content: "root:x:0:0:root:/root:/bin/bash\nvo:x:1000:1000:Vo:/home/vo:/bin/bash\ndaemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin" }
          }
        },
        "tmp": { type: "dir", children: {} }
      }
    };
    var cwd = ["home", "vo"];
    var cmdHistory = [], histIdx = -1;

    function cwdPath() { return "/" + cwd.join("/"); }
    function displayPath() {
      var p = cwdPath();
      if (p === "/home/vo") return "~";
      if (p.indexOf("/home/vo/") === 0) return "~" + p.slice(8);
      return p;
    }
    function nodeAt(parts) {
      var node = ROOT;
      for (var i = 0; i < parts.length; i++) {
        if (!node || node.type !== "dir" || !node.children[parts[i]]) return null;
        node = node.children[parts[i]];
      }
      return node;
    }
    function resolvePath(str) {
      var parts;
      if (!str || str === "~") { parts = ["home", "vo"]; }
      else if (str.charAt(0) === "/") { parts = str.split("/").filter(Boolean); }
      else if (str.indexOf("~/") === 0) { parts = ["home", "vo"].concat(str.slice(2).split("/").filter(Boolean)); }
      else { parts = cwd.concat(str.split("/").filter(Boolean)); }
      var out = [];
      for (var i = 0; i < parts.length; i++) {
        if (parts[i] === ".") continue;
        else if (parts[i] === "..") out.pop();
        else out.push(parts[i]);
      }
      return out;
    }
    function print(html) {
      var div = document.createElement("div"); div.innerHTML = html;
      termOut.appendChild(div); termOut.scrollTop = termOut.scrollHeight;
    }
    function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
    function printText(s) { print(esc(s).replace(/\n/g, "<br />")); }

    function completeMission(key) {
      if (doneMissions[key]) return;
      doneMissions[key] = true;
      var el = document.querySelector('[data-mission="' + key + '"]');
      if (el) { el.classList.add("done"); el.querySelector(".mbox").textContent = "✓"; }
      print('<span class="grn">★ Hoàn thành nhiệm vụ ' + key.slice(1) + " — đẹp lắm, cứ thế tiếp tục.</span>");
      updateProgress();
    }
    var flags = { sawPwd: false, sawLsLa: false, sawIp: false, sawSs: false };

    var HELP = "Các lệnh dùng được trong máy mô phỏng này:\n" +
      "  pwd            xem thư mục hiện tại\n" +
      "  ls [-la] [đường/dẫn]   liệt kê file (thêm -a để thấy file ẩn)\n" +
      "  cd <thư mục>   di chuyển (cd .. để lên một cấp, cd ~ về thư mục nhà)\n" +
      "  cat <file>     đọc nội dung file\n" +
      "  echo <chữ>     in chữ ra màn hình\n" +
      "  find           liệt kê mọi file bên dưới thư mục hiện tại\n" +
      "  grep <chữ> <file>   tìm dòng chứa chữ trong file\n" +
      "  touch / mkdir / rm   tạo file / tạo thư mục / xoá\n" +
      "  whoami, id, hostname, uname, date, history, clear\n" +
      "  ip a           xem địa chỉ IP   |   ss -tulpn   xem cổng đang mở\n" +
      "  ping <host>    kiểm tra kết nối   |   man <lệnh>   xem hướng dẫn lệnh";

    function runCommand(raw) {
      var line = raw.trim();
      print('<span class="grn">' + esc(termPrompt.textContent) + "</span> " + esc(line));
      if (!line) return;
      cmdHistory.push(line); histIdx = cmdHistory.length;
      var parts = line.split(/\s+/);
      var cmd = parts[0], args = parts.slice(1);
      var node;

      switch (cmd) {
        case "help": printText(HELP); break;
        case "clear": termOut.innerHTML = ""; break;
        case "pwd":
          printText(cwdPath()); flags.sawPwd = true;
          if (flags.sawPwd && flags.sawLsLa) completeMission("m1");
          break;
        case "ls": {
          var showAll = false, longFmt = false, pathArg = null;
          args.forEach(function (a) {
            if (a.charAt(0) === "-") { if (a.indexOf("a") >= 0) showAll = true; if (a.indexOf("l") >= 0) longFmt = true; }
            else pathArg = a;
          });
          var tp = pathArg ? resolvePath(pathArg) : cwd;
          node = nodeAt(tp);
          if (!node) { printText("ls: không truy cập được '" + (pathArg || "") + "': Không có file hay thư mục như vậy"); break; }
          if (node.type === "file") { printText(pathArg); break; }
          var names = Object.keys(node.children).filter(function (n) { return showAll || n.charAt(0) !== "."; });
          if (names.length === 0) { printText("(thư mục trống)"); break; }
          if (longFmt) {
            names.forEach(function (n) {
              var ch = node.children[n];
              var perm = ch.type === "dir" ? "drwxr-xr-x" : "-rw-r--r--";
              var size = ch.type === "dir" ? 4096 : (ch.content ? ch.content.length : 0);
              print('<span class="dim">' + perm + "  vo vo " + size + "</span>  " + (ch.type === "dir" ? '<span class="grn">' + esc(n) + "</span>" : esc(n)));
            });
          } else {
            print(names.map(function (n) { return node.children[n].type === "dir" ? '<span class="grn">' + esc(n) + "/</span>" : esc(n); }).join("   "));
          }
          if (!pathArg || tp.join("/") === cwd.join("/")) {
            if (longFmt && showAll) { flags.sawLsLa = true; if (flags.sawPwd) completeMission("m1"); }
          }
          break;
        }
        case "cd": {
          if (!args[0]) { cwd = ["home", "vo"]; break; }
          var np = resolvePath(args[0]);
          node = nodeAt(np);
          if (!node) { printText("bash: cd: " + args[0] + ": Không có thư mục như vậy"); break; }
          if (node.type !== "dir") { printText("bash: cd: " + args[0] + ": Không phải thư mục"); break; }
          cwd = np;
          break;
        }
        case "cat": {
          if (!args[0]) { printText("cat: thiếu tên file. Ví dụ: cat ghi-chu.txt"); break; }
          node = nodeAt(resolvePath(args[0]));
          if (!node) { printText("cat: " + args[0] + ": Không có file như vậy"); break; }
          if (node.type === "dir") { printText("cat: " + args[0] + ": Là một thư mục"); break; }
          printText(node.content || "");
          var base = args[0].split("/").pop();
          if (base === "ghi-chu.txt") completeMission("m2");
          if (base === ".flag.txt") completeMission("m3");
          break;
        }
        case "echo": printText(args.join(" ")); break;
        case "whoami": printText("vo"); break;
        case "hostname": printText("kali-lab"); break;
        case "id": printText("uid=1000(vo) gid=1000(vo) groups=1000(vo),27(sudo)"); break;
        case "uname": printText(args.indexOf("-a") >= 0 ? "Linux kali-lab 6.6.0-kali1-arm64 aarch64 GNU/Linux" : "Linux"); break;
        case "date": printText(new Date().toString()); break;
        case "history": cmdHistory.forEach(function (h, idx) { printText("  " + (idx + 1) + "  " + h); }); break;
        case "ip":
          printText("1: lo: <LOOPBACK,UP> mtu 65536\n    inet 127.0.0.1/8 scope host lo\n2: eth0: <BROADCAST,MULTICAST,UP> mtu 1500\n    inet 192.168.64.5/24 brd 192.168.64.255 scope global eth0\n    inet6 fe80::1c4a:9bff:fe02:77/64 scope link");
          flags.sawIp = true; if (flags.sawSs) completeMission("m4");
          break;
        case "ifconfig":
          printText("eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST> mtu 1500\n    inet 192.168.64.5 netmask 255.255.255.0 broadcast 192.168.64.255");
          flags.sawIp = true; if (flags.sawSs) completeMission("m4");
          break;
        case "ss":
          printText("Netid  State   Recv-Q  Send-Q   Local Address:Port   Peer Address:Port\ntcp    LISTEN  0       4096     127.0.0.53:53        0.0.0.0:*\ntcp    LISTEN  0       128      0.0.0.0:22           0.0.0.0:*\ntcp    LISTEN  0       511      127.0.0.1:8080       0.0.0.0:*");
          print('<span class="dim">Đọc nhanh: máy này đang mở SSH (22) cho mọi địa chỉ, và một dịch vụ web ở cổng 8080 nhưng chỉ nghe nội bộ 127.0.0.1.</span>');
          flags.sawSs = true; if (flags.sawIp) completeMission("m4");
          break;
        case "ping": {
          var host = args[0] || "8.8.8.8";
          printText("PING " + host + ": 56 data bytes\n64 bytes from " + host + ": icmp_seq=0 ttl=117 time=12.4 ms\n64 bytes from " + host + ": icmp_seq=1 ttl=117 time=11.9 ms\n--- " + host + " ping statistics ---\n2 packets transmitted, 2 packets received, 0.0% packet loss");
          break;
        }
        case "find": {
          var lines = [];
          (function walk(n, prefix) {
            Object.keys(n.children || {}).forEach(function (nm) {
              var ch = n.children[nm];
              lines.push(prefix + nm + (ch.type === "dir" ? "/" : ""));
              if (ch.type === "dir") walk(ch, prefix + nm + "/");
            });
          })(nodeAt(cwd), "./");
          printText(lines.length ? lines.join("\n") : "(không có gì)");
          break;
        }
        case "grep": {
          if (args.length < 2) { printText("Cách dùng: grep <chữ-cần-tìm> <file>"); break; }
          node = nodeAt(resolvePath(args[1]));
          if (!node || node.type !== "file") { printText("grep: " + args[1] + ": Không đọc được file"); break; }
          var hits = (node.content || "").split("\n").filter(function (l) { return l.toLowerCase().indexOf(args[0].toLowerCase()) >= 0; });
          printText(hits.length ? hits.join("\n") : '(không tìm thấy dòng nào chứa "' + args[0] + '")');
          break;
        }
        case "touch": case "mkdir": case "rm": {
          if (!args[0]) { printText(cmd + ": thiếu tên"); break; }
          var parentParts = resolvePath(args[0]); var name = parentParts.pop();
          var parent = nodeAt(parentParts);
          if (!parent || parent.type !== "dir") { printText(cmd + ": đường dẫn không hợp lệ"); break; }
          if (cmd === "touch" && !parent.children[name]) parent.children[name] = { type: "file", content: "" };
          if (cmd === "mkdir" && !parent.children[name]) parent.children[name] = { type: "dir", children: {} };
          if (cmd === "rm") { if (parent.children[name]) delete parent.children[name]; else printText("rm: " + args[0] + ": Không có file như vậy"); }
          break;
        }
        case "sudo": printText("Trong máy mô phỏng này bạn chỉ là người dùng thường (vo). Ngoài đời thật: sudo cho bạn quyền root — quyền càng lớn, càng phải cẩn thận với từng lệnh."); break;
        case "man": printText("man " + (args[0] || "") + ": trên máy Linux thật, lệnh này mở trang hướng dẫn đầy đủ. Trong bản mô phỏng, gõ help để xem danh sách lệnh."); break;
        case "exit": printText("Đừng đi vội — flag vẫn đang chờ bạn trong DuAn/lab đấy."); break;
        default: printText("bash: " + cmd + ": command not found — gõ help để xem các lệnh dùng được trong máy mô phỏng.");
      }
      termPrompt.textContent = "vo@kali-lab:" + displayPath() + "$";
    }
    print('<span class="grn">Chào mừng tới máy lab mô phỏng kali-lab (Linux).</span>');
    printText('Gõ "help" để xem lệnh dùng được, rồi bắt đầu Nhiệm vụ 1 ở dưới terminal.');
    termInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { runCommand(termInput.value); termInput.value = ""; }
      else if (e.key === "ArrowUp") { e.preventDefault(); if (histIdx > 0) { histIdx--; termInput.value = cmdHistory[histIdx] || ""; } }
      else if (e.key === "ArrowDown") { e.preventDefault(); if (histIdx < cmdHistory.length) { histIdx++; termInput.value = cmdHistory[histIdx] || ""; } }
    });
    var termEl = document.querySelector(".terminal");
    if (termEl) termEl.addEventListener("click", function () { termInput.focus(); });
  }

  /* ============ MÔ PHỎNG STACK (Bài 2) ============ */
  (function () {
    var slotsEl = document.getElementById("stackSlots");
    var logEl = document.getElementById("stackLog");
    if (!slotsEl || !logEl) return;
    var MAX = 8;
    var stack = [];
    var funcNames = ["main()", "dangNhap()", "kiemTraMatKhau()", "docFile()", "giaiMa()", "inBaoCao()"];
    var funcIdx = 0, valIdx = 0;
    var values = ["biến cục bộ: dem = 0", 'biến cục bộ: ten = "vo"', "tham số: n = 42", "biến cục bộ: buf[16]", "biến cục bộ: ok = true"];
    function render() {
      slotsEl.innerHTML = "";
      for (var i = 0; i < MAX; i++) {
        var d = document.createElement("div");
        var item = stack[i];
        if (item) {
          d.className = "stack-slot filled" + (item.ret ? " ret" : "");
          d.textContent = item.label;
        } else {
          d.className = "stack-slot";
          d.textContent = "(trống)";
        }
        slotsEl.appendChild(d);
      }
    }
    function say(msg, bad) {
      logEl.textContent = msg;
      logEl.classList.toggle("bad", !!bad);
    }
    function overflow(what) {
      say("TRÀN STACK (stack overflow)! " + what + " cần thêm chỗ nhưng cả " + MAX + " ô đã đầy — hệ điều hành sẽ kết thúc chương trình ngay (segmentation fault). Ngoài đời thật, đệ quy quên điểm dừng là nguyên nhân kinh điển gây ra đúng cảnh này.", true);
    }
    document.getElementById("stackCall").addEventListener("click", function () {
      if (stack.length + 2 > MAX) { overflow("Gọi thêm một hàm"); return; }
      var name = funcNames[funcIdx % funcNames.length]; funcIdx++;
      stack.push({ label: "khung " + name + " — biến cục bộ" });
      stack.push({ label: "↩ địa chỉ quay về (sau lệnh gọi " + name + ")", ret: true });
      render();
      say("Đã gọi " + name + ": một khung mới được đẩy lên stack gồm biến cục bộ của hàm và địa chỉ quay về. Thanh ghi RSP giờ trỏ vào ô trên cùng. Lưu ý địa chỉ quay về nằm ngay cạnh dữ liệu — đây là vị trí mà tràn bộ đệm nhắm tới.");
    });
    document.getElementById("stackPush").addEventListener("click", function () {
      if (stack.length + 1 > MAX) { overflow("Push thêm một giá trị"); return; }
      var v = values[valIdx % values.length]; valIdx++;
      stack.push({ label: v });
      render();
      say('Đã push "' + v + '" lên đỉnh stack. Nguyên tắc LIFO: giá trị này sẽ phải được lấy ra trước mọi thứ nằm bên dưới nó.');
    });
    document.getElementById("stackPop").addEventListener("click", function () {
      if (!stack.length) { say("Stack đang rỗng — không có gì để pop.", true); return; }
      var item = stack.pop();
      render();
      say('Đã pop "' + item.label + '" khỏi đỉnh stack. Đúng chất LIFO: phần tử vào sau nhất luôn ra đầu tiên.');
    });
    document.getElementById("stackReturn").addEventListener("click", function () {
      if (!stack.length) { say("Stack đang rỗng — không có hàm nào đang chạy để trả về.", true); return; }
      var popped = [];
      while (stack.length) {
        var it = stack.pop();
        popped.push(it.label);
        if (it.ret) break;
      }
      render();
      say("Hàm vừa chạy xong: toàn bộ khung của nó (" + popped.length + " ô) được lấy khỏi stack, CPU đọc địa chỉ quay về và nhảy về đúng lệnh tiếp theo sau chỗ đã gọi hàm. Nếu địa chỉ quay về này bị ghi đè bởi dữ liệu tràn, CPU sẽ nhảy tới địa chỉ của kẻ tấn công — đó là tràn bộ đệm.");
    });
    document.getElementById("stackReset").addEventListener("click", function () {
      stack = []; funcIdx = 0; valIdx = 0; render();
      say("Stack đã về rỗng như lúc chương trình chưa bắt đầu. Bấm “Gọi hàm” để gọi main() đầu tiên.");
    });
    render();
  })();

  /* ============ BÀI TẬP CHMOD TƯƠNG TÁC (Bài 3) ============ */
  (function () {
    var grid = document.getElementById("chmodGrid");
    if (!grid) return;
    var octEl = document.getElementById("chmodOctal");
    var lsEl = document.getElementById("chmodLs");
    var targetEl = document.getElementById("chmodTarget");
    var msgEl = document.getElementById("chmodMsg");
    var targets = ["750", "640", "755", "600", "644", "700", "444"];
    var target = null, targetIdx = 0;
    function currentOctal() {
      var out = "";
      grid.querySelectorAll(".chmod-group").forEach(function (g) {
        var sum = 0;
        g.querySelectorAll(".chmod-btn.on").forEach(function (b) { sum += parseInt(b.getAttribute("data-bit"), 10); });
        out += String(sum);
      });
      return out;
    }
    function currentLs() {
      var s = "-";
      grid.querySelectorAll(".chmod-group").forEach(function (g) {
        [4, 2, 1].forEach(function (bit) {
          var btn = g.querySelector('.chmod-btn[data-bit="' + bit + '"]');
          var on = btn && btn.classList.contains("on");
          s += on ? (bit === 4 ? "r" : bit === 2 ? "w" : "x") : "-";
        });
      });
      return s;
    }
    function refresh() {
      octEl.textContent = "chmod " + currentOctal();
      lsEl.textContent = currentLs() + "  vo staff";
    }
    grid.querySelectorAll(".chmod-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        b.classList.toggle("on");
        msgEl.textContent = ""; msgEl.className = "score-msg";
        refresh();
      });
    });
    document.getElementById("chmodNewTarget").addEventListener("click", function () {
      target = targets[targetIdx % targets.length]; targetIdx++;
      targetEl.textContent = "chmod " + target;
      msgEl.textContent = "Ghép quyền sao cho lệnh chmod khớp mục tiêu " + target + " rồi bấm Kiểm tra.";
      msgEl.className = "score-msg";
    });
    document.getElementById("chmodCheck").addEventListener("click", function () {
      if (!target) {
        msgEl.textContent = "Hãy bấm “Đưa mục tiêu mới” trước để có số chmod đích.";
        msgEl.className = "score-msg fail";
        return;
      }
      if (currentOctal() === target) {
        msgEl.textContent = "Chính xác — chmod " + target + " (" + currentLs() + "). Bấm “Đưa mục tiêu mới” để luyện tiếp.";
        msgEl.className = "score-msg pass";
      } else {
        msgEl.textContent = "Chưa khớp: bạn đang có " + currentOctal() + ", mục tiêu là " + target + ". Nhớ r=4, w=2, x=1, cộng theo từng nhóm.";
        msgEl.className = "score-msg fail";
      }
    });
    refresh();
  })();

  /* ============ QUIZ ============ */
  var QUIZZES = {
    phaply: [
      { q: "Điều gì thực sự phân biệt hacker mũ trắng với hacker mũ đen?", o: ["Mũ trắng dùng công cụ hiện đại hơn", "Mũ trắng được chủ hệ thống cho phép và làm việc trong phạm vi đã thỏa thuận", "Mũ trắng chỉ làm việc cho công ty lớn", "Mũ trắng không bao giờ dùng kỹ thuật tấn công"], a: 1, e: "Kỹ thuật của hai bên gần như giống nhau. Khác biệt nằm ở giấy phép và phạm vi (scope): có văn bản cho phép thì là kiểm thử hợp pháp, không có thì là xâm nhập trái phép." },
      { q: "Bạn tình cờ phát hiện một website bán hàng của người lạ có dấu hiệu lỗ hổng bảo mật. Việc làm đúng là gì?", o: ["Tự khai thác thử để kiểm chứng mức độ nghiêm trọng", "Tải một ít dữ liệu về làm bằng chứng rồi mới báo", "Báo cho chủ website qua kênh liên hệ chính thức, mô tả ở mức cần thiết, không tự ý khai thác", "Đăng chi tiết kỹ thuật lên mạng xã hội để cảnh báo"], a: 2, e: "Đó là nguyên tắc công bố có trách nhiệm (responsible disclosure): báo riêng cho chủ hệ thống, cho họ thời gian vá, không tự ý khai thác hay công khai chi tiết trước khi được vá." },
      { q: "Scope của một chương trình bug bounty ghi rõ “Out of scope: trang thanh toán”. Bạn nghi ngờ trang thanh toán có lỗ hổng. Bạn nên làm gì?", o: ["Vẫn kiểm thử kỹ vì lỗ hổng là có thật", "Dừng kiểm thử ở đó; nếu cần, gửi mô tả tối thiểu cho ban tổ chức chương trình và hỏi hướng xử lý", "Khai thác để chứng minh rồi mới báo cáo", "Nhờ một tài khoản khác test thay"], a: 1, e: "Scope là ranh giới pháp lý của chương trình. Test ngoài scope có thể khiến bạn mất thưởng, bị khóa tài khoản, thậm chí chịu trách nhiệm pháp lý — dù ý định của bạn là tốt." },
      { q: "Theo Bộ luật Hình sự Việt Nam 2015, tội truy cập bất hợp pháp vào mạng máy tính, mạng viễn thông hoặc phương tiện điện tử của người khác được quy định tại điều nào?", o: ["Điều 105", "Điều 200", "Điều 289", "Không có quy định nào về việc này"], a: 2, e: "Điều 289 BLHS 2015. Hai điều liên quan cần nhớ thêm: Điều 290 (dùng mạng máy tính chiếm đoạt tài sản) và Điều 291 (phát tán chương trình tin học gây hại)." }
    ],
    kientruc: [
      { q: "Xét ở mức tổng thể, một chiếc máy tính gồm hai lớp lớn nào?", o: ["Phần cứng (các bộ phận vật lý, chạm được) và phần mềm (các chỉ dẫn điều khiển phần cứng)", "Màn hình và bàn phím", "CPU và RAM", "Thiết bị vào và thiết bị ra"], a: 0, e: "Mọi máy tính đều gồm phần cứng + phần mềm. Thiết bị vào/ra là một cách phân loại nhỏ bên trong phần cứng, còn CPU/RAM chỉ là hai linh kiện cụ thể — lấy chúng làm “toàn thể” là lỗi mà bài này sửa ngay từ đầu." },
      { q: "Bàn phím, chuột và micro thuộc nhóm nào, vì sao?", o: ["Thiết bị ra, vì chúng nằm bên ngoài hộp máy", "Thiết bị vào, vì chúng đưa dữ liệu và lệnh từ người dùng vào máy để xử lý", "Phần mềm, vì người dùng tương tác với máy qua chúng", "Bộ nhớ, vì chúng lưu dữ liệu người dùng nhập"], a: 1, e: "Phân loại vào/ra dựa trên chiều dữ liệu so với khối xử lý, không dựa trên vị trí. Bàn phím/chuột/micro đều đưa dữ liệu vào máy nên là thiết bị vào — dù chúng cũng là phần cứng." },
      { q: "Màn hình cảm ứng trên điện thoại thuộc nhóm nào?", o: ["Chỉ là thiết bị vào", "Chỉ là thiết bị ra", "Vừa là thiết bị vào (nhận thao tác chạm) vừa là thiết bị ra (hiển thị hình ảnh)", "Không thuộc nhóm vào/ra nào"], a: 2, e: "Màn hình cảm ứng làm cả hai việc trên cùng một bề mặt: hiển thị kết quả (ra) và nhận lệnh chạm của bạn (vào). Ổ USB và card mạng cũng là thiết bị hai chiều tương tự." },
      { q: "CPU thực thi chương trình bằng vòng lặp nào?", o: ["Tải – Lưu – Xoá", "Nạp lệnh – Giải mã – Thực thi", "Đọc đĩa – In màn hình – Chờ mạng", "Khởi động – Chạy – Tắt"], a: 1, e: "CPU lặp mãi vòng Fetch (nạp lệnh từ RAM) → Decode (giải mã lệnh bảo gì) → Execute (thực thi), hàng tỉ lần mỗi giây. Nó không sáng tạo, chỉ làm đúng theo lệnh — và không phân biệt lệnh với dữ liệu." },
      { q: "Thanh ghi RIP (con trỏ lệnh) giữ thông tin gì?", o: ["Mật khẩu của người dùng hiện tại", "Địa chỉ của lệnh sắp được thực thi", "Dung lượng RAM còn trống", "Tên của chương trình đang chạy"], a: 1, e: "RIP trỏ tới lệnh tiếp theo CPU sẽ chạy. Điều khiển được RIP nghĩa là điều khiển được chương trình chạy tiếp cái gì — vì vậy nó là mục tiêu số 1 của khai thác tràn bộ đệm." },
      { q: "Khi bạn mở một chương trình, mã máy của nó được CPU thực thi trực tiếp từ đâu?", o: ["Từ ổ đĩa, CPU đọc thẳng file trên đĩa", "Từ RAM — hệ điều hành chép chương trình vào RAM trước, CPU thực thi từ đó", "Từ Internet", "Từ thanh ghi, toàn bộ chương trình nằm trong CPU"], a: 1, e: "Ổ đĩa chỉ là nơi lưu trữ khi tắt máy. Hệ điều hành chép mã máy vào RAM, cấp vùng nhớ riêng, rồi CPU mới bắt đầu vòng nạp–giải mã–thực thi từ RAM. Thanh ghi quá nhỏ để chứa cả chương trình." },
      { q: "Ngăn xếp (stack) hoạt động theo nguyên tắc nào, và mỗi lần gọi hàm nó chứa thêm gì?", o: ["FIFO — hàng đợi, ai vào trước ra trước", "LIFO — vào sau ra trước; mỗi lần gọi hàm đẩy lên một khung chứa biến cục bộ và địa chỉ quay về", "Ngẫu nhiên, hệ điều hành tự sắp xếp", "Chỉ chứa dữ liệu, không chứa địa chỉ nào"], a: 1, e: "Stack là LIFO như chồng đĩa. Khung hàm (stack frame) chứa biến cục bộ + địa chỉ quay về — và việc địa chỉ quay về nằm cạnh dữ liệu người dùng nhập vào chính là gốc rễ của lỗ hổng tràn bộ đệm trên stack." },
      { q: "Điểm khác nhau cốt lõi giữa heap và stack là gì?", o: ["Heap nằm trên ổ đĩa, stack nằm trong CPU", "Heap là vùng nhớ chương trình chủ động xin cấp phát (và phải tự trả) cho dữ liệu có kích thước/tuổi thọ không biết trước; stack tự động cấp/thu hồi theo lời gọi hàm", "Stack dành cho Windows, heap dành cho Linux", "Không khác gì nhau, chỉ là hai tên của cùng một vùng nhớ"], a: 1, e: "Stack: tự động, nhanh, theo khung hàm. Heap: cấp phát động thủ công (malloc/new), linh hoạt nhưng sinh lỗi rò rỉ bộ nhớ và use-after-free nếu quản lý sai." }
    ],
    hedieuhanh: [
      { q: "Kernel của hệ điều hành đặc biệt ở điểm nào?", o: ["Là chương trình chiếm nhiều dung lượng nhất", "Là phần duy nhất chạy ở mức quyền cao nhất, nói chuyện trực tiếp với phần cứng; mọi chương trình khác phải xin phép nó qua lời gọi hệ thống", "Là giao diện đồ hoạ của hệ điều hành", "Chỉ tồn tại trên Linux, Windows không có kernel"], a: 1, e: "Kernel toàn quyền và là “cửa ngõ” duy nhất tới phần cứng. Mọi chương trình thường bị giới hạn ở chế độ người dùng — vượt qua ranh giới đó chính là leo thang đặc quyền." },
      { q: "Trên Linux, lệnh nào cho bạn biết danh sách tiến trình đang chạy kèm chủ sở hữu và mức dùng CPU/RAM?", o: ["ls -la /proc", "ps aux", "chmod 755", "cat /etc/hostname"], a: 1, e: "ps aux là lệnh chụp nhanh tiến trình kinh điển. Muốn xem trực tiếp liên tục thì dùng top/htop; muốn kết thúc một tiến trình thì dùng kill <PID>." },
      { q: "systemd trên Linux là gì?", o: ["Một trình soạn thảo văn bản", "Tiến trình PID 1 — khởi động hệ thống và quản lý các dịch vụ chạy nền, điều khiển qua systemctl, xem log qua journalctl", "Một loại tường lửa", "Tên của nhân Linux phiên bản mới"], a: 1, e: "systemd là tiến trình đầu tiên (PID 1) và là cha của mọi tiến trình khác. systemctl quản lý service, journalctl đọc nhật ký tập trung của nó." },
      { q: "Trên Windows, Registry là gì và vì sao người làm bảo mật quan tâm tới nó?", o: ["Danh sách người dùng đã đăng ký bản quyền Windows", "Cơ sở dữ liệu cấu hình trung tâm của Windows; chứa cả các khoá tự khởi động (Run/RunOnce) mà phần mềm độc hại hay dùng để bám trụ", "Một phần mềm diệt virus tích hợp", "Nơi lưu trữ file tải về từ Internet"], a: 1, e: "Registry (mở bằng regedit) giữ cấu hình toàn hệ thống. Các khoá Run/RunOnce quyết định chương trình nào tự chạy khi đăng nhập — điểm kiểm tra đầu tiên khi săn phần mềm độc hại, và cũng là nơi rất dễ làm hỏng Windows nếu sửa bừa." },
      { q: "Active Directory (AD) trong doanh nghiệp Windows đóng vai trò gì?", o: ["Phần mềm kế toán của Microsoft", "Hệ thống quản lý tập trung tài khoản người dùng, máy tính và chính sách bảo mật, do Domain Controller nắm giữ", "Một dịch vụ lưu trữ đám mây cá nhân", "Giao thức gửi email nội bộ"], a: 1, e: "AD là “sổ tài khoản tổng” của cả công ty: một tài khoản đăng nhập mọi máy, chính sách (Group Policy) đặt từ một chỗ. Chiếm được AD gần như là chiếm được cả mạng doanh nghiệp — nên nó là mục tiêu giá trị nhất khi kiểm thử nội bộ." }
    ],
    mang: [
      { q: "Khi bạn mở https://play.edensoft.net, việc nào xảy ra đầu tiên?", o: ["Trình duyệt gửi ngay HTTP request tới server", "Trình duyệt phân giải tên miền qua DNS để lấy địa chỉ IP", "Hai bên bắt tay TLS để mã hoá", "Trình duyệt tải hình ảnh của trang"], a: 1, e: "Không có IP thì không biết gửi dữ liệu đi đâu. Chuỗi đúng là: DNS → bắt tay TCP → bắt tay TLS → HTTP request → HTTP response." },
      { q: "Cổng (port) mặc định của HTTPS và SSH lần lượt là?", o: ["80 và 21", "443 và 22", "443 và 3389", "8080 và 23"], a: 1, e: "HTTPS = 443, SSH = 22. Các cổng nên thuộc thêm: HTTP 80, DNS 53, RDP 3389, MySQL 3306." },
      { q: "Mạng 192.168.1.0/24 có bao nhiêu địa chỉ IP dùng được cho máy?", o: ["256", "254", "128", "65.534"], a: 1, e: "/24 còn 8 bit cho phần máy: 2^8 = 256 địa chỉ, trừ địa chỉ mạng (.0) và broadcast (.255) còn 254 máy dùng được." },
      { q: "Điểm khác biệt cốt lõi giữa TCP và UDP là gì?", o: ["TCP nhanh hơn UDP trong mọi trường hợp", "TCP đảm bảo dữ liệu đến đủ và đúng thứ tự (có bắt tay, có xác nhận); UDP gửi đi không đảm bảo, đổi lại nhẹ và nhanh hơn", "UDP chỉ dùng cho web, TCP chỉ dùng cho game", "Hai giao thức giống hệt nhau, chỉ khác tên"], a: 1, e: "TCP bắt tay 3 bước SYN → SYN-ACK → ACK và theo dõi từng gói. UDP “bắn rồi quên” nên được dùng cho DNS, video, thoại, game — nơi tốc độ quan trọng hơn độ đầy đủ tuyệt đối." },
      { q: "Vì sao bước đầu tiên của một cuộc kiểm thử xâm nhập thường là quét cổng (port scan)?", o: ["Để làm chậm máy chủ của đối phương", "Để biết máy đích đang mở dịch vụ nào, từ đó mới tra cứu được lỗ hổng tương ứng với từng dịch vụ", "Vì công cụ quét cổng miễn phí", "Để kiểm tra tốc độ mạng của chính mình"], a: 1, e: "Cổng mở = dịch vụ đang chạy. Biết dịch vụ và phiên bản của nó, pentester mới tra được lỗ hổng đã công bố và chọn đúng kỹ thuật kiểm thử. Tất nhiên việc này chỉ hợp pháp trong lab của bạn hoặc khi có giấy phép." }
    ],
    linux: [
      { q: "Lệnh ls -la khác lệnh ls ở điểm nào quan trọng nhất với dân bảo mật?", o: ["Chạy nhanh hơn", "Hiển thị cả file ẩn (bắt đầu bằng dấu chấm) kèm quyền, chủ sở hữu và kích thước của từng file", "Tự động sắp xếp file theo dung lượng", "Xoá các file tạm sau khi liệt kê"], a: 1, e: "File ẩn và cột quyền là hai thứ pentester nhìn đầu tiên: file ẩn hay chứa cấu hình/khóa bí mật, còn cột quyền cho biết file nào đang để lộ quá mức." },
      { q: "chmod 640 có nghĩa là gì?", o: ["Chủ sở hữu: đọc+ghi; Nhóm: chỉ đọc; Người khác: không có quyền", "Tất cả mọi người đều đọc và ghi được", "File sẽ bị xoá sau 640 giây", "Chủ sở hữu: thực thi; Nhóm: ghi; Người khác: đọc"], a: 0, e: "r=4, w=2, x=1. Số 6 = 4+2 (đọc+ghi) cho owner, 4 = chỉ đọc cho group, 0 = không quyền cho others. Đây là mức quyền hợp lý cho file cấu hình chứa thông tin nhạy cảm." },
      { q: "Thư mục nào của Linux chứa các file cấu hình hệ thống như /etc/passwd và /etc/shadow?", o: ["/var/log", "/home", "/etc", "/usr/bin"], a: 2, e: "/etc là “bộ não cấu hình” của hệ thống. /var/log chứa nhật ký, /home chứa thư mục người dùng, /usr/bin chứa chương trình." },
      { q: "Lệnh nào cho bạn biết máy Linux của mình đang mở những cổng nào?", o: ["ls -la /etc", "ss -tulpn", "cat /proc/cpuinfo", "df -h"], a: 1, e: "ss -tulpn liệt kê các socket đang lắng nghe kèm tiến trình sở hữu. Đây là lệnh kiểm tra bề mặt tấn công cơ bản nhất trên chính máy của bạn." },
      { q: 'Trong lệnh: cat access.log | grep "404" | wc -l — dấu | có tác dụng gì?', o: ["Chạy 3 lệnh cùng lúc ở 3 cửa sổ khác nhau", "Chuyền đầu ra của lệnh trước làm đầu vào cho lệnh sau, tạo thành một chuỗi xử lý", "Xoá file access.log sau khi đọc", "Chạy lệnh với quyền root"], a: 1, e: "Đó là cơ chế pipe: cat đọc file → grep lọc dòng chứa 404 → wc đếm số dòng. Kết quả cuối cùng là số yêu cầu lỗi 404 trong log." }
    ],
    lab: [
      { q: "Mac mini của bạn dùng chip Apple Silicon. Khi tải Kali Linux bạn phải chọn bản nào?", o: ["Bản amd64", "Bản ARM64", "Bản 32-bit", "Bản nào cũng được, cài xong tự chuyển đổi"], a: 1, e: "Máy ảo hoá (virtualize) chạy hệ điều hành khách cùng kiến trúc với chip thật. Apple Silicon là ARM nên cần bản ARM64; máy Intel mới dùng amd64." },
      { q: "Chế độ mạng nào nên dùng mặc định cho máy ảo Kali trong lab?", o: ["Bridged — để máy ảo ngang hàng với mọi máy trong nhà", "NAT — máy ảo ra được Internet để cập nhật nhưng bên ngoài không chạm vào được", "Tắt mạng hoàn toàn", "Mở port forwarding mọi cổng vào máy ảo"], a: 1, e: "NAT cân bằng tốt nhất cho máy tấn công: ra Internet được, vào bị chặn. Với máy mục tiêu nhiều lỗ hổng, Host-only còn an toàn hơn. Bridged phơi máy ảo ra mạng nhà là lựa chọn cần tránh." },
      { q: "Snapshot của máy ảo dùng để làm gì?", o: ["Chụp ảnh màn hình máy ảo để chia sẻ", "Lưu lại trạng thái của máy ảo tại một thời điểm để quay lui khi làm hỏng hệ thống", "Tăng tốc độ mạng của máy ảo", "Sao lưu file sang máy thật"], a: 1, e: "Snapshot là “điểm lưu game”: cài xong chụp một bản sạch, trước buổi thực hành chụp thêm một bản. Làm hỏng gì, khôi phục lại trong vài chục giây." },
      { q: "Sau khi cài Kali xong với tài khoản mặc định kali / kali, việc cần làm ngay là gì?", o: ["Tắt tường lửa của máy ảo", "Đổi mật khẩu mặc định bằng lệnh passwd", "Chia sẻ tài khoản này cho bạn bè dùng chung lab", "Cài thêm càng nhiều công cụ càng tốt"], a: 1, e: "Mật khẩu mặc định kali/kali ai cũng biết. Để nguyên nó trên bất kỳ máy nào có kết nối mạng là tự mở cửa cho người khác đăng nhập vào máy của bạn." }
    ],
    final: [
      { q: "Một bài kiểm thử xâm nhập được coi là hợp pháp khi nào?", o: ["Khi người kiểm thử có ý định tốt", "Khi có sự cho phép của chủ hệ thống và thực hiện trong phạm vi (scope) đã thỏa thuận", "Khi hệ thống đó có lỗ hổng thật", "Khi không gây thiệt hại gì"], a: 1, e: "Ý định tốt không thay được giấy phép. Hai điều kiện bắt buộc: được chủ hệ thống cho phép và ở trong phạm vi đã thỏa thuận. (Ôn lại Bài 1)" },
      { q: "Mạng con /26 có bao nhiêu địa chỉ IP dùng được cho máy?", o: ["64", "62", "32", "30"], a: 1, e: "/26 còn 6 bit cho phần máy: 2^6 = 64, trừ địa chỉ mạng và broadcast còn 62. (Ôn lại Bài 4)" },
      { q: "Dịch vụ SSH lắng nghe ở cổng nào theo mặc định?", o: ["21", "22", "23", "3389"], a: 1, e: "SSH = 22. 21 là FTP, 23 là Telnet (không mã hoá, nên tránh), 3389 là RDP của Windows. (Ôn lại Bài 4)" },
      { q: "Thứ tự đúng của bắt tay TCP 3 bước là?", o: ["ACK → SYN → SYN-ACK", "SYN → ACK → SYN-ACK", "SYN → SYN-ACK → ACK", "FIN → SYN → ACK"], a: 2, e: "Client gửi SYN, server trả SYN-ACK, client xác nhận ACK — kết nối được thiết lập. (Ôn lại Bài 4)" },
      { q: "Quyền 755 trên một file script nghĩa là?", o: ["Chủ sở hữu: đọc+ghi+thực thi; Nhóm và người khác: đọc+thực thi", "Mọi người chỉ được đọc", "Chủ sở hữu: chỉ thực thi; còn lại không có quyền", "File tự xoá sau 755 lần chạy"], a: 0, e: "7 = 4+2+1 (rwx) cho owner; 5 = 4+1 (r-x) cho group và others. Đây là quyền điển hình cho file chương trình. (Ôn lại Bài 5)" },
      { q: "DNS theo mặc định sử dụng cổng nào?", o: ["443", "53", "25", "110"], a: 1, e: "DNS dùng cổng 53 (chủ yếu qua UDP, truy vấn lớn mới dùng TCP). 25 là SMTP gửi thư, 443 là HTTPS. (Ôn lại Bài 4)" },
      { q: "File nào trên Linux chứa danh sách tài khoản người dùng của hệ thống?", o: ["/var/log/auth.log", "/etc/passwd", "/home/users.txt", "/usr/bin/passwd"], a: 1, e: "/etc/passwd chứa thông tin tài khoản (tên, UID, thư mục nhà, shell). Mật khẩu dạng băm nằm ở /etc/shadow với quyền hạn chế hơn nhiều. (Ôn lại Bài 5)" },
      { q: "Vì sao không nên đặt máy mục tiêu Metasploitable (cố tình đầy lỗ hổng) ở chế độ mạng Bridged trong mạng nhà?", o: ["Vì Bridged làm máy ảo chạy chậm hơn", "Vì máy ảo sẽ thành một máy ngang hàng trong mạng thật, và một hệ thống đầy lỗ hổng như vậy có thể bị chính các máy/thiết bị khác — hoặc kẻ xấu đã lọt vào mạng — tấn công thật", "Vì Bridged không hỗ trợ Linux", "Vì chế độ đó tốn phí"], a: 1, e: "Máy mục tiêu phải bị cô lập trong lab (NAT hoặc Host-only). Phơi một hệ thống yếu ra mạng thật là tự tạo rủi ro cho cả nhà. (Ôn lại Bài 6)" },
      { q: "Lệnh nào dùng để tìm file theo tên trên toàn bộ cây thư mục Linux?", o: ["grep", "find", "ls", "locate --all"], a: 1, e: 'find là công cụ chuẩn: ví dụ find / -name "*.conf" 2>/dev/null tìm mọi file .conf từ thư mục gốc. (Ôn lại Bài 5)' },
      { q: "Bạn tình cờ phát hiện lỗ hổng của một hệ thống thật kèm khả năng xem dữ liệu người dùng. Hành động đúng chuẩn mũ trắng là?", o: ["Khai thác sâu để hiểu hết mức độ nguy hiểm", "Tải dữ liệu về để chứng minh lỗ hổng là thật", "Dừng lại ở bằng chứng tối thiểu, không đọc/tải dữ liệu người dùng, báo riêng cho chủ hệ thống", "Đăng công khai ngay trên diễn đàn"], a: 2, e: "Đó là responsible disclosure: dừng sớm, bằng chứng tối thiểu, báo riêng, cho thời gian vá. (Ôn lại Bài 1)" },
      { q: "Trong mô hình TCP/IP, lớp Vận chuyển (Transport) đảm nhiệm việc gì?", o: ["Định tuyến gói tin qua nhiều mạng bằng địa chỉ IP", "Đưa dữ liệu tới đúng ứng dụng trên máy đích (qua cổng) và đảm bảo độ tin cậy nếu dùng TCP", "Mã hoá toàn bộ dữ liệu người dùng", "Hiển thị nội dung trang web"], a: 1, e: "Lớp Transport (TCP/UDP) phân phối dữ liệu theo cổng tới đúng ứng dụng. Định tuyến bằng IP là việc của lớp Mạng (Internet). (Ôn lại Bài 4)" },
      { q: "Bạn dựng lab trên một máy Mac dùng chip Intel. Bản Kali cần tải là?", o: ["ARM64", "amd64", "Bản cho Raspberry Pi", "Bản cloud"], a: 1, e: "Chip Intel dùng kiến trúc x86-64, tức bản amd64. Apple Silicon mới dùng ARM64. Chọn sai bản là máy ảo không khởi động được. (Ôn lại Bài 6)" },
      { q: "Thanh ghi nào cho CPU biết lệnh tiếp theo phải thực thi nằm ở đâu?", o: ["RSP — con trỏ đỉnh stack", "RIP — con trỏ lệnh", "RAX — thanh ghi kết quả", "Không có thanh ghi nào làm việc đó"], a: 1, e: "RIP (Instruction Pointer) luôn trỏ tới lệnh sắp chạy. Ghi đè được RIP qua tràn bộ đệm là điều khiển được luồng chạy của chương trình. (Ôn lại Bài 2)" },
      { q: "Một hàm vừa được gọi. Khung stack của nó chứa những gì quan trọng nhất?", o: ["Toàn bộ mã nguồn của chương trình", "Biến cục bộ của hàm và địa chỉ quay về sau khi hàm kết thúc", "Danh sách mọi file trên máy", "Mật khẩu của người dùng"], a: 1, e: "Stack frame = biến cục bộ + địa chỉ quay về (+ các thanh ghi đã lưu). Địa chỉ quay về nằm trên stack là lý do tràn bộ đệm trên stack nguy hiểm đến vậy. (Ôn lại Bài 2)" },
      { q: "Dữ liệu nào sau đây điển hình thuộc vùng heap?", o: ["Địa chỉ quay về của hàm đang chạy", "Nội dung file do người dùng mở, kích thước chỉ biết lúc chạy và cần sống lâu hơn một hàm", "Lệnh máy đang thực thi trong CPU", "Biến đếm của một vòng lặp nhỏ trong hàm"], a: 1, e: "Heap dùng cho cấp phát động: kích thước/tuổi thọ không biết trước. Biến cục bộ và địa chỉ quay về thuộc stack. (Ôn lại Bài 2)" },
      { q: "Khi tắt điện đột ngột, dữ liệu đang nằm trong RAM sẽ thế nào?", o: ["Tự động được lưu hết xuống ổ đĩa", "Mất toàn bộ — RAM là bộ nhớ tạm, chỉ giữ dữ liệu khi có điện", "Chuyển sang thanh ghi để chờ mở máy lại", "Được gửi lên máy chủ của nhà sản xuất"], a: 1, e: "RAM là bộ nhớ khả biến (volatile). Muốn dữ liệu sống qua lần tắt máy, chương trình phải chủ động ghi nó xuống ổ đĩa. (Ôn lại Bài 2)" },
      { q: "Trên Linux, tài khoản root có UID bằng bao nhiêu và đặc biệt ở điểm nào?", o: ["UID 1000, là tài khoản thường đầu tiên", "UID 0, toàn quyền trên hệ thống, bỏ qua hầu hết kiểm tra quyền", "UID 1, chính là systemd", "UID 999, chỉ dùng cho dịch vụ"], a: 1, e: "Root = UID 0 = toàn quyền. Mọi bài leo thang đặc quyền trên Linux đều hướng tới việc chạy lệnh với UID 0. (Ôn lại Bài 3)" },
      { q: "Lệnh systemctl và journalctl trên Linux dùng để làm gì?", o: ["Cài phần mềm và gỡ phần mềm", "Quản lý dịch vụ của systemd (start/stop/status/enable) và đọc nhật ký hệ thống tập trung", "Đổi quyền file và đổi chủ file", "Quét cổng và phân tích gói tin"], a: 1, e: "systemctl điều khiển các service do systemd (PID 1) quản lý; journalctl đọc journal — nhật ký tập trung của hệ thống và dịch vụ. (Ôn lại Bài 3)" },
      { q: "File /etc/shadow trên Linux chứa gì và ai đọc được?", o: ["Danh sách thư mục của mọi người dùng; ai cũng đọc được", "Mật khẩu đã băm của các tài khoản; chỉ root mới đọc được", "Nhật ký đăng nhập; nhóm quản trị đọc được", "Cấu hình mạng; mọi dịch vụ đều đọc được"], a: 1, e: "/etc/passwd ai cũng đọc được nhưng chỉ chứa thông tin tài khoản, không còn mật khẩu. Mật khẩu dạng băm nằm ở /etc/shadow với quyền hạn chế cho root — đọc được file này là dấu hiệu máy đã bị chiếm quyền cao. (Ôn lại Bài 3)" },
      { q: "Trên Windows, tài khoản nào có quyền cao nhất trên một máy, tương đương root của Linux?", o: ["Guest", "SYSTEM", "Người dùng thường thuộc nhóm Users", "Tài khoản Microsoft trực tuyến"], a: 1, e: "Các dịch vụ Windows thường chạy bằng tài khoản SYSTEM — toàn quyền trên máy đó. Leo thang lên SYSTEM là mục tiêu kinh điển khi kiểm thử máy Windows. (Ôn lại Bài 3)" },
      { q: "PowerShell trên Windows tương đương với công cụ nào của Linux về vai trò?", o: ["systemd", "Bash/terminal — môi trường dòng lệnh và kịch bản để quản lý hệ thống", "Registry", "Active Directory"], a: 1, e: "PowerShell là terminal + ngôn ngữ kịch bản chủ lực của Windows (Get-Process, Get-Service, Get-WinEvent…). Nó mạnh tới mức vừa là công cụ điều tra chính, vừa là công cụ bị kẻ tấn công lợi dụng nhiều nhất. (Ôn lại Bài 3)" }
    ]
  };
  var LETTERS = ["A", "B", "C", "D"];

  document.querySelectorAll(".quiz[data-quiz]").forEach(function (quizEl) {
    var key = quizEl.getAttribute("data-quiz");
    var questions = QUIZZES[key];
    if (!questions) return;
    var body = quizEl.querySelector(".quiz-body");
    var submitBtn = quizEl.querySelector("[data-submit]");
    var retryBtn = quizEl.querySelector("[data-retry]");
    var scoreEl = quizEl.querySelector("[data-score]");
    var selected = {};

    questions.forEach(function (item, qi) {
      var qDiv = document.createElement("div"); qDiv.className = "q";
      var qp = document.createElement("p"); qp.className = "qq";
      qp.textContent = "Câu " + (qi + 1) + ". " + item.q;
      var opts = document.createElement("div"); opts.className = "opts";
      item.o.forEach(function (optText, oi) {
        var b = document.createElement("button"); b.type = "button"; b.className = "opt";
        b.innerHTML = '<span class="letter">' + LETTERS[oi] + "</span><span>" + optText + "</span>";
        b.addEventListener("click", function () {
          if (quizEl.classList.contains("graded")) return;
          selected[qi] = oi;
          opts.querySelectorAll(".opt").forEach(function (x) { x.classList.remove("sel"); });
          b.classList.add("sel");
        });
        opts.appendChild(b);
      });
      var ex = document.createElement("div"); ex.className = "explain";
      ex.innerHTML = "<b>Giải thích:</b> " + item.e;
      qDiv.appendChild(qp); qDiv.appendChild(opts); qDiv.appendChild(ex);
      body.appendChild(qDiv);
    });

    submitBtn.addEventListener("click", function () {
      var unanswered = questions.length - Object.keys(selected).length;
      if (unanswered > 0) {
        scoreEl.className = "score-msg fail";
        scoreEl.textContent = "Bạn còn " + unanswered + " câu chưa chọn đáp án.";
        return;
      }
      var correct = 0;
      quizEl.querySelectorAll(".q").forEach(function (qDiv, qi) {
        var opts = qDiv.querySelectorAll(".opt");
        opts.forEach(function (b, oi) {
          if (oi === questions[qi].a) b.classList.add("correct");
          else if (selected[qi] === oi) b.classList.add("wrong");
        });
        if (selected[qi] === questions[qi].a) correct++;
      });
      quizEl.classList.add("graded");
      submitBtn.hidden = true; retryBtn.hidden = false;
      var total = questions.length;
      var passMark = Math.round(total * 0.8);
      var passed = correct >= passMark;
      scoreEl.className = "score-msg " + (passed ? "pass" : "fail");
      scoreEl.textContent = "Kết quả: " + correct + "/" + total + (passed ? " — Đạt! Bài này coi như đã chắc." : " — Chưa đạt (cần ít nhất " + passMark + "/" + total + "). Đọc lại lời giải rồi làm lại nhé.");
      if (passed) {
        passedQuizzes[key] = true;
        updateProgress();
      }
      if (key === "final") {
        var banner = document.getElementById("finalBanner");
        if (banner) {
          banner.classList.add("show");
          if (passed) {
            banner.innerHTML = "<strong>Chúc mừng — bạn đã hoàn thành Phần 1: Nền tảng.</strong><br />Kết hợp với việc làm xong các bài tập và checklist dựng lab, bạn đã đủ nền để đi tiếp. Khi sẵn sàng, hãy nhắn <strong>“làm Phần 2”</strong> để mở khoá phần Lập trình tự động hoá (Python + Bash + cách web vận hành).";
          } else {
            banner.innerHTML = "<strong>Chưa qua được bài thi cuối phần — không sao cả.</strong><br />Mỗi lời giải ở trên đều ghi rõ câu đó thuộc bài nào. Ôn lại đúng những bài đó, làm lại quiz của bài, rồi thi lại. Nền tảng chắc thì các phần sau mới nhẹ nhàng.";
          }
        }
      }
    });

    retryBtn.addEventListener("click", function () {
      selected = {};
      quizEl.classList.remove("graded");
      quizEl.querySelectorAll(".opt").forEach(function (b) { b.classList.remove("sel", "correct", "wrong"); });
      scoreEl.textContent = ""; scoreEl.className = "score-msg";
      submitBtn.hidden = false; retryBtn.hidden = true;
      if (key === "final") {
        var banner = document.getElementById("finalBanner");
        if (banner) banner.classList.remove("show");
      }
    });
  });
})();
