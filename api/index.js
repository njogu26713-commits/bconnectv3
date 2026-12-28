const { app, ready } = require('../server');

// Vercel invokes this function for every request. Reuse the Express app and
// await one shared initialization promise for each warm serverless instance.
module.exports = async function handler(req, res) {
  await ready;
  return app(req, res);
};
