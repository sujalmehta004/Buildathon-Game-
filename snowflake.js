const snowflake = require('snowflake-sdk');
require('dotenv').config();

const connection = snowflake.createConnection({
  account: process.env.SNOWFLAKE_ACCOUNT,
  username: process.env.SNOWFLAKE_USERNAME,
  password: process.env.SNOWFLAKE_PASSWORD,
  database: process.env.SNOWFLAKE_DATABASE,
  schema: process.env.SNOWFLAKE_SCHEMA,
  warehouse: process.env.SNOWFLAKE_WAREHOUSE
});

function connect() {
  return new Promise((resolve, reject) => {
    connection.connect((err, conn) => {
      if (err) {
        console.error('Unable to connect: ' + err.message);
        reject(err);
      } else {
        console.log('Successfully connected to Snowflake.');
        resolve(conn);
      }
    });
  });
}

function executeQuery(sqlText, bindVars = []) {
  return new Promise((resolve, reject) => {
    if (!connection.isUp()) {
      return reject(new Error('Snowflake connection is not active. Check credentials.'));
    }
    console.log(`--- SNOWFLAKE QUERY [DB: ${process.env.SNOWFLAKE_DATABASE}] ---`);
    console.log('SQL:', sqlText);
    if (bindVars.length > 0) console.log('BINDS:', bindVars);

    connection.execute({
      sqlText,
      binds: bindVars,
      complete: (err, stmt, rows) => {
        if (err) {
          console.error('❌ SQL ERROR:', err.message);
          reject(err);
        } else {
          if (Array.isArray(rows)) {
            console.log(`✅ SQL SUCCESS (${rows.length} rows returned)`);
            if (rows.length > 0) {
                // Log metadata for non-SELECT queries (like MERGE/INSERT)
                console.log('   Result:', JSON.stringify(rows[0]));
            }
          }
          resolve(rows);
        }
      }
    });
  });
}

function isConnected() {
  return connection.isUp();
}

module.exports = { connect, executeQuery, isConnected };
