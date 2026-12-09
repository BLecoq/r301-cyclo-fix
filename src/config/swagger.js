const fs = require('node:fs');
const path = require('node:path');
const YAML = require('yaml');

const docsDirectory = path.join(__dirname, '..', 'docs');
const routesDirectory = path.join(docsDirectory, 'routes');
const swaggerDocument = YAML.parse(
  fs.readFileSync(path.join(docsDirectory, 'openapi.yaml'), 'utf8')
);

const routeFiles = fs.readdirSync(routesDirectory)
  .filter(file => file.endsWith('.yaml'))
  .sort();

for (const file of routeFiles) {
  const routes = YAML.parse(fs.readFileSync(path.join(routesDirectory, file), 'utf8'));

  for (const route of Object.keys(routes)) {
    if (Object.hasOwn(swaggerDocument.paths, route)) {
      throw new Error(`Route Swagger définie plusieurs fois : ${route}`);
    }

    swaggerDocument.paths[route] = routes[route];
  }
}

module.exports = swaggerDocument;
