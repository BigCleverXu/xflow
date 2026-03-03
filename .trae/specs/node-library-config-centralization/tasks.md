# Tasks

- [x] Task 1: Create centralized node library configuration file

  - [x] SubTask 1.1: Create `src/config/nodeLibrary.ts` with node category definitions
  - [x] SubTask 1.2: Define all node types with their metadata (type, category, description, outputDataType)
  - [x] SubTask 1.3: Import and register node views and models from centralized config
  - [x] SubTask 1.4: Add helper functions for node lookup

- [x] Task 2: Update node registry to support centralized configuration

  - [x] SubTask 2.1: Modify NodeRegistry to load nodes from config file
  - [x] SubTask 2.2: Add duplicate detection logic

- [x] Task 3: Refactor base nodes to use centralized config

  - [x] SubTask 3.1: Remove inline registration from `src/nodes/base/index.ts`
  - [x] SubTask 3.2: Import start-node and end-node from centralized config

- [x] Task 4: Refactor output nodes to use centralized config

  - [x] SubTask 4.1: Remove inline registration from `src/nodes/output/index.ts`
  - [x] SubTask 4.2: Import http-request node from centralized config

- [x] Task 5: Refactor logic nodes to use centralized config

  - [x] SubTask 5.1: Remove inline registrations from `src/nodes/logic/index.ts`
  - [x] SubTask 5.2: Import logic nodes from centralized config

- [x] Task 6: Verify no duplicate node registrations
  - [x] SubTask 6.1: Run the application to verify all nodes load correctly
  - [x] SubTask 6.2: Check for any registration conflicts

# Task Dependencies

- Task 1 must be completed before Task 2, 3, 4, 5
- Task 2 should be done in parallel with Task 3, 4, 5 (they are independent)
- Task 6 depends on completion of all previous tasks
