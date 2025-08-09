module.exports = {
  networks: {
    development: {
      host: "127.0.0.1",
      port: 7545,        // Change to 8545 if using Ganache CLI
      network_id: "*",
    }
  },
  compilers: {
    solc: {
      version: "0.8.19"
    }
  }
};