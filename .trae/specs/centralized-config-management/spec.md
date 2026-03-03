# Centralized Configuration Management System Spec

## Why

Currently, the project has scattered configuration definitions across multiple files, including duplicate definitions of `DATA_TYPE_COLORS` appearing in three different files (`src/nodes/output/views.ts`, `src/nodes/base/BaseNodeViews.ts`), method colors defined inline in views, and unit labels duplicated in logic views. This leads to maintenance difficulties, inconsistent styling, and potential bugs when updating colors in one place but not others.

## What Changes

- Create a centralized color configuration file at `src/config/colors.ts` containing all color definitions
- Create a node type configuration file at `src/config/nodeTypes.ts` containing node type related configurations
- Create a http configuration file at `src/config/http.ts` for HTTP-related configurations
- Create a ui configuration file at `src/config/ui.ts` for UI-related constants
- Refactor all components to import from centralized config files
- Remove all duplicate configuration definitions
- Add proper TypeScript types and JSDoc documentation for each configuration option

## Impact

- Affected specs: None (new capability)
- Affected code:
  - `src/nodes/output/views.ts`
  - `src/nodes/logic/views.ts`
  - `src/nodes/base/BaseNodeViews.ts`
  - `src/nodes/base/BaseNodeView.ts`
  - `src/config/` (new files)
  - Any component using inline color/styling constants

## ADDED Requirements

### Requirement: Centralized Color Configuration

The system SHALL provide a single source of truth for all color definitions used across the application.

#### Scenario: Data Type Colors

- **WHEN** a component needs to display a data type badge
- **THEN** it SHOULD import `DATA_TYPE_COLORS` from `@/config/colors`
- **AND** the color mapping SHALL be: string=#52c41a, number=#1890ff, boolean=#fa8c16, object=#722ed1, array=#eb2f96, any=#8c8c8c

#### Scenario: HTTP Method Colors

- **WHEN** displaying HTTP method badges
- **THEN** it SHALL use centralized method colors from config
- **AND** the color mapping SHALL be: GET=#52c41a, POST=#1890ff, PUT=#fa8c16, DELETE=#ff4d4f, PATCH=#722ed1

### Requirement: Centralized Node Type Configuration

The system SHALL provide centralized node type configurations including labels, icons, and categories.

#### Scenario: Node Type Labels

- **WHEN** displaying a node type label
- **THEN** it SHALL use centralized label mappings from `@/config/nodeTypes`
- **AND** SHALL support custom descriptions to override defaults

### Requirement: Consistent Import Mechanism

All configuration values SHALL be accessed through standardized imports.

#### Scenario: Importing Configuration

- **WHEN** any module needs to use a configuration value
- **THEN** it SHALL import from the appropriate centralized config file
- **AND** SHALL NOT define the same configuration locally

## MODIFIED Requirements

### Requirement: Existing View Components

Existing view components that currently define their own color constants SHALL be refactored to import from centralized config files.

## REMOVED Requirements

### Requirement: Duplicate Configuration Definitions

Local definitions of colors, labels, or other centralized configurations in individual components SHALL be removed.

**Reason**: Duplicate definitions cause maintenance issues and inconsistent styling across the application.

**Migration**: Update all imports to use centralized configuration files.
