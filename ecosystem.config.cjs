
module.exports = {
  apps: [
    {
      name: "Gaga09XMD",
      script: "server.js",
      watch: false,
      env: { NODE_ENV: "production", PORT: 3000 },
      max_memory_restart: "600M",
      env_production: { NODE_ENV: "production" }
    }
  ]
};
