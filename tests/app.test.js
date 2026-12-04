
const request = require("supertest");
const app = require("../app");

describe("ShopEase Application Tests", () => {

    test("Health endpoint should return status 200", async () => {

        const response = await request(app).get("/health");

        expect(response.statusCode).toBe(200);

    });

    test("Health endpoint should return healthy status", async () => {

        const response = await request(app).get("/health");

        expect(response.body.status).toBe("healthy");

    });

});
