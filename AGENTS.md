# AI Agent Instructions for Backend Project

## Project Overview
This is a Node.js Express REST API for a medical appointment scheduling system (UTN DDSW coursework). Built with layered MVC architecture using ES6 modules.

**Tech Stack**: Express 5.2.1, Zod 4.3.6 (installed but not used), Jest for testing (configured but no tests written).

**Enunciado**: [Google Doc Requirements](https://docs.google.com/document/d/1U5EYxgEFmlcIr6KldAwtHsrHBdGdVMfGUFunTRVTvwI/edit?usp=sharing)

## Build & Run Commands
- `npm start`: Production server (node server/server.js)
- `npm run dev`: Development with auto-reload (node --watch server/server.js)
- Server runs on port 8080, localhost

## Architecture Pattern
Layered 3-tier MVC with singleton controllers:
1. **Router** → Route definitions
2. **Controller** (singleton) → HTTP handling, delegates to service
3. **Service** → Business logic & validation
4. **Repository** → In-memory data access (async simulation)
5. **Domain Models** → Encapsulated data with private fields

## Key Patterns & Conventions

### Singleton Pattern
Controllers use singleton pattern. Services are inconsistent - check if controller expects instance() method.
```javascript
static _instance;
static instance() {
  this._instance ||= new this();
  return this._instance;
}
```

### Dependency Injection
Constructor-based with defaults for testability:
```javascript
constructor({ service = MyService.instance() } = {}) {
  this.service = service;
}
```

### Private Fields & Encapsulation
Models use `#` prefix with getters, implement toJSON():
```javascript
class Model {
  #id;
  #field;
  get id() { return this.#id; }
  toJSON() { return { id: this.#id, field: this.#field }; }
}
```

### Async Simulation
All repository methods return Promises using `asincronico()` helper (copy from existing repos).

### Error Handling
Custom error hierarchy extending `AppError`. Services throw domain-specific errors, controllers catch and return JSON responses.

### CRUD Endpoints
Standard REST pattern for all domains:
- GET `/` - Get all
- GET `/:id` - Get by ID  
- POST `/` - Create (validate required fields)
- PUT `/:id` - Update
- DELETE `/:id` - Delete

### Naming Conventions
- Controllers: `*Controller.js` (e.g., `PacienteController`)
- Services: `*Service.js`
- Repositories: `*Repository.js` (singular, except `pacientesRepository.js`)
- Routers: `*Router.js`
- Errors: `*Errors.js` (plural)
- Models: PascalCase (e.g., `Paciente.js`)

## File Structure
```
server/
├── app.js              # Express setup & middleware
├── server.js           # Server startup
├── routes/index.js     # Route aggregator
├── controller/         # 9 controllers (*Controller.js)
├── service/           # 9 services (*Service.js)
├── repositories/      # 8 repositories (*Repository.js)
├── domain/models/     # 14 domain models
├── domain/enums/      # Enums.js (EstadoTurno, etc.)
├── errors/           # Error classes (*Errors.js)
└── middlewares/      # Error & 404 handlers
```

## Common Pitfalls & Inconsistencies
- **Singleton inconsistency**: Some services lack `instance()` method - verify controller expectations
- **Repository naming**: `pacientesRepository.js` is plural - use singular for new repos
- **Async helper duplication**: Each repo defines `asincronico()` - copy from existing
- **Status codes**: All responses return 200 (POST should be 201, DELETE 204)
- **Validation**: Manual string checks - Zod installed but unused
- **Data persistence**: In-memory only - data lost on restart
- **Factory unimplemented**: `FactoryNotificacion.js` has empty methods

## Implementation Guidelines
When adding new features:
1. Follow CRUD router pattern (routes/exampleRouter.js)
2. Controller delegates to service, handles errors
3. Service validates input, throws custom errors
4. Repository uses Promise + asincronico() wrapper
5. Model uses private fields + toJSON()
6. Add router to routes/index.js

## Testing
Jest configured but no tests exist. When adding:
- Create `*.test.js` files
- Mock repositories via DI
- Test services → controllers → routes

## Links
- [README.md](README.md) - Basic project info
- [package.json](package.json) - Dependencies & scripts