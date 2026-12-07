# RideSync 🚘
### A smarter way to share rides, save time, and keep moving.

RideSync is a distributed, scheduled carpooling platform built around a simple idea: **sharing a ride should not mean compromising on time, reliability, or convenience.**

The goal is to make everyday travel more efficient by connecting drivers and passengers travelling in the same direction, while handling bookings, seat availability, pricing, payments, and unexpected ride disruptions through a backend built with independent services.

This project started with a backend-first approach. Instead of putting everything into one large application, I built RideSync around a microservices architecture and explored how asynchronous communication, event streaming, and Redis can help solve real-world backend problems.

> **The idea is simple: people have places to be. RideSync should help them get there without unnecessary delays.**

---

## 🏗️ Architecture

RideSync currently consists of an API Gateway and eight backend services.

Each service has a focused responsibility and follows a deliberately simple structure:

**Routes → Controllers → Services**

I kept the codebase straightforward instead of introducing unnecessary layers, factories, repositories, or complicated abstractions.

### Backend services

| Service | Responsibility |
|---|---|
| **API Gateway** | Acts as the entry point for client requests and forwards them to the appropriate backend services. Includes routing and middleware. |
| **Auth Service** | Handles user registration, login, authentication, and JWT-based authorization. |
| **Ride Service** | Handles driver profiles, vehicles, ride creation, ride search, ride details, and seat availability. |
| **Booking Service** | Manages passenger bookings, seat reservations, booking acceptance, rejection, and cancellation. |
| **Pricing Service** | Calculates ride fares using route distance from Mapbox, number of seats, and configurable revenue sharing. |
| **Payment Service** | Handles the application's basic payment workflow. External payment gateway integration is not added yet. |
| **Tracking Service** | Dedicated service for ride tracking and location-related functionality. |
| **AutoShift Service** | Designed to help passengers when an unexpected situation disrupts their journey by finding nearby assistance. |
| **Analytics Service** | Handles analytics-related processing and Kafka consumer functionality. |

### Technology stack

- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL
- **Caching and coordination:** Redis
- **Event streaming:** Apache Kafka
- **Routing and distance:** Mapbox
- **Containerization:** Docker
- **API testing:** Thunder Client

---

## ⚡ Why Kafka? — Moving beyond sequential processing

One of the main engineering decisions in RideSync was using **event-driven, asynchronous communication**.

In a traditional tightly coupled flow, one service may have to wait for another service to finish its work before the next operation can begin. As the number of services grows, this can introduce unnecessary waiting and increase request latency.

I wanted to avoid making every operation depend on a long chain of synchronous service calls.

That's where Kafka comes in.

RideSync uses an event-driven approach in which services can publish events and other services can consume them independently.

For example, a ride-related event can be published for downstream processing without forcing the original request to wait for every consumer to finish.

This approach helps with:

- Decoupling services from one another.
- Processing events asynchronously.
- Avoiding unnecessary service-to-service waiting.
- Handling background work independently.
- Improving scalability as the platform grows.

Kafka also introduces an important operational concern: **consumer lag**.

Consumer lag represents the difference between events produced and events processed by a consumer. It matters because a growing lag can indicate that consumers are falling behind.

Monitoring consumer lag, processing throughput, and event-processing delays is an important part of making this architecture reliable.

The goal is not simply to use Kafka, but to use it where asynchronous processing actually makes sense.

---

## 🔒 Solving the seat-booking concurrency problem with Redis

Imagine two passengers trying to book the last available seat on the same ride at almost exactly the same time.

Without proper coordination, both requests could read the same available-seat count and attempt to reserve that seat.

That can lead to a classic backend problem: **race conditions and double booking.**

RideSync uses a Redis-based distributed lock around the seat reservation operation.

The basic flow:

1. A passenger requests a booking.
2. The Booking Service attempts to acquire a lock for the relevant ride.
3. Only the request that successfully acquires the lock proceeds with the reservation.
4. The service checks and updates seat availability.
5. The lock is released after the operation.

This helps coordinate concurrent booking requests across service instances.

Redis is not being used just as a cache here. It plays an important role in coordinating operations that must not conflict.

---

## 📅 Scheduled carpooling

The current ride flow focuses on scheduled rides.

A driver publishes a ride with details such as:

- Source and destination.
- Departure date and time.
- Arrival date and time.
- Vehicle information.
- Available seats.

Passengers can search for rides based on their travel requirements and book available seats.

The Booking Service currently supports two booking flows:

- **INSTANT:** The passenger's booking reserves seats immediately.
- **REQUEST:** The booking goes through a driver acceptance or rejection flow.

These are booking modes, not separate ride types.

The platform is being developed further to support additional ride models, including on-demand rides and passenger-initiated ride requests.

---

## 🛟 AutoShift — When the journey doesn't go as planned

A carpooling platform should think beyond the ideal journey.

What happens when a vehicle gets a flat tyre? What if an accident or another unexpected issue interrupts the trip?

This is the problem AutoShift is designed to address.

The idea is to use Redis GEO capabilities to identify nearby available assistance within approximately **5–10 km** of the affected location.

The intended flow:

1. A ride disruption is reported.
2. AutoShift identifies the affected location.
3. Nearby available helpers are searched using Redis geospatial data.
4. A suitable helper can accept the assistance request.
5. The target is to reach the passenger in approximately five minutes.

The intention is to help passengers continue their journey without charging them an additional fare for this assistance.

Because a passenger's time matters just as much as the ride itself.

---

## 💳 Payment workflow

RideSync has a dedicated Payment Service so that payment-related responsibilities remain separate from booking and ride management.

The intended booking lifecycle includes a **five-minute payment window** after a seat has been reserved.

The planned flow is:

- A booking is created and seats are reserved.
- The booking enters a pending-payment state.
- The passenger gets a limited window to complete payment.
- A successful payment can move the booking towards confirmation.
- A failed or expired payment should result in the booking being expired and the reserved seats being released.

The five-minute payment window is a separate concern from the Redis distributed lock used for concurrent seat reservations.

The current payment implementation is basic and does not use an external payment provider. The complete payment integration and timeout handling are still being developed.

---

## 💰 Dynamic fare calculation

Pricing is handled separately from ride creation and booking.

The Pricing Service is designed to calculate fares using:

- Source and destination.
- Actual driving distance obtained through Mapbox.
- Number of seats.
- Configurable per-kilometre rate.
- Driver and platform revenue shares.

The current pricing configuration uses:

```env
RATE_PER_KM=10
DRIVER_SHARE=0.75
PLATFORM_SHARE=0.25
```

For example, if the calculated route distance is 35 km and a passenger books 2 seats:

```text
Distance          = 35 km
Rate              = ₹10 / km
Seats             = 2

Total Fare        = ₹700
Driver Share      = ₹525
Platform Share    = ₹175
```

This keeps fare calculation configurable instead of hardcoding pricing rules into the Ride or Booking Service.

---

## 📁 Project structure

The project is intentionally kept simple and easy to navigate.

```text
RideSync/
│
├── ridesync-backend/
│   │
│   ├── api-gateway/
│   │   ├── middleware/
│   │   ├── routes/
│   │   │   └── index.js
│   │   ├── .dockerignore
│   │   ├── .env
│   │   ├── Dockerfile
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── services/
│   │   ├── auth-service/
│   │   ├── ride-service/
│   │   ├── booking-service/
│   │   ├── pricing-service/
│   │   ├── payment-service/
│   │   ├── tracking-service/
│   │   ├── autoShift-service/
│   │   └── analytics-service/
│   │
│   └── .gitignore
│
└── frontend/
    └── (Currently in development)
```

Each backend service maintains its own routes, controllers, and service logic, keeping responsibilities easy to understand and maintain.

---

## 🐳 Running locally

RideSync is currently being developed and tested locally using Docker and individual backend services.

The project is not publicly deployed yet. There is no live production URL at the moment.

To run the application, you need the required local environment configuration, database services, Redis, Kafka, and the Mapbox access token.

### Environment configuration

Create the required `.env` files for the relevant services.

For the Pricing Service, for example:

```env
PORT=3004
RATE_PER_KM=10
DRIVER_SHARE=0.75
PLATFORM_SHARE=0.25
MAPBOX_ACCESS_TOKEN=your_mapbox_access_token
```

Keep your actual credentials private. Do not commit `.env` files or API tokens to GitHub.

### Local development

1. Clone the repository.
2. Install dependencies for the required services.
3. Configure the environment variables.
4. Start the required infrastructure services, including PostgreSQL, Redis, and Kafka.
5. Start the backend services and API Gateway.
6. Test the APIs using Thunder Client or another API client.

The exact startup commands depend on the service-level configuration.

**Why is there no live demo?**

RideSync is currently a multi-service backend project. Running it locally is straightforward once the required services and environment variables are configured, but deploying all eight services together requires additional infrastructure and orchestration work.

I am keeping the focus on getting the backend flows and service communication right before moving towards a complete production deployment.

---

## 🚧 What's next?

RideSync is still evolving. Some of the areas I am working towards include:

- Completing the frontend and connecting it to the backend.
- Expanding ride options beyond scheduled rides.
- Completing the end-to-end payment lifecycle.
- Improving Kafka consumer monitoring and handling consumer lag.
- Strengthening service-to-service communication.
- Adding better failure handling and observability.
- Testing concurrent bookings under higher load.
- Container orchestration and production deployment.

---

## A little about the project

RideSync is more than a CRUD-based carpooling application.

Building it has been an opportunity to work through practical backend engineering problems: service boundaries, asynchronous processing, distributed coordination, race conditions, booking lifecycle management, and failure scenarios.

I wanted to understand not only how to make APIs work, but also what happens when multiple services, requests, and users interact at the same time.

**The frontend is still in progress, and the backend continues to evolve.**

For now, the focus is on building a reliable foundation — one service, one event, and one problem at a time.

**Built with the idea that a better journey starts with a better system.** 🚘