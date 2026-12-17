// PodShop
// Run with: node server.js

// serverStatus = 1;  // web server
// serverStatus = 2;  // development PC
const serverStatus = 2;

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
if (serverStatus === 1) routePath = "/podshop/api/health";
if (serverStatus === 2) routePath = "/health";
app.post(routePath, async (req, res) => {
  res.status(200).send('OK');
});

// Get information from the session
routePath = "";
if (serverStatus === 1) routePath = "/podshop/api/profile";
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

app.listen(3001, () => {

  console.log("🚀 Server is running at port 3001");
});

// Get current user info
routePath = "";
if (serverStatus === 1) routePath = "/podshop/api/me";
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
if (serverStatus === 1) routePath = "/podshop/api/logout";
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

    // Connect mySQL podshop web server
    switch (serverStatus) {

      case 1: {

        // Connect mySQL podshop web server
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

      case 2: {

        // Connect mySQL podshop development PC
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
    }

    try {
      await mySqlDB.query("SELECT 1");
      console.log("✅ Connected to MySQL");
    } catch (error) {
      console.error("❌ MySQL connection failed:", error.message);
      process.exit(1);
    }

    // validate user
    routePath = "";
    if (serverStatus === 1) routePath = "/podshop/api/login";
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
    if (serverStatus === 1) routePath = "/podshop/api/updateVoucherFileName";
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
    if (serverStatus === 1) routePath = "/podshop/api/checkIfFileExist";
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
    if (serverStatus === 1) routePath = "/podshop/api/accounts";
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
    if (serverStatus === 1) routePath = "/podshop/api/users";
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
    if (serverStatus === 1) routePath = "/podshop/api/bankaccounts";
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
    if (serverStatus === 1) routePath = "/podshop/api/podshops";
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

    // bank account transaction csv file
    routePath = "";
    if (serverStatus === 1) routePath = "/podshop/api/importFile";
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

  // Requests for articles table
  routePath = "";
  if (serverStatus === 1) routePath = "/podshop/api/articles";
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
          const image01 = req.body.image01;
          const image02 = req.body.image02;
          const image03 = req.body.image03;
          const image04 = req.body.image04;
          const image05 = req.body.image05;
          const price = req.body.price;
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
              image01 = '${image01}',
              image02 = '${image02}',
              image03 = '${image03}',
              image04 = '${image04}',
              image05 = '${image05}'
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
          const image01 = req.body.image01;
          const image02 = req.body.image02;
          const image03 = req.body.image03;
          const image04 = req.body.image04;
          const image05 = req.body.image05;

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
              image01,
              image02,
              image03,
              image04,
              image05
            ) VALUES(
              'N',
              ${podshopId},
              '${user}',
              '${lastUpdate}',
              '${header}',
              ${userId},
              '${description}',
              ${price},
              '${image01}',
              '${image02}',
              '${image03}',
              '${image04}',
              '${image05}');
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
}
