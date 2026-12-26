# Pixel Store
Khalid Chalabi · Vistula University · Cross-Application REST API Integration

[Live store](https://pixel-store-z68b.onrender.com) · [Products](https://pixel-store-z68b.onrender.com/api/products) · [Partner products](https://pixel-store-z68b.onrender.com/api/external-products) · [Aslan Tech repository](https://github.com/SoundwaveTheSuperior/aslan-tech)

Pixel Store manages gaming peripherals and displays a separate read-only catalog from Aslan Tech, developed by Omar Aslan. Visitors can search, filter and sort products. Sign in at `/login` as `admin` to manage local inventory.

## How requests work
The static HTML, CSS and JavaScript frontend calls Spring MVC. ProductService uses Spring Data JPA and PostgreSQL. ExternalProductService uses Spring RestClient with separate three-second connect and read timeouts. A failed partner request returns HTTP 503 while the local inventory remains usable. Retry once both services are awake.

| Method | Route | Purpose |
|---|---|---|
| GET | /api/products | List local products |
| GET | /api/products/{id} | Read a local product |
| GET | /api/external-products | Read Aslan Tech products |
| GET | /api/auth/status | Check the current session |
| POST | /api/products | Create a product as admin |
| PUT | /api/products/{id} | Update a product as admin |
| DELETE | /api/products/{id} | Delete a product as admin |

Example request body for a local test database

```json
{"name":"Gaming Mouse","category":"Accessories","price":39.99,"currency":"USD","stock":8,"description":"Demo item","imageUrl":""}
```

## Run locally
1. Install JDK 21. Open the folder containing pom.xml in IntelliJ. The project uses Spring Boot 4.2.1 and the Maven wrapper.
2. Use a dedicated PostgreSQL database for this store. Override the deployed connection settings with `SPRING_DATASOURCE_URL` (JDBC URL) and `SPRING_DATASOURCE_USERNAME`. Set `PIXEL_DB_PASSWORD` and `PIXEL_ADMIN_PASSWORD` in the run configuration. Keep secrets out of Git.
3. Run `.\mvnw.cmd spring-boot:run` in Windows PowerShell or `sh mvnw spring-boot:run` on Unix with the same environment. Open [localhost](http://localhost:8081). The default port is 8081. Set `PORT` to override it.
4. Start Aslan Tech on port 8080 or set `PARTNER_API_URL` to `https://aslan-tech.onrender.com/api/products`. The local default is `http://localhost:8080/api/products`. Always use the partner's local catalog endpoint to avoid recursive requests.

## Deployment and verification
Render builds the root Dockerfile from master. Configure the passwords and the HTTPS partner URL above in Environment. For the live check on 26 December 2026, revision `2c25d4a` served 12 local and 13 partner products. Compare names, prices and stock in the partner response with [the source catalog](https://aslan-tech.onrender.com/api/products). Product counts can change.
