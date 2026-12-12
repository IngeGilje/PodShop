// PodShop
// Run with: node server.js

// const serverStatus = 1;  // http://ingegilje.no on web server
// const serverStatus = 2;  // http://localhost on development PC
const serverStatus = 2;

// const sqlStatus = 1;  // http://localhost on development PC for podShop
// const sqlStatus = 2;  // http://localhost on web server PC for podShop
const sqlStatus = 1;

import express from "express";
import session from "express-session";
import cors from "cors";
import mysql from "mysql2/promise";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcrypt";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const nineNine = 999999998;
const minusNineNine = -999999998;

// Middleware in an Express.js server.
// Middleware = functions that run automatically for every request before your route handlers
const app = express();
// If the request body contains JSON, automatically parse it into a JavaScript object
app.use(express.json());
app.use(cors());

// Turn ON the ability for server to remember users
app.use(session({
  secret: "secret",
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,      // must be false on http
    sameSite: "lax"     // or "none" if cross-site
  }
}));

// Check if server (this server) is running
let routePath = "";
if (serverStatus === 1) routePath = "/api/health";
if (serverStatus === 2) routePath = "/health";
app.post(routePath, async (req, res) => {
  res.status(200).send('OK');
});

// Get information from the session
routePath = "";
if (serverStatus === 1) routePath = "/api/profile";
if (serverStatus === 2) routePath = "/profile";
app.post(routePath, async (req, res) => {

  if (req.session.username) {
    res.json({
      username: req.session.username,
      securityLevel: req.session.securityLevel,
      userId: req.session.userId,
    });
  } else {
    res.status(401).json({ error: "No session data found" });
  }
});

// Start the server on devolpment PC
app.listen(3001, () => {

  if (sqlStatus === 1) console.log("🚀 Server running at http://localhost:3001");
});

// Start the server on web server PC
app.listen(3006, () => {

  if (sqlStatus === 2) console.log("🚀 Server running at http://localhost:3006");
});

// Get current user info
routePath = "";
if (serverStatus === 1) routePath = "/api/me";
if (serverStatus === 2) routePath = "/me";
app.post(routePath, async (req, res) => {

  if (req.session.user) {

    res.send(req.session.user);
  } else {

    res.status(401).send("Not logged in");
  }
});

// Destroy / clear session
routePath = "";
if (serverStatus === 1) routePath = "/api/logout";
if (serverStatus === 2) routePath = "/logout";
app.post(routePath, async (req, res) => {

  req.session.destroy(() => {
    res.send("Session destroyed");
  });
});

let mySqlDB;
const today = new Date();

// Run main
main();

async function main() {

  try {

    // Connect mySQL podshop developer PC
    switch (sqlStatus) {

      case 1: {

        // Connect to MySQL
        mySqlDB = mysql.createPool({
          host: 'localhost',
          user: 'Inge',
          password: 'Sommer--2025',
          database: 'podshop',
          waitForConnections: true,
          connectionLimit: 10,
          queueLimit: 0,
          port: 3306
        });

        break;
      };

      case 2: {

        // Connect to MySQL
        mySqlDB = mysql.createPool({
          host: 'localhost',
          user: 'Inge',
          password: 'Vinter-2025',
          database: 'podshop',
          waitForConnections: true,
          connectionLimit: 10,
          queueLimit: 0,
          port: 3306
        });

        break;
      };
    }

    console.log("✅ Connected to MySQL");
    /*
    try {
      await pool.query("SELECT 1");
      console.log("✅ Connected to MySQL");
    } catch (error) {
      console.error("❌ MySQL connection failed:", error.message);
      process.exit(1);
    }
    */

    // validate user
    routePath = "";
    if (serverStatus === 1) routePath = "/api/login";
    if (serverStatus === 2) routePath = "/login";
    app.post(routePath, async (req, res) => {

      try {

        const userId = req.body.userId;
        const password = req.body.password;

        // get password
        const SQLquery = `
          SELECT password FROM podshop.users
          WHERE 
            deleted = 'N'
            AND userId = ${userId};`;

        console.log('SQLquery :', SQLquery);
        const [rows] = await mySqlDB.query(SQLquery);
        if (rows.length === 1 && (rows[0].password === password)) {

          res.status(200).send('OK');
        } else {

          res.status(401).send("Not OK");
        }

      } catch (err) {
        res.json({ success: false });
      };
    });

    // Update voucher file name
    routePath = "";
    if (serverStatus === 1) routePath = "/api/updateVoucherFileName";
    if (serverStatus === 2) routePath = "/updateVoucherFileName";
    app.post(routePath, async (req, res) => {

      try {

        const lastUpdate = today.toISOString();
        const user = req.body.user;
        const transactionId = req.body.transactionId;
        const voucherFileName = req.body.voucherFileName;

        // Update a row in transactions table
        const SQLquery = `
        UPDATE podshop.transactions
        SET
          user = '${user}',
          lastUpdate = '${lastUpdate}',
          voucherFileName = '${voucherFileName}'
        WHERE transactionId = ${transactionId};`;

        console.log('SQLquery :', SQLquery);
        const [rows] = await mySqlDB.query(SQLquery);

        // Send a JSON response to the client containing the data
        res.json(rows);
      } catch (err) {

        console.log(`Database error in ${routePath}:`, err.message);
        res.status(500).json({ error: err.message });
      }
    });

    // Check if file exist
    routePath = "";
    if (serverStatus === 1) routePath = "/api/checkIfFileExist";
    if (serverStatus === 2) routePath = "/checkIfFileExist";
    app.post(routePath, async (req, res) => {

      let fileName;
      if (path.isAbsolute(req.body.fileName)) {

        fileName = req.body.fileName;
      } else {

        fileName = path.join(__dirname, "data", req.body.fileName);
      }

      try {

        await fs.access(fileName);
        res.sendStatus(200);
      } catch (err) {

        res.sendStatus(404);
      }
    });

    // Requests for accounts
    routePath = "";
    if (serverStatus === 1) routePath = "/api/accounts";
    if (serverStatus === 2) routePath = "/accounts";
    app.post(routePath, async (req, res) => {

      const action = req.body.action;
      const lastUpdate = today.toISOString();

      switch (action) {

        case 'select': {

          const podshopId = Number(req.body.podshopId);
          //const fixedCost = req.body.fixedCost;

          try {

            let SQLquery = `
            SELECT * FROM podshop.accounts
            WHERE podshopId = ${podshopId}
            AND deleted <> 'Y'`;
            SQLquery += ` ORDER BY name ASC, accountId ASC;`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'highestAccountId': {

          const podshopId = Number(req.body.podshopId);

          try {

            let SQLquery = `
            SELECT * FROM podshop.accounts
            WHERE podshopId = ${podshopId}
            AND deleted <> 'Y'
            ORDER BY accountId DESC
            LIMIT 1;`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'update': {

          try {

            const accountId = req.body.accountId;
            const user = req.body.user;
            const fixedCost = req.body.fixedCost;
            const accountName = req.body.accountName;

            const SQLquery = `
            UPDATE podshop.accounts
            SET 
              user = '${user}',
              lastUpdate = '${lastUpdate}',
              name = '${accountName}',
              fixedCost = '${fixedCost}'
            WHERE accountId = ${accountId};`;
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'insert': {

          try {

            const podshopId = req.body.podshopId;
            const user = req.body.user;
            const accountName = req.body.accountName;
            const fixedCost = req.body.fixedCost;

            // Insert new row
            const SQLquery = `
                INSERT INTO accounts (
                  deleted,
                  podshopId,
                  user,
                  lastUpdate,
                  name,
                  fixedCost
                ) 
                VALUES (
                  'N',
                  ${podshopId},
                  '${user}',
                  '${lastUpdate}',
                  '${accountName}',
                  '${fixedCost}'
                  );
              `;

            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;

        }

        case 'delete': {

          try {

            const user = req.body.user;
            const accountId = req.body.accountId;

            // Delete table
            const SQLquery = `
            UPDATE podshop.accounts
              SET 
                deleted = 'Y',
                lastUpdate = '${lastUpdate}',
                user = '${user}'
              WHERE accountId = ${accountId};`;

            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }
      }
    });

    // Requests for users tabel
    routePath = "";
    if (serverStatus === 1) routePath = "/api/users";
    if (serverStatus === 2) routePath = "/users";
    app.post(routePath, async (req, res) => {

      const action = req.body.action;
      const lastUpdate = today.toISOString();

      switch (action) {

        case 'select': {

          try {

            let SQLquery = `
            SELECT * FROM podshop.users
            WHERE deleted <> 'Y'`;
            SQLquery += ` ORDER BY firstName`;

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'highestUserId': {

          const podshopId = Number(req.body.podshopId);

          try {

            let SQLquery = `
            SELECT * FROM podshop.users
            WHERE podshopId = ${podshopId}
            AND deleted <> 'Y'
            ORDER BY userId DESC
            LIMIT 1;`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'selectAll': {

          try {

            let SQLquery = `
            SELECT * FROM podshop.users;`;
            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'update': {

          try {

            const userId = req.body.userId;
            const user = req.body.user;
            const podshopId = req.body.podshopId;
            const email = req.body.email;
            const firstName = req.body.firstName;
            const lastName = req.body.lastName;
            const phone = req.body.phone;

            const SQLquery = `
            UPDATE podshop.users
            SET
              user = '${user}',
              podshopId = '${podshopId}',
              lastUpdate = '${lastUpdate}',
              email = '${email}',
              firstName = '${firstName}',
              lastName = '${lastName}',
              phone = '${phone}'
            WHERE userId = ${userId};
            `;
            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'updateUserPassword': {

          try {

            const userId = req.body.userId;
            const user = req.body.user;

            const securityLevel = req.body.securityLevel;
            let password = req.body.password;

            let SQLquery = '';
            if (password !== '') {

              // Hash the password
              const saltRounds = 10;
              //password = await bcrypt.hash(password, saltRounds);

              SQLquery = `
              UPDATE podshop.users
              SET
                user = '${user}',
                lastUpdate = '${lastUpdate}',
                password = '${password}',
                securityLevel = ${securityLevel}
              WHERE userId = ${userId};`;

            } else {

              SQLquery = `
              UPDATE podshop.users
              SET
                user = '${user}',
                lastUpdate = '${lastUpdate}',
                securityLevel = ${securityLevel}
              WHERE userId = ${userId};`;
            }

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'insert': {

          try {

            const podshopId = req.body.podshopId;
            const user = req.body.user;

            const email = req.body.email;
            const firstName = req.body.firstName;
            const lastName = req.body.lastName;
            const phone = req.body.phone;
            const securityLevel = req.body.securityLevel;
            const password = req.body.password;

            // Insert new row
            const SQLquery = `
            INSERT INTO users(
            deleted,
            podshopId,
            user,
            lastUpdate,
            email,
            firstName,
            lastName,
            phone,
            securityLevel,
            password
          )
          VALUES(
            'N',
            ${podshopId},
            '${user}',
            '${lastUpdate}',
            '${email}',
            '${firstName}',
            '${lastName}',
            '${phone}',
            ${securityLevel},
            '${password}'
          ); `;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'delete': {

          try {

            const user = req.body.user;

            const userId = req.body.userId;

            // Delete table
            const SQLquery = `
              UPDATE podshop.users
              SET
                deleted = 'Y',
                lastUpdate = '${lastUpdate}',
                user = '${user}'
              WHERE userId = ${userId};
          `;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        // validate user
        case 'validateUser': {

          try {

            let isValid = false;
            const userId = req.body.userId;
            const password = req.body.password;

            // get password
            const SQLquery = `
              SELECT password FROM podshop.users
              WHERE
                deleted = 'N'
                AND userId = ${userId}; `;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);
            if (rows.length === 1) isValid = true;
            if (isValid) {

              isValid = await bcrypt.compare(password, rows[0].password);
              rows[0].password = (isValid) ? 'OK' : 'Not OK';

              // Send a JSON response to the client containing the data
              res.json(rows);
            }

          } catch (err) {

          }
          break;
        }
      }
    });

    // Requests for bank accounts
    routePath = "";
    if (serverStatus === 1) routePath = "/api/bankaccounts";
    if (serverStatus === 2) routePath = "/bankaccounts";
    app.post(routePath, async (req, res) => {

      const action = req.body.action;
      const lastUpdate = today.toISOString();

      switch (action) {

        case 'select': {
          const podshopId = Number(req.body.podshopId);

          try {

            let SQLquery = `
            SELECT * FROM podshop.bankaccounts
            WHERE podshopId = ${podshopId}
              AND deleted <> 'Y'
            ORDER BY bankAccountId;
            `;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'highestBankAccountId': {

          const podshopId = Number(req.body.podshopId);

          try {

            let SQLquery = `
            SELECT * FROM podshop.bankaccounts
            WHERE podshopId = ${podshopId}
              AND deleted <> 'Y'
            ORDER BY bankAccountId DESC
            LIMIT 1;`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'update': {

          try {

            const user = req.body.user;
            const bankAccount = req.body.bankAccount;
            const name = req.body.name;
            const openingBalance = req.body.openingBalance;
            const openingBalanceDate = req.body.openingBalanceDate;
            const closingBalance = req.body.closingBalance;
            const closingBalanceDate = req.body.closingBalanceDate;
            const bankAccountId = req.body.bankAccountId;

            const SQLquery = `
            UPDATE podshop.bankaccounts
            SET
              user = '${user}',
              lastUpdate = '${lastUpdate}',
              bankAccount = '${bankAccount}',
              name = '${name}',
              openingBalance = '${openingBalance}',
              openingBalanceDate = '${openingBalanceDate}',
              closingBalance = '${closingBalance}',
              closingBalanceDate = '${closingBalanceDate}'
            WHERE bankAccountId = ${bankAccountId};`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'insert': {

          try {

            const podshopId = req.body.podshopId;
            const user = req.body.user;
            const bankAccount = req.body.bankAccount;
            const name = req.body.name;
            const openingBalanceDate = req.body.openingBalanceDate;
            const openingBalance = req.body.openingBalance;
            const closingBalanceDate = req.body.closingBalanceDate;
            const closingBalance = req.body.closingBalance;

            // Insert new row
            const SQLquery = `
            INSERT INTO bankaccounts(
              deleted,
              podshopId,
              user,
              lastUpdate,
              bankAccount,
              name,
              openingBalance,
              openingBalanceDate,
              closingBalance,
              closingBalanceDate
            ) VALUES(
              'N',
              ${podshopId},
              '${user}',
              '${lastUpdate}',
              '${bankAccount}',
              '${name}',
              '${openingBalance}',
              '${openingBalanceDate}',
              '${closingBalance}',
              '${closingBalanceDate}'
            );`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'delete': {

          try {

            const user = req.body.user;

            const bankAccountId = req.body.bankAccountId;

            // Delete table
            const SQLquery =
              `
                UPDATE podshop.bankaccounts
          SET
          deleted = 'Y',
            lastUpdate = '${lastUpdate}',
            user = '${user}'
                  WHERE bankAccountId = ${bankAccountId};
          `;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
            console.log('SQLquery: ', SQLquery);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }
      }
    });

    // Requests for podshops table
    routePath = "";
    if (serverStatus === 1) routePath = "/api/podshops";
    if (serverStatus === 2) routePath = "/podshops";
    app.post(routePath, async (req, res) => {

      const action = req.body.action;
      const lastUpdate = today.toISOString();

      switch (action) {

        case 'select': {

          try {

            const SQLquery = `
            SELECT * FROM podshop.podshops
            WHERE deleted <> 'Y'
            ORDER BY podshopId;`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'highestpodshopId': {

          const podshopId = Number(req.body.podshopId);

          try {

            let SQLquery = `
            SELECT * FROM podshop.podshops
            WHERE podshopId = ${podshopId}
            AND deleted <> 'Y'
            ORDER BY podshopId DESC
            LIMIT 1;`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'update': {

          try {

            const podshopId = req.body.podshopId;
            const user = req.body.user;

            const name = req.body.name;
            const street = req.body.street;
            const address2 = req.body.address2;
            const postalCode = req.body.postalCode;
            const city = req.body.city;
            const phone = req.body.phone;
            const email = req.body.email;

            const SQLquery = `        
            UPDATE podshop.podshops
            SET
              user = '${user}',
              lastUpdate = '${lastUpdate}',
              name = '${name}',
              street = '${street}',
              address2 = '${address2}',
              postalCode = '${postalCode}',
              city = '${city}',
              phone = '${phone}',
              email = '${email}'
            WHERE podshopId = ${podshopId};`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'insert': {

          try {

            const user = req.body.user;

            const name = req.body.name;
            const street = req.body.street;
            const address2 = req.body.address2;
            const postalCode = req.body.postalCode;
            const city = req.body.city;
            const phone = req.body.phone;
            const email = req.body.email;

            // Insert new row
            const SQLquery = `
            INSERT INTO podshops(
              deleted,
              user,
              lastUpdate,
              name,
              street,
              address2,
              postalCode,
              city,
              phone,
              email
            ) VALUES(
              'N',
              '${user}',
              '${lastUpdate}',
              '${name}',
              '${street}',
              '${address2}',
              '${postalCode}',
              '${city}',
              '${phone}',
              '${email}');
            `;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
            console.log('SQLquery :', SQLquery);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'delete': {

          try {

            const user = req.body.user;

            const podshopId = req.body.podshopId;

            // Delete table
            const SQLquery = `
            UPDATE podshop.podshops
            SET
              deleted = 'Y',
              user = '${user}',
              lastUpdate = '${lastUpdate}'
            WHERE podshopId = ${podshopId};`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
            console.log('SQLquery: ', SQLquery);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }
      }
    });

    // Requests for budgets table
    routePath = "";
    if (serverStatus === 1) routePath = "/api/budgets";
    if (serverStatus === 2) routePath = "/budgets";
    app.post(routePath, async (req, res) => {

      const action = req.body.action;
      const lastUpdate = today.toISOString();

      switch (action) {
        case 'select': {

          try {

            const podshopId = req.body.podshopId;
            const year = Number(req.body.year);
            const accountId = Number(req.body.accountId);

            let SQLquery = `
              SELECT * FROM podshop.budgets
              WHERE podshopId = ${podshopId}
              AND deleted <> 'Y'`;

            if (year !== nineNine) {
              SQLquery += `
              AND year = ${year}`;
            }
            if (accountId !== nineNine) {
              SQLquery += `
              AND accountId = ${accountId}`;
            }

            SQLquery += `
            ORDER BY year, accountId;`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
            console.log('SQLquery: ', SQLquery);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'highestBudgetId': {

          const podshopId = Number(req.body.podshopId);

          try {

            let SQLquery = `
            SELECT * FROM podshop.budgets
            WHERE podshopId = ${podshopId}
            AND deleted <> 'Y'
            ORDER BY budgetId DESC
            LIMIT 1;`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'update': {

          try {

            const budgetId = req.body.budgetId;
            const user = req.body.user;
            const accountId = req.body.accountId;
            const amount = req.body.amount;
            const year = req.body.year;
            const text = req.body.text;

            // Update row
            const SQLquery = `
              UPDATE podshop.budgets
              SET
                user = '${user}',
                lastUpdate = '${lastUpdate}',
                accountId = ${accountId},
                amount = ${amount},
                year = ${year},
                text = '${text}'
              WHERE budgetId = ${budgetId};
            `;

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'insert': {

          try {

            const podshopId = req.body.podshopId;
            const user = req.body.user;

            const accountId = req.body.accountId;
            const amount = req.body.amount;
            const year = req.body.year;
            const text = req.body.text;

            // Insert new row
            const SQLquery = `
              INSERT INTO budgets(
                deleted,
                podshopId,
                user,
                lastUpdate,
                accountId,
                amount,
                year,
                text
              ) VALUES(
                'N',
                ${podshopId},
                '${user}',
                '${lastUpdate}',
                ${accountId},
                ${amount},
                ${year},
                '${text}');
              `;

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'delete': {

          try {

            const budgetId = req.body.budgetId;
            const user = req.body.user;

            // Delete table
            const SQLquery = `
              UPDATE podshop.budgets
              SET
                deleted = 'Y',
                user = '${user}',
                lastUpdate = '${lastUpdate}'
              WHERE budgetId = ${budgetId};
            `;
            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }
      }
    });

    // Requests for dues table
    routePath = "";
    if (serverStatus === 1) routePath = "/api/dues";
    if (serverStatus === 2) routePath = "/dues";
    app.post(routePath, async (req, res) => {

      const action = req.body.action;
      const lastUpdate = today.toISOString();

      switch (action) {

        case 'select': {

          try {
            const podshopId = req.body.podshopId;

            let SQLquery = `
            SELECT * FROM podshop.dues
            WHERE podshopId = ${podshopId}
            AND deleted <> 'Y'
            ORDER BY date DESC;
            `;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'highestDueId': {

          const podshopId = Number(req.body.podshopId);

          try {

            let SQLquery = `
            SELECT * FROM podshop.dues
            WHERE podshopId = ${podshopId}
            AND deleted <> 'Y'
            ORDER BY dueId DESC
            LIMIT 1;`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'update': {

          try {

            const dueId = req.body.dueId;
            const user = req.body.user;
            const accountId = req.body.accountId;
            const projectId = req.body.projectId;
            const amount = req.body.amount;
            const date = req.body.date;
            const kilowattHour = req.body.kilowattHour;
            const text = req.body.text;

            // Update row
            const SQLquery = `
            UPDATE podshop.dues
            SET
              user = '${user}',
              lastUpdate = '${lastUpdate}',
              accountId = ${accountId},
              projectId = ${projectId},
              amount = ${amount},
              date = ${date},
              kilowattHour = ${kilowattHour},
              text = '${text}'
            WHERE dueId = ${dueId};`;

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'insert': {

          try {

            const podshopId = req.body.podshopId;
            const user = req.body.user;
            const accountId = req.body.accountId;
            const projectId = req.body.projectId;
            const amount = req.body.amount;
            const date = req.body.date;
            const kilowattHour = req.body.kilowattHour;
            const text = req.body.text;

            // Insert new row
            const SQLquery = `
            INSERT INTO dues(
              deleted,
              podshopId,
              user,
              lastUpdate,
              accountId,
              projectId,
              amount,
              date,
              kilowattHour,
              text
            ) VALUES(
              'N',
              ${podshopId},
              '${user}',
              '${lastUpdate}',
              ${accountId},
              ${projectId},
              ${amount},
              ${date},
              ${kilowattHour},
              '${text}');`;

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'delete': {

          try {

            const dueId = req.body.dueId;
            const user = req.body.user;

            // Delete table
            const SQLquery = `
            UPDATE podshop.dues
            SET
              deleted = 'Y',
              user = '${user}',
              lastUpdate = '${lastUpdate}'
            WHERE dueId = ${dueId};`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }
      }
    });

    // Requests for user bank account
    routePath = "";
    if (serverStatus === 1) routePath = "/api/userbankaccounts";
    if (serverStatus === 2) routePath = "/userbankaccounts";
    app.post(routePath, async (req, res) => {

      const action = req.body.action;
      const lastUpdate = today.toISOString();

      switch (action) {

        case 'select': {

          const podshopId = Number(req.body.podshopId);
          const userId = Number(req.body.userId);
          const accountId = Number(req.body.accountId);

          try {

            let SQLquery = `
            SELECT * FROM podshop.userbankaccounts
            WHERE podshopId = ${podshopId}
              AND deleted <> 'Y'`;
            if (userId !== nineNine) SQLquery += ` AND userId = ${userId} `;
            if (accountId !== nineNine) SQLquery += ` AND accountId = ${accountId} `;
            SQLquery += ' ORDER BY userId;';

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'highestUserBankAccountId': {

          const podshopId = Number(req.body.podshopId);

          try {

            let SQLquery = `
            SELECT * FROM podshop.userBankAccounts
            WHERE podshopId = ${podshopId}
            AND deleted <> 'Y'
            ORDER BY userBankAccountId DESC
            LIMIT 1;`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'update': {

          try {

            const user = req.body.user;
            const userId = req.body.userId;
            const accountId = req.body.accountId;
            const bankAccount = req.body.bankAccount;
            const userBankAccountId = req.body.userBankAccountId;

            // Update user bank account table
            const SQLquery = `
            UPDATE podshop.userBankAccounts
            SET
              user = '${user}',
              lastUpdate = '${lastUpdate}',
              userId = ${userId},
              accountId = ${accountId},
              bankAccount = '${bankAccount}'
            WHERE userBankAccountId = ${userBankAccountId};`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'insert': {

          try {

            const podshopId = req.body.podshopId;
            const user = req.body.user;
            const userId = req.body.userId;
            const accountId = req.body.accountId;
            const bankAccount = req.body.bankAccount;

            // Insert new row
            // Insert new record
            const SQLquery = `
            INSERT INTO userBankAccounts(
              deleted,
              podshopId,
              user,
              lastUpdate,
              userId,
              accountId,
              bankAccount
            ) VALUES(
              'N',
              ${podshopId},
              '${user}',
              '${lastUpdate}',
              ${userId},
              ${accountId},
              '${bankAccount}'
            );`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }

          break;
        }

        case 'delete': {

          try {

            const user = req.body.user;
            const userBankAccountId = req.body.userBankAccountId;

            // Delete table
            const SQLquery = `
            UPDATE podshop.userbankaccounts
            SET
              deleted = 'Y',
              lastUpdate = '${lastUpdate}',
              user = '${user}'
            WHERE userBankAccountId = ${userBankAccountId};
          `;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }

          break;
        }
      }
    });

    // Requests for supplier
    //app.post("/suppliers", async (req, res) => {
    routePath = "";
    if (serverStatus === 1) routePath = "/api/suppliers";
    if (serverStatus === 2) routePath = "/suppliers";
    app.post(routePath, async (req, res) => {


      const action = req.body.action;
      const lastUpdate = today.toISOString();

      switch (action) {

        case 'select': {

          const podshopId = Number(req.body.podshopId);

          try {

            const SQLquery =
              `
          SELECT * FROM podshop.suppliers
                WHERE podshopId = ${podshopId}
                  AND deleted <> 'Y'
                ORDER BY supplierId;
          `;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'highestSupplierId': {

          const podshopId = Number(req.body.podshopId);

          try {

            let SQLquery = `
            SELECT * FROM podshop.suppliers
            WHERE podshopId = ${podshopId}
            AND deleted <> 'Y'
            ORDER BY supplierId DESC
            LIMIT 1;`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'update': {

          try {

            const supplierId = req.body.supplierId;
            const user = req.body.user;
            const name = req.body.name;
            const street = req.body.street;
            const address2 = req.body.address2;
            const postalCode = req.body.postalCode;
            const city = req.body.city;
            const email = req.body.email;
            const phone = req.body.phone;
            const bankAccount = req.body.bankAccount;
            const accountId = req.body.accountId;
            const amountAccountId = req.body.amountAccountId;
            const amount = req.body.amount;
            const text = req.body.text;
            const textAccountId = req.body.textAccountId;

            // Update supplier table
            const SQLquery =
              `
                UPDATE podshop.suppliers
          SET
          user = '${user}',
            lastUpdate = '${lastUpdate}',
            name = '${name}',
            street = '${street}',
            address2 = '${address2}',
            postalcode = '${postalCode}',
            city = '${city}',
            email = '${email}',
            phone = '${phone}',
            bankAccount = '${bankAccount}',
            accountId = ${accountId},
          amount = ${amount},
          amountAccountId = ${amountAccountId},
          text = '${text}',
            textAccountId = ${textAccountId}
                WHERE supplierId = ${supplierId};
          `;

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'insert': {

          try {

            const podshopId = req.body.podshopId;
            const user = req.body.user;
            const email = req.body.email;
            const name = req.body.name;
            const street = req.body.street;
            const address2 = req.body.address2;
            const postalCode = req.body.postalCode;
            const city = req.body.city;
            const phone = req.body.phone;
            const bankAccount = req.body.bankAccount;
            const accountId = req.body.accountId;
            const amount = req.body.amount;
            const amountAccountId = req.body.amountAccountId;
            const text = req.body.text;
            const textAccountId = req.body.textAccountId;

            // Insert new supplier row
            const SQLquery =
              `
                INSERT INTO suppliers(
            deleted,
            podshopId,
            user,
            lastUpdate,
            name,
            street,
            address2,
            postalCode,
            city,
            email,
            phone,
            bankAccount,
            accountId,
            amount,
            amountAccountId,
            text,
            textAccountId
          ) VALUES(
            'N',
            ${podshopId},
            '${user}',
            '${lastUpdate}',
            '${name}',
            '${street}',
            '${address2}',
            '${postalCode}',
            '${city}',
            '${email}',
            '${phone}',
            '${bankAccount}',
            ${accountId},
            ${amount},
            ${amountAccountId},
            '${text}',
            ${textAccountId}
          );
          `;

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }

          break;
        }

        case 'delete': {
          try {

            const user = req.body.user;
            const supplierId = req.body.supplierId;

            // Delete table
            const SQLquery =
              `
                UPDATE podshop.suppliers
          SET
          deleted = 'Y',
            lastUpdate = '${lastUpdate}',
            user = '${user}'
                  WHERE supplierId = ${supplierId};
          `;

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }

          break;
        }
      }
    });

    // Requests for transactions
    routePath = "";
    if (serverStatus === 1) routePath = "/api/transactions";
    if (serverStatus === 2) routePath = "/transactions";
    app.post(routePath, async (req, res) => {

      const action = req.body.action;
      const lastUpdate = today.toISOString();

      switch (action) {

        case 'select': {

          const podshopId = Number(req.body.podshopId);

          try {

            let SQLquery = `
            SELECT * FROM podshop.transactions 
            WHERE podshopId = ${podshopId};
            `;

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'highestTransactionId': {

          const podshopId = Number(req.body.podshopId);

          try {

            let SQLquery = `
            SELECT * FROM podshop.transactions
            WHERE podshopId = ${podshopId}
            AND deleted <> 'Y'
            ORDER BY transactionId DESC
            LIMIT 1;`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'update': {

          try {

            const user = req.body.user;
            const accountId = req.body.accountId;
            const projectId = Number(req.body.projectId);
            const income = req.body.income;
            const payment = req.body.payment;
            const kilowattHour = req.body.kilowattHour;
            const date = req.body.date;
            const text = req.body.text;
            const transactionId = req.body.transactionId;

            // Update transactions table
            const SQLquery = `
            UPDATE podshop.transactions
            SET
              deleted = 'N',
              user = '${user}',
              lastUpdate = '${lastUpdate}',
              accountId = ${accountId},
              projectId = ${projectId},
              income = ${income},
              payment = ${payment},
              kilowattHour = ${kilowattHour},
              date = ${date},
              text = '${text}'
            WHERE transactionId = ${transactionId};`;

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'insert': {

          try {

            const podshopId = req.body.podshopId;
            const user = req.body.user;

            const accountId = Number(req.body.accountId);
            const projectId = Number(req.body.projectId);
            const income = req.body.income;
            const payment = req.body.payment;
            const kilowattHour = req.body.kilowattHour;
            const date = req.body.date;
            const text = req.body.text;

            // Insert new transactions row
            const SQLquery = `
            INSERT INTO transactions(
              deleted,
              podshopId,
              user,
              lastUpdate,
              accountId,
              projectId,
              income,
              payment,
              kilowattHour,
              date,
              text
            ) VALUES(
              'N',
              ${podshopId},
              '${user}',
              '${lastUpdate}',
              ${accountId},
              ${projectId},
              ${income},
              ${payment},
              ${kilowattHour},
              ${date},
              '${text}');`;

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);
            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }

          break;
        }

        case 'delete': {

          try {

            const user = req.body.user;
            const transactionId = req.body.transactionId;

            // Delete table
            const SQLquery = `
            UPDATE podshop.transactions
            SET
              deleted = 'Y',
              lastUpdate = '${lastUpdate}',
              user = '${user}'
            WHERE transactionId = ${transactionId}; `;

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }

          break;
        }
      }
    });

    // bank account transaction csv file
    routePath = "";
    if (serverStatus === 1) routePath = "/api/importFile";
    if (serverStatus === 2) routePath = "/importFile";
    app.post(routePath, async (req, res) => {

      try {

        const fileName = req.body.fileName;
        const data = await fs.readFile(fileName, "utf8");
        res.json({ description: data });
      } catch (err) {

        res.status(500).json({ error: err.message });
      }
    });

  } catch (err) {
    console.log("❌ Database connection failed:", err.message);
    process.exit(1);
  }

  // Requests for remoteheatings table
  routePath = "";
  if (serverStatus === 1) routePath = "/api/remoteheatings";
  if (serverStatus === 2) routePath = "/remoteheatings";
  app.post(routePath, async (req, res) => {

    const action = req.body.action;
    const lastUpdate = today.toISOString();

    switch (action) {

      case 'select': {

        try {

          const podshopId = req.body.podshopId;

          let SQLquery = `
          SELECT * FROM podshop.remoteheatings
          WHERE podshopId = ${podshopId} 
          AND deleted <> 'Y'
          ORDER BY date DESC;
          `;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'highestRemoteHeatingId': {

        const podshopId = Number(req.body.podshopId);

        try {

          let SQLquery = `
            SELECT * FROM podshop.remoteheatings
            WHERE podshopId = ${podshopId}
            AND deleted <> 'Y'
            ORDER BY remoteHeatingId DESC
            LIMIT 1;`;

          console.log('SQLquery :', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'update': {

        try {

          const remoteHeatingId = req.body.remoteHeatingId;
          const user = req.body.user;
          const date = req.body.date;
          const kilowattHour = req.body.kilowattHour;
          const amount = req.body.amount;
          const text = req.body.text;

          // Update row
          const SQLquery = `
          UPDATE podshop.remoteheatings
          SET
            user = '${user}',
            lastUpdate = '${lastUpdate}',
            date = ${date},
            kilowattHour = ${kilowattHour},
            amount = ${amount},
            text = '${text}'
          WHERE remoteHeatingId = ${remoteHeatingId};
          `;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'insert': {

        try {

          const user = req.body.user;
          const podshopId = req.body.podshopId;
          const date = req.body.date;
          const kilowattHour = req.body.kilowattHour;
          const amount = req.body.amount;
          const text = req.body.text;

          // Insert new row
          const SQLquery = `
          INSERT INTO remoteheatings(
            deleted,
            podshopId,
            user,
            lastUpdate,
            date,
            kilowattHour,
            amount,
            text
          ) VALUES(
            'N',
            ${podshopId},
            '${user}',
            '${lastUpdate}',
            ${date},
            ${kilowattHour},
            ${amount},
            '${text}'
          );`;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'delete': {

        try {

          const remoteHeatingId = req.body.remoteHeatingId;
          const user = req.body.user;

          // Delete table
          const SQLquery = `
          UPDATE podshop.remoteheatings
          SET
            deleted = 'Y',
            user = '${user}',
            lastUpdate = '${lastUpdate}'
          WHERE remoteHeatingId = ${remoteHeatingId};
          `;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }
    }
  });

  // Requests for remoteheatingprices table
  routePath = "";
  if (serverStatus === 1) routePath = "/api/remoteheatingprices";
  if (serverStatus === 2) routePath = "/remoteheatingprices";
  app.post(routePath, async (req, res) => {

    const action = req.body.action;
    const lastUpdate = today.toISOString();

    switch (action) {

      case 'select': {

        try {

          const podshopId = req.body.podshopId;

          let SQLquery = `
          SELECT * FROM podshop.remoteheatingprices
          WHERE podshopId = ${podshopId} 
          AND deleted <> 'Y'`;
          SQLquery += ` ORDER BY year; `;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'highestRemoteHeatingPriceId': {

        const podshopId = Number(req.body.podshopId);

        try {

          let SQLquery = `
          SELECT * FROM podshop.remoteheatingprices
          WHERE podshopId = ${podshopId}
          AND deleted <> 'Y'
          ORDER BY remoteHeatingPriceId DESC
          LIMIT 1;`;

          console.log('SQLquery :', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'update': {

        try {

          const remoteHeatingPriceId = req.body.remoteHeatingPriceId;
          const user = req.body.user;
          const year = req.body.year;
          const priceKilowattHour = req.body.priceKilowattHour;

          // Update row
          const SQLquery = `
          UPDATE podshop.remoteheatingprices
          SET
            user = '${user}',
            lastUpdate = '${lastUpdate}',
            year = ${year},
            priceKilowattHour = ${priceKilowattHour}
          WHERE remoteHeatingPriceId = ${remoteHeatingPriceId};
          `;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'insert': {

        try {

          const user = req.body.user;
          const podshopId = req.body.podshopId;
          const year = req.body.year;
          const priceKilowattHour = req.body.priceKilowattHour;

          // Insert new row
          const SQLquery = `
          INSERT INTO remoteheatingprices(
            deleted,
            podshopId,
            user,
            lastUpdate,
            year,
            priceKilowattHour
          ) VALUES(
            'N',
            ${podshopId},
            '${user}',
            '${lastUpdate}',
            ${year},
            ${priceKilowattHour}
          );`;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'delete': {

        try {

          const remoteHeatingPriceId = req.body.remoteHeatingPriceId;
          const user = req.body.user;

          // Delete table
          const SQLquery = `
          DELETE FROM remoteheatingprices
          WHERE remoteHeatingPriceId = ${remoteHeatingPriceId};
          `;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }
    }
  });

  // Requests for commoncosts table
  routePath = "";
  if (serverStatus === 1) routePath = "/api/commoncosts";
  if (serverStatus === 2) routePath = "/commoncosts";
  app.post(routePath, async (req, res) => {

    const action = req.body.action;
    const lastUpdate = today.toISOString();

    switch (action) {

      case 'select': {

        try {

          const podshopId = req.body.podshopId;

          let SQLquery = `
          SELECT * FROM podshop.commoncosts
          WHERE podshopId = ${podshopId}
          AND deleted <> 'Y'`;
          SQLquery += ` ORDER BY year; `;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'highestCommonCostId': {
        const podshopId = Number(req.body.podshopId);

        try {

          let SQLquery = `
            SELECT * FROM podshop.commoncosts
            WHERE podshopId = ${podshopId}
            AND deleted <> 'Y'
            ORDER BY podshopId DESC
            LIMIT 1;`;

          console.log('SQLquery :', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'update': {

        try {

          const commonCostId = req.body.commonCostId;
          const user = req.body.user;
          const year = req.body.year;
          const commonCostSquareMeter = req.body.commonCostSquareMeter;
          const fixedCostCondo = req.body.fixedCostCondo;

          // Update row
          const SQLquery = `
          UPDATE podshop.commoncosts
          SET
            user = '${user}',
            lastUpdate = '${lastUpdate}',
            year = ${year},
            commonCostSquareMeter = ${commonCostSquareMeter},
            fixedCostCondo = ${fixedCostCondo}
          WHERE commonCostId = ${commonCostId};
          `;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'insert': {

        try {

          const user = req.body.user;
          const podshopId = req.body.podshopId;
          const year = req.body.year;
          const commonCostSquareMeter = req.body.commonCostSquareMeter;
          const fixedCostCondo = req.body.fixedCostCondo;

          // Insert new row
          const SQLquery = `
          INSERT INTO commoncosts(
            deleted,
            podshopId,
            user,
            lastUpdate,
            year,
            commonCostSquareMeter,
            fixedCostCondo
          ) VALUES(
            'N',
            ${podshopId},
            '${user}',
            '${lastUpdate}',
            ${year},
            ${commonCostSquareMeter},
            ${fixedCostCondo}); `;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'delete': {

        try {

          const commonCostId = req.body.commonCostId;
          const user = req.body.user;

          // Delete table
          const SQLquery = `
          UPDATE podshop.commoncosts
          SET
            deleted = 'Y',
            user = '${user}',
            lastUpdate = '${lastUpdate}'
          WHERE commonCostId = ${commonCostId}; `;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }
    }
  });

  // Requests for articles table
  routePath = "";
  if (serverStatus === 1) routePath = "/api/articles";
  if (serverStatus === 2) routePath = "/articles";
  app.post(routePath, async (req, res) => {

    const action = req.body.action;
    const lastUpdate = today.toISOString();
    switch (action) {

      case 'select': {

        try {

          const podshopId = req.body.podshopId;

          let SQLquery = `
          SELECT * FROM podshop.articles
          WHERE podshopId = ${podshopId}
          AND deleted <> 'Y'
          ORDER BY articleId DESC;
          `;

          console.log('SQLquery :', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
          console.log('SQLquery: ', SQLquery);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'highestArticleId': {

        const podshopId = Number(req.body.podshopId);

        try {

          let SQLquery = `
            SELECT * FROM podshop.articles
            WHERE podshopId = ${podshopId}
            AND deleted <> 'Y'
            ORDER BY articleId DESC
            LIMIT 1;`;

          console.log('SQLquery :', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'update': {

        try {
          const articleId = req.body.articleId;
          const user = req.body.user;
          const header = req.body.header;
          const image = req.body.image;
          const price = req.body.price;
          console.log('price', price);
          const description = req.body.description;
          const userId = req.body.userId;

          // Update row
          const SQLquery = `
            UPDATE podshop.articles
            SET
              user = '${user}',
              deleted = 'N',
              lastUpdate = '${lastUpdate}',
              userId = ${userId},
              header = '${header}',
              price = ${price},
              description = '${description}',
              image = '${image}'
            WHERE articleId = ${articleId};`;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'insert': {

        try {

          const podshopId = req.body.podshopId;
          const user = req.body.user;
          const userId = req.body.userId;
          const header = req.body.header;
          const price = req.body.price;
          const description = req.body.description;
          const image = req.body.image;

          // Insert new row
          const SQLquery = `
            INSERT INTO articles(
              deleted,
              podshopId,
              user,
              lastUpdate,
              header,
              userId,
              description,
              price,
              image
            ) VALUES(
              'N',
              ${podshopId},
              '${user}',
              '${lastUpdate}',
              '${header}',
              ${userId},
              '${description}',
              ${price},
              '${image}');
          `;

          console.log('SQLquery:', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'delete': {

        try {

          const articleId = req.body.articleId;
          const user = req.body.user;

          // Delete table
          const SQLquery = `
            UPDATE podshop.articles
            SET
              deleted = 'Y',
              user = '${user}',
              lastUpdate = '${lastUpdate}'
            WHERE articleId = ${articleId};`;

          console.log('SQLquery :', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }
    }
  });

  // Requests for emptying calendar table
  routePath = "";
  if (serverStatus === 1) routePath = "/api/emptycalendars";
  if (serverStatus === 2) routePath = "/emptycalendars";
  app.post(routePath, async (req, res) => {

    const action = req.body.action;
    const lastUpdate = today.toISOString();

    switch (action) {

      case 'select': {

        try {

          const podshopId = req.body.podshopId;

          let SQLquery = `
          SELECT * FROM podshop.emptycalendars
          WHERE podshopId = ${podshopId}
          AND deleted <> 'Y'`;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'highestEmptyCalendarId': {
        const podshopId = Number(req.body.podshopId);

        try {

          let SQLquery = `
            SELECT * FROM podshop.emptycalendars
            WHERE podshopId = ${podshopId}
            AND deleted <> 'Y'
            ORDER BY emptyCalendarId DESC
            LIMIT 1;`;

          console.log('SQLquery :', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'update': {

        try {
          const emptyCalendarId = req.body.emptyCalendarId;
          const user = req.body.user;
          const date = req.body.date;
          const residualWaste = req.body.residualWaste;
          const paper = req.body.paper;
          const food = req.body.food;
          const plastic = req.body.plastic;
          const christmasTree = req.body.christmasTree;

          // Update row
          const SQLquery = `
            UPDATE podshop.emptycalendars
            SET
              user = '${user}',
              deleted = 'N',
              lastUpdate = '${lastUpdate}',
              date = ${date},
              residualWaste = '${residualWaste}',
              paper = '${paper}',
              food = '${food}',
              plastic = '${plastic}',
              christmasTree = '${christmasTree}'
            WHERE emptyCalendarId = ${emptyCalendarId};`;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'insert': {

        try {

          const podshopId = req.body.podshopId;
          const user = req.body.user;
          const date = req.body.date;
          const residualWaste = req.body.residualWaste;
          const paper = req.body.paper;
          const food = req.body.food;
          const plastic = req.body.plastic;
          const christmasTree = req.body.christmasTree;

          // Insert new row
          const SQLquery = `
            INSERT INTO emptycalendars(
              deleted,
              podshopId,
              user,
              lastUpdate,
              date,
              residualWaste,
              paper,
              food,
              plastic,
              christmasTree

            ) VALUES(
              'N',
              ${podshopId},
              '${user}',
              '${lastUpdate}',
              ${date},
              '${residualWaste}',
              '${paper}',
              '${food}',
              '${plastic}',
              '${christmasTree}'
            );
          `;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'delete': {

        try {

          const emptyCalendarId = req.body.emptyCalendarId;
          const user = req.body.user;

          /*
          // Delete table
          const SQLquery = `
            UPDATE podshop.emptycalendars
            SET
              deleted = 'Y',
              user = '${user}',
              lastUpdate = '${lastUpdate}'
            WHERE emptyCalendarId = ${emptyCalendarId};
          `;
          */
          const SQLquery = `
          DELETE FROM emptycalendars
          WHERE emptyCalendarId = ${emptyCalendarId};
          `;

          console.log('SQLquery :', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}: `, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }
    }
  });

  // Requests for projects table
  routePath = "";
  if (serverStatus === 1) routePath = "/api/projects";
  if (serverStatus === 2) routePath = "/projects";
  app.post(routePath, async (req, res) => {

    const action = req.body.action;
    const lastUpdate = today.toISOString();

    switch (action) {

      case 'select': {

        try {

          const podshopId = req.body.podshopId;

          let SQLquery = `
          SELECT * FROM podshop.projects
            WHERE podshopId = ${podshopId}
            AND deleted <> 'Y'
            ORDER BY name ASC; `;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}: `, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'highestProjectId': {
        const podshopId = Number(req.body.podshopId);

        try {

          let SQLquery = `
          SELECT * FROM podshop.projects
            WHERE podshopId = ${podshopId}
            AND deleted <> 'Y'
            ORDER BY projectId DESC
            LIMIT 1; `;

          console.log('SQLquery :', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}: `, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'update': {

        try {
          const projectId = req.body.projectId;
          const user = req.body.user;
          const accountId = Number(req.body.accountId);
          const name = req.body.name;
          const amount = req.body.amount;

          // Update row
          const SQLquery = `
            UPDATE podshop.projects
          SET
          user = '${user}',
            deleted = 'N',
            lastUpdate = '${lastUpdate}',
            name = '${name}',
            accountId = ${accountId},
          amount = '${amount}'
            WHERE projectId = ${projectId}; `;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}: `, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'insert': {

        try {

          const projectId = req.body.projectId;
          const user = req.body.user;
          const podshopId = req.body.podshopId;
          const accountId = Number(req.body.accountId);
          const name = req.body.name;
          const amount = req.body.amount;

          // Insert new row
          const SQLquery = `
            INSERT INTO projects(
            deleted,
            podshopId,
            user,
            lastUpdate,
            name,
            accountId,
            amount
          ) VALUES(
            'N',
            ${podshopId},
            '${user}',
            '${lastUpdate}',
            '${name}',
            ${accountId},
            '${amount}'); `;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}: `, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'delete': {

        try {

          const projectId = req.body.projectId;
          const user = req.body.user;

          // Delete table
          const SQLquery = `
            UPDATE podshop.projects
          SET
          deleted = 'Y',
            user = '${user}',
            lastUpdate = '${lastUpdate}'
            WHERE projectId = ${projectId}; `;

          console.log('SQLquery :', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}: `, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }
    }
  });
}
