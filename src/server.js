const express = require('express');
const cors = require('cors');
const config = require('./config');
const routes = require('./routes');
const { logger, notFound, errorHandler } = require('./middleware/common');

const app = express();
app.use(logger);
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json({ limit: '20kb' }));
app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);

app.listen(config.port, () => console.log(`API running on http://localhost:${config.port}/api`));
