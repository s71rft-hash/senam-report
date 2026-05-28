require("dotenv").config();
const fs = require("fs");

module.exports = {
  appMode:
    process.env.APP_MODE === "development" ? "development" : "production",
  port: parseInt(process.env.APP_PORT, 10) || 4040,
  baseUrl: "http://localhost/",
  appName: "senaam trino report",
  mongodb: {
    user: process.env.MONGO_USER || "",
    password: process.env.MONGO_PASSWORD || "",
    ip: process.env.MONGO_IP || "127.0.0.1",
    port: process.env.MONGO_PORT || 27017,
    db: process.env.MONGO_DB_NAME || "trino_report",
    get url() {
      if (!this.user || !this.password) {
        return `mongodb://${this.ip}:${this.port}/${this.db}?ssl=false`;
      }
      return `mongodb+srv://${this.user}:${this.password}@${this.ip}/${this.db}?ssl=false`;
    },
  },
  jwtConfig: {
    keycloak: {
      publicKey: fs.readFileSync("./key/keycloakPublicKey.pem", "utf8"),
    },
    mainToken: {
      secretKey: process.env.MAIN_TOKEN_SECRET,
      expiresIn: "10h",
    },
    smsCodeToken: {
      secretKey: process.env.TOKEN_SECRET,
      expiresIn: "5m",
    },
  },
  cors_opt: {
    origin: "*",
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    allowedHeaders:
      "Accept,Cache-Control,Content-Type,x-access-token,X-Requested-With,cache-control,Authorization,Prefer,Referer,User-Agent",
    credentials: true,
    preflightContinue: false,
    optionsSuccessStatus: 204,
  },

  mazissBaseUrl: "https://www.maziss.ir",
};
