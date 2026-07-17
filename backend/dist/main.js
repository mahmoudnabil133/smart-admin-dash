"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const app_module_1 = require("./app.module");
const path_1 = require("path");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.enableCors({ origin: true, credentials: true });
    app.useGlobalPipes(new common_1.ValidationPipe({ whitelist: true, transform: true }));
    app.useStaticAssets((0, path_1.join)(__dirname, '../exports'), { prefix: '/exports' });
    app.useStaticAssets((0, path_1.join)(__dirname, '../../frontend'));
    const port = process.env.PORT || 3000;
    await app.listen(port);
    console.log(`Backend running on http://localhost:${port}`);
    console.log(`Frontend served at http://localhost:${port}`);
}
bootstrap();
//# sourceMappingURL=main.js.map