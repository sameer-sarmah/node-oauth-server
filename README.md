# Node OAuth2 Server with mTLS

This project implements an OAuth 2.0 authorization server in Node.js with support for mutual TLS (mTLS) client authentication.

## Features
- OAuth 2.0 Authorization Server
- mTLS-secured endpoints for token issuance and validation
- Example self-signed certificate generation (for development)

## Getting Started

1. Install dependencies:
   ```sh
   npm install
   ```
2. Generate self-signed certificates (for development):
   ```sh
   npm run generate-cert
   ```
3. Start the server:
   ```sh
   npm start
   ```

## Endpoints
- `/token` — Issue OAuth2 tokens (requires mTLS)
- `/validate` — Validate tokens (requires mTLS)

## Notes
- For production, use certificates from a trusted CA.
- This is a minimal example for demonstration purposes.
