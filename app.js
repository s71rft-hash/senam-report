// import external packages
const path = require('path');
const express = require("express");
const { connect: mongooseConnect } = require("mongoose");
const helmet = require("helmet");
const compression = require("compression");
const cors = require("cors");

// import configs, routes, helpers & utils
const {
  port,
  appName,
  cors_opt,
  mongodb: { url: mongodbUrl },
} = require("./configs/app.config");
const routes = require("./src/routes/index.routes");
const getAllCatalogs = require("./src/utils/getAllCatalogs");

// generate express app
const app = express();

app.disable("x-powered-by");

// run global middlewares
app.use(cors(cors_opt));
app.use(helmet());
app.use(compression());
app.use(express.urlencoded({ extended: false }));
app.use(express.json({ type: "application/json" }));
app.use('/public/file', express.static(path.join(__dirname, 'public')));

// attach routes
app.use("/", routes);

// connect to trino & get trino catalogs
getAllCatalogs()
  .then(async () => {
    console.info("♠ - connect to trino successfully.");
    app.listen(port, (error) => {
      if (error) {
        console.log("(っ °Д °;)っ - app crash!!!", error);
      } else {
        console.info(
          `♥ - the ${appName} application is launched --> At ${Date()}`
        );
        console.info(`♦ - local address : http://localhost:${port}`);
        // connect to local mongodb
        mongooseConnect(mongodbUrl)
          .then(() => {
            console.info(`♣ - All is well!!!`);
          })
          .catch((error) => {
            console.error(
              "(ʘ ͟ʖ ʘ) - Unable to connect to local MongoDB: ",
              error
            );
          });
      }
    });

    app.on("error", (error) => {
      console.error(`(っ °Д °;)っ - app crash!!! --> At ${Date()}`, error);
    });
  })
  .catch((error) => {
    console.error("(ʘ ͟ʖ ʘ) - Unable to connect to trino: ", error);
  });
