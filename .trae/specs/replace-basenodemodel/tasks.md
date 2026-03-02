# Tasks

- [x] Task 1: Move style types from BaseNodeModel.ts to BaseHtmlNodeModel.ts
  - [x] SubTask 1.1: Move `NodeStyleCategory` type to BaseHtmlNodeModel.ts
  - [x] SubTask 1.2: Move `NodeStyleConfigItem` interface to BaseHtmlNodeModel.ts
  - [x] SubTask 1.3: Move `NodeStyleConfig` constant to BaseHtmlNodeModel.ts
  - [x] SubTask 1.4: Move `getNodeStyleByCategory` function to BaseHtmlNodeModel.ts
  - [x] SubTask 1.5: Remove import from BaseNodeModel in BaseHtmlNodeModel.ts

- [x] Task 2: Update type definitions and imports
  - [x] SubTask 2.1: Update `types.ts` to import and use `BaseHtmlNodeModel` instead of `BaseNodeModel`
  - [x] SubTask 2.2: Update `registry.ts` to import from `BaseHtmlNodeModel` instead of `BaseNodeModel`
  - [x] SubTask 2.3: Update `BaseNodeView.ts` to import style types from `BaseHtmlNodeModel`

- [x] Task 3: Update module exports
  - [x] SubTask 3.1: Remove `export * from './BaseNodeModel'` from `base/index.ts`
  - [x] SubTask 3.2: Remove `export * from './base/BaseNodeModel'` from `nodes/index.ts`

- [x] Task 4: Delete BaseNodeModel.ts file

- [x] Task 5: Update tests
  - [x] SubTask 5.1: Update `BaseNodeModel.test.ts` to test `BaseHtmlNodeModel` instead
  - [x] SubTask 5.2: Update `PortManagement.test.ts` mock to use `HtmlNodeModel` instead of `RectNodeModel`
  - [x] SubTask 5.3: Update `PortManagement.test.ts` to import and use `BaseHtmlNodeModel`

- [x] Task 6: Verify build and tests
  - [x] SubTask 6.1: Run `pnpm run lint` to check for errors
  - [x] SubTask 6.2: Run `pnpm run build` to verify compilation
  - [x] SubTask 6.3: Run `pnpm run test` to verify all tests pass

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
- [Task 4] depends on [Task 3]
- [Task 5] depends on [Task 4]
- [Task 6] depends on [Task 5]
