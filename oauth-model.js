// Minimal in-memory OAuth2 model for demonstration
const tokens = {};
const jwt = require('jsonwebtoken');
const JWT_SECRET = 'replace-this-with-a-secure-secret';
const clients = [
  {
    id: 'client',
    clientId: 'client',
    clientSecret: 'secret',
    grants: ['client_credentials'],
    redirectUris: []
  }
];

module.exports = {
  getClient: (clientId, clientSecret) => {
    // For mTLS, clientSecret will be undefined
    if (clientId === 'mtls-client') {
      return clients.find(c => c.clientId === clientId && c.clientSecret === null) || null;
    }
    // Standard client_id/client_secret
    return clients.find(c => c.clientId === clientId && c.clientSecret === clientSecret) || null;
  },
  saveToken: (token, client, user) => {
    // Create JWT as access token
    const payload = {
      clientId: client.clientId,
      user: user.username,
      scope: token.scope,
      exp: Math.floor(token.accessTokenExpiresAt.getTime() / 1000)
    };
    const jwtToken = jwt.sign(payload, JWT_SECRET);
    const jwtTokenObj = {
      ...token,
      accessToken: jwtToken,
      client,
      user
    };
    tokens[jwtToken] = jwtTokenObj;
    return jwtTokenObj;
  },
  getAccessToken: (accessToken) => {
    // Optionally verify JWT
    try {
      jwt.verify(accessToken, JWT_SECRET);
      return tokens[accessToken] || null;
    } catch (e) {
      return null;
    }
  },
  verifyScope: () => true,
  getUser: (username, password, req) => {
    // Example: return a user object for any username/password
    return { username: username || 'default-user', clientId: req?.body?.client_id };
  },
  getUserFromClient: (client) => {
    // Return a user object associated with the client
    return { username: 'client-user', clientId: client?.clientId };
  },
};
