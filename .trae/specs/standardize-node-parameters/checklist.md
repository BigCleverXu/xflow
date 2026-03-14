# Checklist

## Code Changes Verification
- [x] condition-node.executor.ts no longer contains `msg.payload` reference
- [x] condition-node.executor.ts outputData does not include `payload` property
- [x] switch-node.executor.ts outputData does not include `payload` property
- [x] switch-node.executor.ts no longer contains legacy extraction logic for `payload`, `data`, or `value`
- [x] All node executors use `inputData` for receiving input data
- [x] All node executors use `outputData` for returning output results

## Test Verification
- [x] condition-node.executor.spec.ts tests pass with new parameter structure (70 tests passed)
- [x] switch-node.executor.spec.ts tests pass with new parameter structure (52 tests passed)
- [x] ConditionBranchSelection.test.ts tests pass with new parameter structure (11 tests passed)
- [x] All related unit tests pass (513 frontend tests, 122 backend tests)
- [x] Linting passes without errors

## Documentation Verification
- [x] Code comments accurately reflect the new parameter standards
- [x] No references to `msg.payload` remain in comments or documentation
