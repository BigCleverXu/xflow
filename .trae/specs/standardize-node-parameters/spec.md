# Parameter Standardization Spec

## Why
The workflow system currently has inconsistent parameter naming conventions across nodes. While the interfaces already define `inputData` and `outputData`, some nodes still use `payload` in their output data structures, and there's a legacy reference to `msg.payload` in the condition node. This standardization will improve code consistency, maintainability, and reduce confusion for developers working with the workflow system.

## What Changes
- Remove the legacy `msg.payload` default value reference in condition-node executor
- Standardize all node output data structures to use consistent naming (remove `payload` key from outputData)
- Remove backward compatibility code in switch-node that extracts `payload`, `data`, or `value` from inputData
- Update all related test files to reflect the new parameter standards
- Update code comments to document the standardized parameter conventions

## Impact
- Affected specs: Node execution parameter handling
- Affected code:
  - `condition-node.executor.ts` - Remove `msg.payload` default and `payload` from outputData
  - `switch-node.executor.ts` - Remove `payload` from outputData and legacy extraction logic
  - Related test files for both executors

## ADDED Requirements

### Requirement: Standardized Input Parameter Naming
The system SHALL use `inputData` as the standard parameter name for receiving input data in all node executors.

#### Scenario: Node receives input data
- **WHEN** a node executor is invoked
- **THEN** the input data SHALL be available via `context.inputData`

### Requirement: Standardized Output Parameter Naming
The system SHALL use `outputData` as the standard parameter name for returning output results in all node executors.

#### Scenario: Node returns output data
- **WHEN** a node executor completes execution
- **THEN** the output data SHALL be returned via the `outputData` property of `NodeExecutionResult`

### Requirement: Prohibition of msg.payload Usage
The system SHALL NOT use `msg.payload` for parameter passing throughout the entire codebase.

#### Scenario: Code review for msg.payload
- **WHEN** reviewing all node executor code
- **THEN** there SHALL be no references to `msg.payload` as a parameter passing mechanism

### Requirement: Consistent Output Data Structure
The system SHALL NOT include `payload` as a key in outputData structures. Output data should contain only the relevant result data without wrapping it in a `payload` property.

#### Scenario: Condition node output
- **WHEN** a condition node executes successfully
- **THEN** the outputData SHALL contain `condition`, `result`, and `outputPort` properties without a `payload` property

#### Scenario: Switch node output
- **WHEN** a switch node executes successfully
- **THEN** the outputData SHALL contain `matchedIndex`, `matchedLabel`, and `matchedPath` properties without a `payload` property

## MODIFIED Requirements

### Requirement: Node Execution Interface
The `NodeExecutionContext` interface already defines `inputData` and the `NodeExecutionResult` interface already defines `outputData`. All node executors SHALL strictly follow these interfaces without adding legacy compatibility properties.

## REMOVED Requirements

### Requirement: Legacy Payload Extraction
**Reason**: The backward compatibility code that extracts `payload`, `data`, or `value` from inputData objects is no longer needed as all nodes now use standardized `inputData` and `outputData` parameters.
**Migration**: Remove the extraction logic from switch-node executor. Any workflows relying on this behavior should be updated to use the standardized parameter names.
