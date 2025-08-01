module.exports = {
  networks: {
    development: {
      host: "127.0.0.1",  // Must match Ganache
      port: 7545,         // Must match Ganache
      network_id: "*"  // Optional: can use "*" too
    }
  },
  compilers: {
    solc: {
      version: "0.8.20"
    }
  }
};
