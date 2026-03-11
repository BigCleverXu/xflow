# Reusable Pagination Logic Module Spec

## Why
The backend project currently has duplicated pagination logic across multiple services (e.g., `WorkflowService.findAll`). Each service manually calculates pagination parameters, executes queries, and formats responses. This leads to code duplication, inconsistent error handling, and maintenance overhead. A centralized pagination module will standardize pagination implementation and reduce redundant code.

## What Changes
- Create a new `PaginationService` class with reusable pagination methods
- Enhance the existing `PaginationDto` with validation decorators and sorting support
- Create a `PaginationHelper` utility class for parameter validation and transformation
- Add comprehensive TypeScript interfaces for pagination inputs and outputs
- Integrate seamlessly with Prisma's query builder pattern
- Add unit tests for all pagination scenarios

## Impact
- Affected specs: None (new feature)
- Affected code:
  - `src/common/dto/pagination.dto.ts` - Enhanced with validation and sorting
  - `src/common/interfaces/response.interface.ts` - May add new interfaces
  - `src/common/utils/pagination.util.ts` - New file for pagination utilities
  - `src/common/services/pagination.service.ts` - New file for pagination service
  - `src/modules/workflow/workflow.service.ts` - Refactor to use new pagination module

## ADDED Requirements

### Requirement: Pagination DTO Enhancement
The system SHALL provide an enhanced `PaginationDto` that includes:
- `page`: Current page number (default: 1, minimum: 1)
- `limit`: Items per page (default: 10, minimum: 1, maximum: 100)
- `sortBy`: Optional field name for sorting
- `sortOrder`: Optional sort direction ('asc' or 'desc', default: 'desc')

#### Scenario: Valid pagination parameters
- **WHEN** user provides valid page and limit values
- **THEN** the DTO should accept and validate them correctly

#### Scenario: Invalid pagination parameters
- **WHEN** user provides invalid values (negative page, zero limit, etc.)
- **THEN** the system should throw a validation error with descriptive message

### Requirement: Pagination Helper Utility
The system SHALL provide a `PaginationHelper` class with static methods for:
- `validateAndNormalize(params)`: Validate and normalize pagination parameters
- `calculateOffset(page, limit)`: Calculate the database offset value
- `buildPaginationResponse(items, total, params)`: Build standardized pagination response

#### Scenario: Parameter normalization
- **WHEN** user provides page=0 or limit=0
- **THEN** the helper should normalize to default values (page=1, limit=10)

#### Scenario: Maximum limit enforcement
- **WHEN** user provides limit > 100
- **THEN** the helper should cap the limit to 100

### Requirement: Pagination Service
The system SHALL provide a `PaginationService` class that:
- Accepts a Prisma delegate and query options
- Executes paginated queries with count in parallel
- Returns standardized `PaginatedResult<T>` response
- Supports custom where conditions, include relations, and sorting

#### Scenario: Basic pagination query
- **WHEN** service calls `paginate(model, { page: 1, limit: 10 })`
- **THEN** return items with pagination metadata

#### Scenario: Pagination with filtering
- **WHEN** service calls `paginate(model, { page: 1, limit: 10, where: { status: 'active' } })`
- **THEN** return filtered items with correct total count

#### Scenario: Pagination with sorting
- **WHEN** service calls `paginate(model, { page: 1, limit: 10, sortBy: 'createdAt', sortOrder: 'desc' })`
- **THEN** return items sorted by specified field and direction

### Requirement: Type Safety
The system SHALL provide TypeScript interfaces for:
- `PaginationParams`: Input parameters interface
- `PaginationOptions<T>`: Extended options with Prisma query support
- `PaginatedResult<T>`: Output result interface (already exists, ensure compatibility)

#### Scenario: Generic type inference
- **WHEN** using the pagination service with a specific model type
- **THEN** TypeScript should correctly infer the item types in the result

### Requirement: Error Handling
The system SHALL handle pagination errors gracefully:
- Invalid parameter types should throw `BadRequestException`
- Database errors should be caught and re-thrown with meaningful messages
- Empty results should return valid pagination response with empty items array

#### Scenario: Empty result set
- **WHEN** query returns no items
- **THEN** return valid pagination response with items=[], total=0, totalPages=0

### Requirement: Unit Tests
The system SHALL include comprehensive unit tests covering:
- Parameter validation and normalization
- Offset calculation
- Pagination response building
- Service pagination with mock Prisma delegate
- Edge cases (empty results, maximum limits, invalid inputs)

#### Scenario: Test coverage
- **WHEN** running the test suite
- **THEN** all pagination utilities and services should have >80% code coverage
