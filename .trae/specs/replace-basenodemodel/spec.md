# Replace BaseNodeModel with BaseHtmlNodeModel Spec

## Why
The codebase currently maintains two base node model classes: `BaseNodeModel` (extending `RectNodeModel`) and `BaseHtmlNodeModel` (extending `HtmlNodeModel`). All actual node implementations use `BaseHtmlNodeModel`, making `BaseNodeModel` redundant. Consolidating to a single base class will reduce code duplication and maintenance burden.

## What Changes
- Move style types and utilities (`NodeStyleCategory`, `NodeStyleConfigItem`, `NodeStyleConfig`, `getNodeStyleByCategory`) from `BaseNodeModel.ts` to `BaseHtmlNodeModel.ts`
- Update `types.ts` to reference `BaseHtmlNodeModel` instead of `BaseNodeModel` in `NodeConfig` interface
- Update `registry.ts` to import from `BaseHtmlNodeModel` instead of `BaseNodeModel`
- Update `base/index.ts` to remove export of `BaseNodeModel`
- Update `nodes/index.ts` to remove export of `BaseNodeModel`
- Update `BaseNodeView.ts` to import style types from `BaseHtmlNodeModel`
- **BREAKING** Delete `BaseNodeModel.ts` file
- Update `BaseNodeModel.test.ts` to test `BaseHtmlNodeModel` instead
- Update `PortManagement.test.ts` to use `BaseHtmlNodeModel` mock and implementation

## Impact
- Affected specs: Node model architecture
- Affected code:
  - `src/nodes/base/BaseNodeModel.ts` (to be deleted)
  - `src/nodes/base/BaseHtmlNodeModel.ts` (to receive style types)
  - `src/nodes/base/index.ts`
  - `src/nodes/base/BaseNodeView.ts`
  - `src/nodes/index.ts`
  - `src/nodes/types.ts`
  - `src/nodes/registry.ts`
  - `src/nodes/test/BaseNodeModel.test.ts`
  - `src/nodes/test/PortManagement.test.ts`

## ADDED Requirements

### Requirement: Consolidated Base Node Model
The system SHALL provide a single base node model class (`BaseHtmlNodeModel`) that all node models extend.

#### Scenario: Style types available in BaseHtmlNodeModel
- **WHEN** a node model needs style configuration
- **THEN** all style types and utilities SHALL be importable from `BaseHtmlNodeModel`

#### Scenario: NodeConfig references correct base class
- **WHEN** defining node configuration
- **THEN** the `model` property type SHALL reference `BaseHtmlNodeModel`

### Requirement: Clean Export Structure
The system SHALL export only `BaseHtmlNodeModel` from the base module.

#### Scenario: No BaseNodeModel exports
- **WHEN** importing from `nodes/base` or `nodes`
- **THEN** `BaseNodeModel` SHALL NOT be available as an export

## REMOVED Requirements

### Requirement: BaseNodeModel Class
**Reason**: Redundant with BaseHtmlNodeModel which is used by all actual implementations
**Migration**: All references updated to use BaseHtmlNodeModel
