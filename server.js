const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 4000;

app.use(express.urlencoded({ extended: true }));

const filePath = path.join(__dirname, "capsules.json");

function getCapsules() {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, "[]");
  }
  return JSON.parse(fs.readFileSync(filePath));
}

function saveCapsules(data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}


function layout(title, content) {
  return `
  <html>
  <head>
    <title>${title}</title>
    <style>
      body {
        margin: 0;
        font-family: Arial, sans-serif;
        background: linear-gradient(135deg, #1e3c72, #2a5298);
        display: flex;
        justify-content: center;
        align-items: center;
        height: 100vh;
        color: white;
      }

      .container {
        background: rgba(255,255,255,0.1);
        padding: 40px;
        border-radius: 15px;
        width: 420px;
        text-align: center;
        box-shadow: 0 8px 20px rgba(0,0,0,0.3);
        backdrop-filter: blur(10px);
      }

      h1, h2 {
        margin-bottom: 20px;
      }

      input {
        width: 100%;
        padding: 10px;
        margin: 10px 0;
        border-radius: 8px;
        border: none;
        outline: none;
      }

      button {
        width: 100%;
        padding: 12px;
        border: none;
        border-radius: 8px;
        background: #00e0ff;
        font-weight: bold;
        cursor: pointer;
        transition: 0.3s;
      }

      button:hover {
        background: #0077ff;
        color: white;
      }

      a {
        display: inline-block;
        margin-top: 15px;
        color: #00e0ff;
        text-decoration: none;
        font-weight: bold;
      }

      .message {
        font-size: 18px;
        margin: 15px 0;
        color: #00ffcc;
      }

      .error {
        color: #ff4d4d;
      }
    </style>
  </head>
  <body>
    <div class="container">
      ${content}
    </div>
  </body>
  </html>
  `;
}


app.get("/", (req, res) => {
  res.send(layout("Digital Time Capsule", `
      <h1>🕰 Digital Time Capsule</h1>
      <form method="POST" action="/create">
        <input type="text" name="message" placeholder="Enter your secret message" required>
        <input type="date" name="date" required>
        <button type="submit">Create Capsule</button>
      </form>
  `));
});


app.post("/create", (req, res) => {
  const { message, date } = req.body;
  const capsules = getCapsules();
  const id = Date.now();

  capsules.push({ id, message, date });
  saveCapsules(capsules);

  res.send(layout("Capsule Created", `
      <h2>✅ Capsule Created!</h2>
      <p>Unlock Date: <strong>${date}</strong></p>
      <a href="/capsule/${id}">🔓 Open Capsule</a>
      <br>
      <a href="/">⬅ Back Home</a>
  `));
});


app.get("/capsule/:id", (req, res) => {
  const id = Number(req.params.id);
  const capsules = getCapsules();
  const capsule = capsules.find(c => c.id === id);

  if (!capsule) {
    return res.send(layout("Error", `
        <h2 class="error">❌ Capsule Not Found</h2>
        <a href="/">Back Home</a>
    `));
  }

  const today = new Date();
  const selectedDate = new Date(capsule.date);

  today.setHours(0,0,0,0);
  selectedDate.setHours(0,0,0,0);

  if (today >= selectedDate) {
    return res.send(layout("Expired", `
        <h2 class="error">⛔ Capsule Expired</h2>
        <p>This capsule was valid only before <strong>${capsule.date}</strong></p>
        <a href="/">Back Home</a>
    `));
  }

  res.send(layout("Capsule Opened", `
      <h2>🎉 Capsule Opened!</h2>
      <div class="message">${capsule.message}</div>
      <p>Valid Until: <strong>${capsule.date}</strong></p>
      <a href="/">⬅ Back Home</a>
  `));
});


app.listen(PORT, () => {
  console.log("🚀 Server running on http://localhost:4000");
});
