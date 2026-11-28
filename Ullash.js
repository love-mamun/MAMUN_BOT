const { spawn } = require("child_process");
const axios = require("axios");
const logger = require("./utils/log");
const { syncAppStateFromEnv, syncConfigFromEnv, ensureDatabaseModels } = require("./utils/fbstate");
const { startKeepAlive } = require("./utils/keepalive");

///////////////////////////////////////////////////////////
//========= Sync env cookie (FB3STATE) & config =========//
///////////////////////////////////////////////////////////

let appStateStatus = { ready: false, written: false, source: null, count: 0 };
try {
    ensureDatabaseModels(__dirname);
    syncConfigFromEnv({ env: process.env, configPath: `${__dirname}/config.json` });
    appStateStatus = syncAppStateFromEnv({ env: process.env, rootDir: __dirname });
    if (appStateStatus.written) {
        logger(`Loaded Facebook cookie from ${appStateStatus.source} (${appStateStatus.count} entries).`, "[ Env Cookie ]");
    } else if (!appStateStatus.ready) {
        logger("FB3STATE environment variable is not set and appstate.json is missing. Dashboard stays online.", "[ Waiting ]");
    }
} catch (err) {
    logger(`Failed to load cookie from environment variable: ${err.message}`, "[ Error ]");
}

///////////////////////////////////////////////////////////
//========= Create website for dashboard/uptime =========//
///////////////////////////////////////////////////////////

const express = require('express');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;
let keepAliveHandle = { getState: () => ({ enabled: false, reason: "initializing" }) };

app.get('/healthz', function (req, res) {
    res.status(200).json({
        ok: true,
        botReady: Boolean(appStateStatus.ready),
        cookieSource: appStateStatus.source || (appStateStatus.ready ? 'appstate.json' : 'none'),
        keepAlive: keepAliveHandle.getState()
    });
});

// Serve the index.html file
app.get('/', function (req, res) {
    res.sendFile(path.join(__dirname, '/index.html'));
});

// Start the server and add error handling
app.listen(port, '0.0.0.0', () => {
    logger(`Server is running on port ${port}...`, "[ Starting ]");
    keepAliveHandle = startKeepAlive({ env: process.env, logger });
}).on('error', (err) => {
    if (err.code === 'EACCES') {
        logger(`Permission denied. Cannot bind to port ${port}.`, "[ Error ]");
    } else {
        logger(`Server error: ${err.message}`, "[ Error ]");
    }
});

/////////////////////////////////////////////////////////
//========= Create start bot and make it loop =========//
/////////////////////////////////////////////////////////

// Initialize global restart counter
global.countRestart = global.countRestart || 0;

function startBot(message) {
    if (!appStateStatus.ready) {
        return;
    }
    if (message) logger(message, "[ Starting ]");

    const child = spawn("node", ["--trace-warnings", "--async-stack-traces", "Cyber.js"], {
        cwd: __dirname,
        stdio: "inherit",
        shell: true
    });

    child.on("close", (codeExit) => {
        if (codeExit !== 0 && global.countRestart < 5) {
            global.countRestart += 1;
            logger(`Bot exited with code ${codeExit}. Restarting... (${global.countRestart}/5)`, "[ Restarting ]");
            startBot();
        } else {
            logger(`Bot stopped after ${global.countRestart} restarts.`, "[ Stopped ]");
        }
    });

    child.on("error", (error) => {
        logger(`An error occurred: ${JSON.stringify(error)}`, "[ Error ]");
    });
};

////////////////////////////////////////////////
//========= Check update from Github =========//
////////////////////////////////////////////////

axios.get("https://raw.githubusercontent.com/love-mamun/MAMU/main/package.json")
    .then((res) => {
        logger("Al Mamun khan (@hunterking42)", "[ NAME ]");
        logger(`Version: ${res.data.version}`, "[ VERSION ]");
        logger("FB: https://www.facebook.com/hunterking42", "[ OWNER ]");
    })
    .catch((err) => {
        logger(`Failed to fetch update info: ${err.message}`, "[ Update Error ]");
    });

// Start the bot
startBot();
