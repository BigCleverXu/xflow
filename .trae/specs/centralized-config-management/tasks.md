# Tasks

- [x] Task 1: Create centralized color configuration file

  - [x] SubTask 1.1: Create `src/config/colors.ts` with DATA_TYPE_COLORS
  - [x] SubTask 1.2: Add HTTP method colors to colors.ts
  - [x] SubTask 1.3: Add delay unit labels configuration
  - [x] SubTask 1.4: Export all color constants with proper types and JSDoc

- [x] Task 2: Create node type configuration file

  - [x] SubTask 2.1: Create `src/config/nodeTypes.ts` with node type labels
  - [x] SubTask 2.2: Add node type category mappings
  - [x] SubTask 2.3: Add protected/hidden node type configurations

- [x] Task 3: Create HTTP request configuration file

  - [x] SubTask 3.1: Create `src/config/http.ts` with HTTP method options
  - [x] SubTask 3.2: Add default HTTP request properties

- [x] Task 4: Create UI configuration file

  - [x] SubTask 4.1: Create `src/config/ui.ts` with UI constants
  - [x] SubTask 4.2: Add node size constants, animation durations

- [x] Task 5: Refactor BaseNodeViews.ts to use centralized config

  - [x] SubTask 5.1: Import DATA_TYPE_COLORS from @/config/colors
  - [x] SubTask 5.2: Remove duplicate color definitions

- [x] Task 6: Refactor output/views.ts to use centralized config

  - [x] SubTask 6.1: Import DATA_TYPE_COLORS and HTTP method colors
  - [x] SubTask 6.2: Remove inline color definitions

- [x] Task 7: Refactor logic/views.ts to use centralized config

  - [x] SubTask 7.1: Import delay unit labels from centralized config
  - [x] SubTask 7.2: Remove inline unit label definitions

- [x] Task 8: Refactor BaseNodeView.ts to use centralized config
  - [x] SubTask 8.1: Import node size constants from @/config/ui
  - [x] SubTask 8.2: Remove inline size constants

# Task Dependencies

- Task 1 must be completed before Task 5, 6, 7
- Task 2 must be completed before Task 8 (for node type configs)
- Task 4 must be completed before Task 8
- Task 1, 2, 3, 4 can be done in parallel (foundational config files)
- Task 5, 6, 7 can be done in parallel (refactoring view files)
- Task 8 depends on completion of foundational config files
