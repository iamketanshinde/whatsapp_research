
const http = require("http");
const app = require("./app");
const connectDB = require("./config/db.config");
const { PORT } = require("./config/env.config");
const initSockets = require("./sockets");

const server = http.createServer(app);

initSockets(server);

const SERVER_PORT = Number(PORT) || 3000;

connectDB()
    .then(() => {
        server.on("error", (error) => {
            if (error.code === "EADDRINUSE") {
                console.error(
                    "Port " + SERVER_PORT +
                    " is already in use. Stop the existing server or change the PORT."
                );
            } else {
                console.error("Server error:", error.message);
            }

            process.exit(1);
        });

        server.listen(SERVER_PORT, () => {
            console.log(
                "Server running at http://localhost:" + SERVER_PORT
            );
        });
    })
    .catch((error) => {
        console.error("Failed to start application:", error.message);
        process.exit(1);
    });