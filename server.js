const express = require("express");
const { connect, executeQuery, isConnected } = require("./snowflake");
const path = require("path");
require("dotenv").config();

const app = express();
app.use(express.json());
app.use(express.static("public"));

// Request Logger Middleware
app.use((req, res, next) => {
  if (req.url.startsWith("/api")) {
    console.log(
      `[${new Date().toLocaleTimeString()}] API REQUEST: ${req.method} ${req.url}`,
    );
  }
  next();
});

let worldState = { ENEMY_SPEED: 2.0, SHIP_SPEED: 5.0, FIRE_RATE: 500 };

// Sync World State from Snowflake every 5 seconds
async function syncWorldState() {
  if (!isConnected()) return;
  try {
    const rows = await executeQuery(
      "SELECT ENEMY_SPEED, SHIP_SPEED, FIRE_RATE FROM WORLD_STATE WHERE ID = 1",
    );
    if (rows && rows.length > 0) {
      worldState = rows[0];
      console.log("World state synced:", worldState);
    }
  } catch (err) {
    console.log("World state sync idle (waiting for connection...)");
  }
}

// Initial Sync and interval
setInterval(syncWorldState, 5000);

app.get("/api/state", async (req, res) => {
  if (!isConnected())
    return res.status(503).json({ error: "Snowflake not connected" });
  try {
    const playerRows = await executeQuery(
      "SELECT X, Y, SCORE, LIVES FROM PLAYER_STATE WHERE PLAYER_ID = ?",
      ["player1"],
    );
    res.json({
      player: playerRows[0],
      world: worldState,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/action", async (req, res) => {
  if (!isConnected())
    return res.status(503).json({ error: "Snowflake not connected" });
  const { action, x, y, score, lives } = req.body;

  try {
    let sql = "";
    let binds = [];

    if (
      action === "move" ||
      action === "hit" ||
      action === "die" ||
      action === "game_over"
    ) {
      sql = `
        MERGE INTO PLAYER_STATE AS target
        USING (SELECT ? AS id, ? AS x, ? AS y, ? AS lives, ? AS score) AS source
        ON target.PLAYER_ID = source.id
        WHEN MATCHED THEN
          UPDATE SET X = source.x, Y = source.y, LIVES = source.lives, SCORE = source.score, UPDATED_AT = CURRENT_TIMESTAMP()
        WHEN NOT MATCHED THEN
          INSERT (PLAYER_ID, X, Y, LIVES, SCORE, UPDATED_AT) 
          VALUES (source.id, source.x, source.y, source.lives, source.score, CURRENT_TIMESTAMP())
      `;
      binds = ["player1", x, y, lives, score];
    }

    if (sql) {
      await executeQuery(sql, binds);
    }

    if (action === "game_over") {
      const historySql =
        "INSERT INTO MATCH_HISTORY (PLAYER_ID, FINAL_SCORE) VALUES (?, ?)";
      await executeQuery(historySql, ["player1", score]);
    }

    res.json({ status: "success", world: worldState });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
  console.log(`Server running on http://localhost:${PORT}`);
  try {
    await connect();
    await syncWorldState();
  } catch (err) {
    console.error(
      "Failed to connect to Snowflake. Please check your .env credentials.",
    );
  }
});
