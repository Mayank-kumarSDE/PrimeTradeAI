const request = require("supertest");
const app = require("../src/app");

describe("app smoke tests", () => {
  it("returns health status", async () => {
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("API is healthy");
  });

  it("serves the frontend", async () => {
    const response = await request(app).get("/");

    expect(response.status).toBe(200);
    expect(response.text).toContain("PrimeTradeAI API Console");
  });

  it("returns a JSON 404 for unknown routes", async () => {
    const response = await request(app).get("/missing-route");

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });
});
