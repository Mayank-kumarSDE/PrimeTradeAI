const swaggerJsdoc = require("swagger-jsdoc");

const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: "PrimeTradeAI Backend Assignment API",
      version: "1.0.0",
      description: "REST API for authentication, role-based access, and task CRUD."
    },
    servers: [
      {
        url: "http://localhost:5000",
        description: "Local development"
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT"
        }
      }
    }
  },
  apis: ["./src/routes/**/*.router.js"]
});

module.exports = { swaggerSpec };
