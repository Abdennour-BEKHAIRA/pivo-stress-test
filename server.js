const express = require("express");
const app = express();
const port = process.env.PORT || 8080;

console.log("PivoCloud Stress Test Starting...");

// Memory test
const leaks = [];
app.get("/memory", (req, res) => {
  const size = parseInt(req.query.size) || 10;
  for (let i = 0; i < size; i++) {
    leaks.push(Buffer.alloc(1024 * 1024, "X"));
  }
  const used = process.memoryUsage();
  res.json({
    allocated: size + "MB",
    heapUsed: Math.round(used.heapUsed / 1024 / 1024) + "MB",
    leaks: leaks.length
  });
});

// CPU test
app.get("/cpu", (req, res) => {
  const limit = parseInt(req.query.limit) || 100000;
  const primes = [];
  for (let i = 2; i <= limit; i++) {
    let prime = true;
    for (let j = 2; j * j <= i; j++) {
      if (i % j === 0) {
        prime = false;
        break;
      }
    }
    if (prime) primes.push(i);
  }
  res.json({ primes: primes.length, limit: limit });
});

// Environment test
app.get("/env", (req, res) => {
  res.json({
    port: process.env.PORT,
    nodeEnv: process.env.NODE_ENV,
    memory: process.memoryUsage(),
    uptime: process.uptime()
  });
});

// Slow response test
app.get("/slow", async (req, res) => {
  const seconds = parseInt(req.query.seconds) || 10;
  await new Promise(resolve => setTimeout(resolve, seconds * 1000));
  res.json({ waited: seconds + " seconds" });
});

// Simple endpoint
app.get("/simple", (req, res) => {
  res.json({ status: "ok", time: Date.now() });
});

// Main page
app.get("/", (req, res) => {
  res.send(`
    <html>
    <head><title>PivoCloud Stress Test</title></head>
    <body>
      <h1>PivoCloud Stress Tests</h1>
      <button onclick="test('/memory?size=50')">Test 50MB Memory</button>
      <button onclick="test('/cpu?limit=500000')">Test CPU</button>
      <button onclick="test('/slow?seconds=15')">15 Second Delay</button>
      <button onclick="test('/env')">Show Env</button>
      <div id="result"></div>
      <script>
        async function test(url) {
          const start = Date.now();
          const res = await fetch(url);
          const data = await res.json();
          const time = Date.now() - start;
          document.getElementById("result").innerHTML = 
            "<pre>" + JSON.stringify(data, null, 2) + "\\nTime: " + time + "ms</pre>";
        }
      </script>
    </body>
    </html>
  `);
});

app.listen(port, () => {
  console.log("Server running on port " + port);
});
