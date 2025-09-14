const selfsigned = require('selfsigned');
const fs = require('fs');
const path = require('path');

// Generate server cert with CN 'localhost'
const serverAttrs = [{ name: 'commonName', value: 'localhost' }];
const serverPems = selfsigned.generate(serverAttrs, { days: 365, keySize: 2048 });

// Generate client cert with CN 'mtls-client'
const clientAttrs = [{ name: 'commonName', value: 'mtls-client' }];
const clientPems = selfsigned.generate(clientAttrs, { days: 365, keySize: 2048 });

const certDir = path.join(__dirname, '../certs');
if (!fs.existsSync(certDir)) fs.mkdirSync(certDir);

fs.writeFileSync(path.join(certDir, 'server-cert.pem'), serverPems.cert);
fs.writeFileSync(path.join(certDir, 'server-key.pem'), serverPems.private);
fs.writeFileSync(path.join(certDir, 'client-cert.pem'), clientPems.cert);
fs.writeFileSync(path.join(certDir, 'client-key.pem'), clientPems.private);

console.log('Self-signed certificates generated in /certs');
