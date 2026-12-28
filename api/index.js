const { app, ready } = require('../server');

// Vercel invokes this function for every request. Reuse the Express app and
// await one shared initialization promise for each warm serverless instance.
module.exports = async function handler(req, res) {
  try {
    await ready;
    return app(req, res);
  } catch (error) {
    console.error('[vercel-handler] Request failed:', error);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({
        error: error && error.message ? error.message : String(error),
        stage: 'vercel-handler',
        name: error && error.name ? error.name : 'Error'
      }));
    }
  }
};
