# Migrate Pagination Interfaces to Centralized Service Spec

## Why
The backend project has multiple services implementing pagination logic independently (`WorkflowService`, `WorkflowExecutionService`, `WorkflowExecutionLogService`). After creating the centralized `PaginationService`, all existing pagination implementations must be migrated to ensure consistency, maintainability, and reduce code duplication.

## What Changes
- Migrate `WorkflowService.findAll()` to use `PaginationService`
- Migrate `WorkflowExecutionService.findAll()` to use `PaginationService`
- Migrate `WorkflowExecutionService.findByWorkflow()` to use `PaginationService`
- Migrate `WorkflowExecutionService.getLogs()` to use `PaginationService`
- Migrate `WorkflowExecutionLogService.findByExecution()` to use `PaginationService`
- Migrate `WorkflowExecutionLogService.findByInstanceId()` to use `PaginationService`
- Update API documentation to reflect standardized pagination parameters

## Impact
- Affected specs: `add-pagination-module` (completed, provides the foundation)
- Affected code:
  - `src/modules/workflow/workflow.service.ts`
  - `src/modules/workflow-execution/workflow-execution.service.ts`
  - `src/modules/workflow-execution-log/workflow-execution-log.service.ts`
  - `docs/API.md` - Update pagination documentation

## ADDED Requirements

### Requirement: WorkflowService Pagination Migration
The `WorkflowService.findAll()` method SHALL use `PaginationService.paginate()` instead of manual pagination logic.

#### Scenario: Workflow pagination query
- **WHEN** user queries workflows with pagination parameters
- **THEN** the service uses `PaginationService` and returns standardized `PaginatedResult`

### Requirement: WorkflowExecutionService Pagination Migration
The `WorkflowExecutionService` SHALL migrate all pagination methods to use `PaginationService`:
- `findAll()` - List all executions
- `findByWorkflow()` - List executions by workflow ID
- `getLogs()` - List execution logs

#### Scenario: Execution pagination query
- **WHEN** user queries executions with pagination parameters
- **THEN** the service uses `PaginationService` and returns standardized response

### Requirement: WorkflowExecutionLogService Pagination Migration
The `WorkflowExecutionLogService` SHALL migrate all pagination methods to use `PaginationService`:
- `findByExecution()` - List logs by execution ID
- `findByInstanceId()` - List logs by instance ID

#### Scenario: Log pagination query
- **WHEN** user queries logs with pagination parameters
- **THEN** the service uses `PaginationService` and returns standardized response

### Requirement: API Documentation Update
The API documentation SHALL be updated to reflect standardized pagination parameters and response format.

#### Scenario: API documentation
- **WHEN** developer reads the API documentation
- **THEN** all pagination endpoints have consistent parameter descriptions and response examples

### Requirement: Integration Tests
All migrated pagination endpoints SHALL pass integration tests verifying correct functionality.

#### Scenario: Integration test coverage
- **WHEN** running integration tests
- **THEN** all pagination endpoints return correct data with proper pagination metadata
