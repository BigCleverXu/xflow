# Plan: Refactor Node Registry to Use Centralized Configuration

## Objective
Move hardcoded category definitions from `/Users/jackxu/Desktop/code/vue/workflow/src/nodes/registry.ts` to a centralized configuration file.

## Current Issue
The `registry.ts` file contains hardcoded category definitions in the `initializeCategories()` method:
- Category IDs: `'start'`, `'end'`, `'custom'`, `'logic'`, `'output'`
- Category names: `'开始节点'`, `'结束节点'`, `'基础节点'`, `'逻辑节点'`, `'输出节点'`
- Category colors: `'#52c41a'`, `'#ff4d4f'`, `'#8c8c8c'`, `'#fa8c16'`, `'#722ed1'`
- Category order: `0`, `1`, `2`, `3`, `4`

## Implementation Steps

### Step 1: Create Category Configuration File
Create a new file `src/config/nodeCategories.ts`:
- Define `NODE_CATEGORIES` array with category configurations
- Export category types and helper functions

### Step 2: Update Node Registry
Modify `src/nodes/registry.ts`:
- Import category configurations from the new config file
- Replace hardcoded `initializeCategories()` with config-based initialization
- Use imported colors instead of hardcoded values

### Step 3: Verify
- Run lint to ensure no TypeScript errors
- Verify all nodes still load correctly

## Files to Modify
1. Create: `src/config/nodeCategories.ts` (new file)
2. Modify: `src/nodes/registry.ts`

## Expected Outcome
All category definitions will be centralized in the config file, making it easy to modify category names, colors, or order without touching the registry code.
