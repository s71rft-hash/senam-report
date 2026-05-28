// const fs = require('fs');

require("dotenv").config();
const { BasicAuth } = require("trino-client");

module.exports = {
  development: {
    auth: {
      server: `${process.env.TRINO_HOST}:${process.env.TRINO_PORT}`,
      auth: new BasicAuth(`${process.env.TRINO_USER}`),
      ssl: {
        rejectUnauthorized: false,
        trustServerCertificate: true,
      },
    },
    excludeCatalogs: [
      "system",
      "senaam",
      "test",
      "test961",
      "cartable",
      "sivanland",
      "laboratories",
    ],
  },

  production: {
    auth: {
      server: `${process.env.TRINO_HOST}:${process.env.TRINO_PORT}`,
      auth: new BasicAuth(`${process.env.TRINO_USER}`),
    },
    excludeCatalogs: [
      "system",
      "senaam",
      "test",
      "test961",
      "cartable",
      "sivanland",
      "laboratories",
    ],
  },
};
