# 🚀 Snowflake Galactic Odyssey

A high-octane space shooter game built to demonstrate real-time data persistence and dynamic game configuration using **Snowflake**. Navigate the cosmos, blast enemies, and see your stats synced instantly to the cloud.

---

## 🛠️ Tech Stack

- **Frontend**: 
  - Pure **HTML5 Canvas** for smooth gameplay.
  - **Vanilla JavaScript** (ES6+) for game logic.
  - Modern UI design with the **Inter** font and sleek glassmorphism effects.
- **Backend**: 
  - **Node.js** with **Express.js** providing a robust API layer.
- **Database**: 
  - **Snowflake** for high-performance data warehousing and real-time state management.
- **Environment**: 
  - `dotenv` for secure credential management.

---

## ❄️ Snowflake Integration

This project isn't just a game; it's a live demonstration of Snowflake's capabilities in a high-concurrency environment:

### 🔄 Real-Time Persistence
Every significant player action (movement, hits, lives lost) is synced to the `PLAYER_STATE` table using Snowflake's powerful `MERGE` statement. This ensures your progress is never lost, even if you refresh the browser.

### ⚙️ Dynamic Game Balancing
The game's difficulty isn't hardcoded. It periodically pulls the **World State** (enemy speed, ship speed, fire rate) from the `WORLD_STATE` table. This allows developers to tune the game difficulty for all players simultaneously by simply updating a row in Snowflake—no server restarts required!

### 📊 Match History
Upon a "Mission Failed" state, the game automatically logs the final score to the `MATCH_HISTORY` table, creating a perfect dataset for future leaderboards or player analytics.

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js installed on your machine.
- A Snowflake account.

### 2. Installation
```bash
git clone <your-repo-url>
cd "Buildathon Game"
npm install
```

### 3. Database Setup
Execute the contents of `schema.sql` in your Snowflake Worksheet (or via CLI) to create the necessary tables and seed the initial state.

### 4. Configuration
Create a `.env` file in the root directory and add your Snowflake credentials:
```env
SNOWFLAKE_ACCOUNT=your_account_id
SNOWFLAKE_USERNAME=your_username
SNOWFLAKE_PASSWORD=your_password
SNOWFLAKE_DATABASE=YOUR_DB
SNOWFLAKE_SCHEMA=PUBLIC
SNOWFLAKE_WAREHOUSE=COMPUTE_WH
```

### 5. Launch
```bash
node server.js
```
Visit `http://localhost:3000` and start your odyssey!

---

## 🕹️ Controls
- **Arrow Keys**: Navigate your starship.
- **Spacebar**: Fire lasers.
- **Goal**: Destroy as many enemies as possible while surviving!

---

*Built for the Snowflake Buildathon.*
