
const fs = require('fs');
const https = require('https');
const express = require('express');
const OAuth2Server = require('oauth2-server');
const path = require('path');



const app = express();
// Support JSON and form-urlencoded bodies
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Debug: Log all incoming requests and client cert info
app.use((req, res, next) => {
  console.log(`\n[${new Date().toISOString()}] ${req.method} ${req.url}`);
  if (req.socket && req.socket.getPeerCertificate) {
    const cert = req.socket.getPeerCertificate();
    if (cert && Object.keys(cert).length) {
      console.log('Client certificate subject:', cert.subject);
      console.log('Client certificate valid from:', cert.valid_from);
      console.log('Client certificate valid to:', cert.valid_to);
    } else {
      console.log('No client certificate provided.');
    }
  }
  next();
});

const certDir = path.join(__dirname, 'certs');
const options = {
  key: fs.readFileSync(path.join(certDir, 'server-key.pem')),
  cert: fs.readFileSync(path.join(certDir, 'server-cert.pem')),
  requestCert: true, // Allow clients without certificates
  rejectUnauthorized: false, // Do not reject clients without certs
  ca: [fs.readFileSync(path.join(certDir, 'client-cert.pem'))]
};

const oauth = new OAuth2Server({
  model: require('./oauth-model'),
  accessTokenLifetime: 3600,
  allowBearerTokensInQueryString: true
});

app.post('/token', (req, res, next) => {
  // Support both client_id/client_secret and mTLS
  // If client_id is for mTLS, require client cert CN to match
  const clientId = req.body.client_id || req.query.client_id;
  if (clientId === 'mtls-client') {
    const cert = req.socket && req.socket.getPeerCertificate && req.socket.getPeerCertificate();
    if (!cert || !cert.subject || !cert.subject.CN || cert.subject.CN !== 'mtls-client') {
      return res.status(401).json({ error: 'invalid_client', error_description: 'Client certificate CN mismatch or missing for mTLS client.' });
    }
  }
  const request = new OAuth2Server.Request(req);
  const response = new OAuth2Server.Response(res);
  oauth
    .token(request, response)
    .then(token => {
      console.log('Token issued:', token);
      res.json(token);
    })
    .catch(err => {
      console.error('Token error:', err);
      res.status(err.code || 500).json(err);
    });
});

app.post('/validate', (req, res, next) => {
  const request = new OAuth2Server.Request(req);
  const response = new OAuth2Server.Response(res);
  oauth
    .authenticate(request, response)
    .then(token => {
      console.log('Token validated:', token);
      res.json({ valid: true, token });
    })
    .catch(err => {
      console.error('Validation error:', err);
      res.status(401).json({ valid: false, error: err.message });
    });
});

// Simple Hello World endpoint (no auth)
app.get('/hello', (req, res) => {
  res.json({ message: 'Hello, world!' });
});

// Start HTTPS server with mTLS
const httpsServer = https.createServer(options, app);
httpsServer.on('secureConnection', (tlsSocket) => {
  const cert = tlsSocket.getPeerCertificate && tlsSocket.getPeerCertificate();
  console.log(`\n[${new Date().toISOString()}] Incoming TLS connection from ${tlsSocket.remoteAddress}`);
  if (cert && Object.keys(cert).length) {
    console.log('TLS client certificate subject:', cert.subject);
    console.log('TLS client certificate valid from:', cert.valid_from);
    console.log('TLS client certificate valid to:', cert.valid_to);
  } else {
    console.log('No TLS client certificate provided or invalid certificate.');
  }
});
httpsServer.listen(8443, () => {
  console.log('OAuth2 server with mTLS running on https://localhost:8443');
});

// Start HTTP server (no certificate required)
const http = require('http');
http.createServer(app).listen(8080, () => {
  console.log('OAuth2 server (no TLS) running on http://localhost:8080');
});
