# Pixel Store
Khalid Chalabi (73716) · Partner: Omar Aslan (73173) · Vistula University · Cross-Application REST API Integration

[Aslan Tech live](https://aslan-tech.onrender.com) · [Live store](https://pixel-store-z68b.onrender.com) · [Products](https://pixel-store-z68b.onrender.com/api/products) · [Partner products](https://pixel-store-z68b.onrender.com/api/external-products) · [Aslan Tech repository](https://github.com/SoundwaveTheSuperior/aslan-tech)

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

## Architecture

```mermaid
flowchart LR
  U[Aslan Tech UI] --> A[Aslan Tech backend]
  V[Pixel Store UI] --> P[Pixel Store backend]
  A -->|JPA| DA[(Aslan PostgreSQL)]
  P -->|JPA| DP[(Pixel PostgreSQL)]
  A -->|GET /api/products| P
  P -->|GET /api/products| A
```

Each backend reads and writes only its own database. The partner endpoint requests the other service's local catalog. IDs are local to each store, so the same ID can identify different products.

## Example requests and responses

The examples show the first item of each HTTP 200 JSON array from the live test. The complete lists contain more items.

```sh
curl -sS https://pixel-store-z68b.onrender.com/api/products
```

```json
[
  {
    "category": "Gaming Mouse",
    "currency": "USD",
    "description": "Adjustable weights and extra buttons for custom game controls.",
    "id": 2,
    "imageUrl": "https://cdn.multitronic.fi/images/prod/2/7/910-005470-7.webp",
    "name": "Logitech G502 HERO",
    "price": 49.99,
    "stock": 18
  }
]
```

```sh
curl -sS https://pixel-store-z68b.onrender.com/api/external-products
```

```json
[
  {
    "category": "Graphics Card",
    "currency": "USD",
    "description": "High-performance gaming graphics card with 12GB GDDR7 memory, DLSS 4 and advanced ray tracing capabilities.",
    "id": 2,
    "imageUrl": "https://media.shopmyexchange.com/is/image/aafes/4391187_2201%3A2000-full-web?fmt=jpg&hei=1134&wid=1134",
    "name": "NVIDIA GeForce RTX 5070",
    "price": 600,
    "stock": 15
  }
]
```

An authenticated administrator can send the example body above as JSON to `POST /api/products` (201), then update it with `PUT /api/products/{id}` (200). Both return a product object. Deleting it returns 204 with no body.

## Storefront screenshots

### Local database

![Local inventory with prices and stock](https://github.com/user-attachments/assets/ccfb202c-0d40-4cfa-bcd6-14fa261aa58f)

### Partner REST API

![Partner inventory with source label](https://github.com/user-attachments/assets/da6da84b-5a50-43e4-8af5-a0643c7a228c)
