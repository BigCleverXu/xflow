# Tasks

- [x] Task 1: Create pagination utility types and interfaces
  - [x] SubTask 1.1: Create `PaginationParams` interface in `src/common/interfaces/pagination.interface.ts`
  - [x] SubTask 1.2: Create `PaginationOptions<T>` interface with Prisma query support
  - [x] SubTask 1.3: Ensure `PaginatedResult<T>` interface compatibility with existing code

- [x] Task 2: Enhance PaginationDto with validation and sorting support
  - [x] SubTask 2.1: Add class-validator decorators for page and limit validation
  - [x] SubTask 2.2: Add `sortBy` and `sortOrder` optional fields
  - [x] SubTask 2.3: Add Swagger API property decorators for documentation

- [x] Task 3: Create PaginationHelper utility class
  - [x] SubTask 3.1: Implement `validateAndNormalize()` method
  - [x] SubTask 3.2: Implement `calculateOffset()` method
  - [x] SubTask 3.3: Implement `buildPaginationResponse()` method
  - [x] SubTask 3.4: Add comprehensive JSDoc documentation

- [x] Task 4: Create PaginationService class
  - [x] SubTask 4.1: Create `PaginationService` with `paginate()` method
  - [x] SubTask 4.2: Implement parallel query execution (findMany + count)
  - [x] SubTask 4.3: Support Prisma where, include, select, and orderBy options
  - [x] SubTask 4.4: Add error handling with BadRequestException
  - [x] SubTask 4.5: Register service in CommonModule or create PaginationModule

- [x] Task 5: Write unit tests for pagination utilities
  - [x] SubTask 5.1: Create `pagination.util.spec.ts` for PaginationHelper tests
  - [x] SubTask 5.2: Test parameter validation and normalization
  - [x] SubTask 5.3: Test offset calculation edge cases
  - [x] SubTask 5.4: Test pagination response building

- [x] Task 6: Write unit tests for PaginationService
  - [x] SubTask 6.1: Create `pagination.service.spec.ts` with mock Prisma delegate
  - [x] SubTask 6.2: Test basic pagination query
  - [x] SubTask 6.3: Test pagination with filtering
  - [x] SubTask 6.4: Test pagination with sorting
  - [x] SubTask 6.5: Test empty result handling
  - [x] SubTask 6.6: Test error handling scenarios

# Task Dependencies

- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 1, Task 2, Task 3]
- [Task 5] depends on [Task 3]
- [Task 6] depends on [Task 4]
