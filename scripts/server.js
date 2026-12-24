// PodShop
// Run with: node server.js

// serverStatus = 1;  // web server
// serverStatus = 2;  // development PC
const serverStatus = 1;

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
            const eMail = req.body.eMail;
            const firstName = req.body.firstName;
            const lastName = req.body.lastName;
            const phone = req.body.phone;

            const SQLquery = `
            UPDATE podshop.users
            SET
              user = '${user}',
              podshopId = '${podshopId}',
              lastUpdate = '${lastUpdate}',
              eMail = '${eMail}',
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
            const eMail = req.body.eMail;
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
              eMail,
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
              '${eMail}',
              '${firstName}',
              '${lastName}',
              '${phone}',
              ${securityLevel},
              '${password}'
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
            const eMail = req.body.eMail;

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
              eMail = '${eMail}'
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
            const eMail = req.body.eMail;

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
              eMail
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
              '${eMail}');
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

  // Requests for orders table
  routePath = "";
  if (serverStatus === 1) routePath = "/podshop/api/orders";
  if (serverStatus === 2) routePath = "/orders";
  app.post(routePath, async (req, res) => {

    const action = req.body.action;
    const lastUpdate = today.toISOString();
    switch (action) {

      case 'select': {

        try {

          const podshopId = req.body.podshopId;

          let SQLquery = `
          SELECT * FROM podshop.orders
          WHERE podshopId = ${podshopId}
          AND deleted <> 'Y'
          ORDER BY orderId DESC;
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

      case 'highestOrderId': {

        const podshopId = Number(req.body.podshopId);

        try {

          let SQLquery = `
            SELECT * FROM podshop.orders
            WHERE podshopId = ${podshopId}
            AND deleted <> 'Y'
            ORDER BY orderId DESC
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
          const orderId = req.body.orderId;
          const user = req.body.user;
          const firstName = req.body.firstName;
          const lastName = req.body.lastName;
          const address = req.body.address;
          const address2 = req.body.address2;
          const postCode = req.body.postCode;
          const city = req.body.city;
          const phone = req.body.phone;
          const eMail = req.body.eMail;
          const status = req.body.status;

          // Update row
          const SQLquery = `
            UPDATE podshop.orders
            SET
              user = '${user}',
              deleted = 'N',
              lastUpdate = '${lastUpdate}',
              firstName = '${firstName}',
              lastName = '${lastName}',
              address = '${address}',
              address2 = '${address2}',
              postCode = '${postCode}',
              city = '${city}',
              phone = '${phone}',
              eMail = '${eMail}',
              status = '${status}'
            WHERE orderId = ${orderId};`;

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
          const firstName = req.body.firstName;
          const lastName = req.body.lastName;
          const address = req.body.address;
          const address2 = req.body.address2;
          const postCode = req.body.postCode;
          const city = req.body.city;
          const phone = req.body.phone;
          const eMail = req.body.eMail;
          const status = req.body.status;

          // Insert new row
          const SQLquery = `
            INSERT INTO orders(
              deleted,
              podshopId,
              user,
              lastUpdate,
              firstName,
              lastName,
              address,
              address2,
              postCode,
              city,
              phone,
              eMail,
              status
            ) VALUES (
              'N',
              ${podshopId},
              '${user}',
              '${lastUpdate}',
              '${firstName}',
              '${lastName}',
              '${address}',
              '${address2}',
              '${postCode}',
              '${city}',
              '${phone}',
              '${eMail}',
              '${status}'
            );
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

          const orderId = req.body.orderId;
          const user = req.body.user;

          // Delete table
          const SQLquery = `
            UPDATE podshop.orders
            SET
              deleted = 'Y',
              user = '${user}',
              lastUpdate = '${lastUpdate}'
            WHERE orderId = ${orderId};`;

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

  // Requests for orderlines table
  routePath = "";
  if (serverStatus === 1) routePath = "/podshop/api/orderlines";
  if (serverStatus === 2) routePath = "/orderlines";
  app.post(routePath, async (req, res) => {

    const action = req.body.action;
    const lastUpdate = today.toISOString();
    switch (action) {

      case 'select': {

        try {

          const podshopId = req.body.podshopId;

          let SQLquery = `
          SELECT * FROM podshop.orderlines
          WHERE podshopId = ${podshopId}
          AND deleted <> 'Y'
          ORDER BY orderlineId DESC;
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

      case 'highestOrderlineId': {

        const podshopId = Number(req.body.podshopId);

        try {

          let SQLquery = `
            SELECT * FROM podshop.orderlines
            WHERE podshopId = ${podshopId}
            AND deleted <> 'Y'
            ORDER BY orderlineId DESC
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
          const orderlineId = req.body.orderlineId;
          const user = req.body.user;
          const orderId = req.body.orderId;
          const articleId = req.body.articleId;
          const quantity = req.body.quantity;
          const price = req.body.price;
          const postCode = req.body.postCode;
          const city = req.body.city;
          const phone = req.body.phone;
          const eMail = req.body.eMail;

          // Update row
          const SQLquery = `
            UPDATE podshop.orderlines
            SET
              user = '${user}',
              deleted = 'N',
              lastUpdate = '${lastUpdate}',
              orderId = '${orderId}',
              articleId = '${articleId}',
              quantity = '${quantity}',
              price = ${price},
              postCode = '${postCode}',
              city = '${city}',
              phone = '${phone}',
              eMail = '${eMail}'
            WHERE orderlineId = ${orderlineId};`;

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
          const orderId = req.body.orderId;
          const articleId = req.body.articleId;
          const quantity = req.body.quantity;
          const price = req.body.price;

          // Insert new row
          const SQLquery = `
            INSERT INTO orderlines(
              deleted,
              podshopId,
              user,
              lastUpdate,
              orderId,
              articleId,
              quantity,
              price
            ) VALUES (
              'N',
              ${podshopId},
              '${user}',
              '${lastUpdate}',
              '${orderId}',
              '${articleId}',
              '${quantity}',
              ${price});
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

          const orderlineId = req.body.orderlineId;
          const user = req.body.user;

          // Delete table
          const SQLquery = `
            UPDATE podshop.orderlines
            SET
              deleted = 'Y',
              user = '${user}',
              lastUpdate = '${lastUpdate}'
            WHERE orderlineId = ${orderlineId};`;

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
