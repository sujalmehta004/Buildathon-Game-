-- Snowflake Schema Setup for Space Shooter

-- Create Tables
CREATE OR REPLACE TABLE WORLD_STATE (
    id INT PRIMARY KEY,
    enemy_speed FLOAT,
    ship_speed FLOAT,
    fire_rate FLOAT, -- ms between shots
    updated_at TIMESTAMP_NTZ DEFAULT CURRENT_TIMESTAMP()
);

CREATE OR REPLACE TABLE PLAYER_STATE (
    player_id VARCHAR PRIMARY KEY,
    x FLOAT,
    y FLOAT,
    score INT,
    lives INT,
    updated_at TIMESTAMP_NTZ DEFAULT CURRENT_TIMESTAMP()
);

-- Seed Initial World State
INSERT INTO WORLD_STATE (id, enemy_speed, ship_speed, fire_rate)
VALUES (1, 2.0, 5.0, 500.0);

-- Seed Initial Player State
INSERT INTO PLAYER_STATE (player_id, x, y, score, lives)
VALUES ('player1', 400.0, 350.0, 0, 3);

-- Match History Table
CREATE OR REPLACE TABLE MATCH_HISTORY (
    match_id INT AUTOINCREMENT PRIMARY KEY,
    player_id VARCHAR,
    final_score INT,
    match_ended_at TIMESTAMP_NTZ DEFAULT CURRENT_TIMESTAMP()
);
