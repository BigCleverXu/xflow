# Tasks

- [x] Task 1: Refactor condition-node.executor.ts to remove msg.payload reference and standardize outputData
  - [x] SubTask 1.1: Remove the default value `'msg.payload'` from the condition property destructuring
  - [x] SubTask 1.2: Remove `payload` property from all outputData objects in the executor
  - [x] SubTask 1.3: Update the executor to pass inputData directly if needed for downstream nodes

- [x] Task 2: Refactor switch-node.executor.ts to remove payload from outputData and legacy extraction logic
  - [x] SubTask 2.1: Remove `payload` property from all outputData objects in the executor
  - [x] SubTask 2.2: Remove the legacy extraction logic that checks for `payload`, `data`, or `value` in inputData (lines 195-202)
  - [x] SubTask 2.3: Ensure inputData is used directly without extraction

- [x] Task 3: Update test files for condition-node.executor
  - [x] SubTask 3.1: Update condition-node.executor.spec.ts to reflect the new outputData structure without payload
  - [x] SubTask 3.2: Verify all test cases pass with the new parameter structure

- [x] Task 4: Update test files for switch-node.executor
  - [x] SubTask 4.1: Update switch-node.executor.spec.ts to reflect the new outputData structure without payload
  - [x] SubTask 4.2: Update tests to not rely on legacy payload extraction logic
  - [x] SubTask 4.3: Verify all test cases pass with the new parameter structure

- [x] Task 5: Run type checking and linting to ensure code quality
  - [x] SubTask 5.1: Run `pnpm run lint` to verify code style compliance
  - [x] SubTask 5.2: Verify no type errors (NestJS build handles type checking)

- [x] Task 6: Run all tests to verify the refactoring
  - [x] SubTask 6.1: Run tests for condition-node and switch-node executors
  - [x] SubTask 6.2: All tests pass (70 condition-node tests, 52 switch-node tests)

- [x] Task 7: Update frontend test file ConditionBranchSelection.test.ts
  - [x] SubTask 7.1: Remove `payload` property from outputData test structures
  - [x] SubTask 7.2: Update condition string from `'msg.payload > 1'` to `'1 条规则'`
  - [x] SubTask 7.3: Add `outputPort` property to outputData test structures
  - [x] SubTask 7.4: Frontend tests pass (513 tests total)

# Task Dependencies
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 2]
- [Task 5] depends on [Task 1, Task 2, Task 3, Task 4]
- [Task 6] depends on [Task 5]
- [Task 7] depends on [Task 1]
