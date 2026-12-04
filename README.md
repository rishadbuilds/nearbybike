# NearbyBike

NearbyBike is organized as a small monorepo with a React + TypeScript frontend and a Node.js + Express + TypeScript backend.

## Project structure

```text
frontend/
  public/
  src/
    app/                 # App setup, providers, and routing
    assets/
    components/
      ui/                # Reusable presentational components
    features/            # Feature-specific UI and state
    hooks/
    layouts/
    pages/
    services/
      api/               # HTTP client and API integration
    types/
    utils/
backend/
  src/
    application/
      dto/
      ports/             # Interfaces for external dependencies
      use-cases/
    config/
    di/                  # tsyringe registrations/composition root
    domain/
      entities/
      errors/
      repositories/      # Domain-level repository contracts
      value-objects/
    infrastructure/
      database/
        mongodb/
      repositories/      # MongoDB-backed repository implementations
      services/          # External service implementations
    presentation/
      http/
        controllers/
        middlewares/
        routes/
        validators/
    shared/
      errors/
      types/
    bootstrap/           # Express app setup
    main.ts              # Process entry point
```

## Backend architecture

The backend follows Clean Architecture dependency direction:

- **Domain** contains business concepts and repository contracts. It does not depend on Express, MongoDB, or tsyringe.
- **Application** contains use cases and DTOs. Use cases depend on domain contracts and application ports.
- **Infrastructure** implements persistence and external-service contracts, including MongoDB repositories.
- **Presentation** adapts HTTP requests and responses through Express controllers, routes, middleware, and validators.
- **DI and bootstrap** wire concrete implementations with tsyringe and configure the Express application.

The frontend uses a conventional feature-oriented React structure. Feature-specific code belongs in `features/`; reusable UI and cross-feature utilities belong in their respective shared folders.

This is the initial folder scaffold; package configuration, dependencies, and application code can be added in the next setup step.
