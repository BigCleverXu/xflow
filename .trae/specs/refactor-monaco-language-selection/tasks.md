# Tasks

- [x] Task 1: Remove language dropdown from EditorToolbar.vue
  - [x] SubTask 1.1: Remove the `language` prop from EditorToolbar props interface
  - [x] SubTask 1.2: Remove the `language-change` event from EditorToolbar emits
  - [x] SubTask 1.3: Remove the `Select` component and related imports for language selection
  - [x] SubTask 1.4: Remove the `handleLanguageChange` function
  - [x] SubTask 1.5: Remove the language dropdown template section from the toolbar

- [x] Task 2: Update MonacoEditor.vue to remove language-change event handling
  - [x] SubTask 2.1: Remove the `@language-change` event binding from EditorToolbar component
  - [x] SubTask 2.2: Remove the `handleLanguageChange` function that delegates to `setLanguage`
  - [x] SubTask 2.3: Remove the `currentLanguage` prop passed to EditorToolbar

- [x] Task 3: Clean up types.ts
  - [x] SubTask 3.1: Remove the `LANGUAGE_OPTIONS` constant export
  - [x] SubTask 3.2: Update `ToolbarProps` interface to remove `language` property
  - [x] SubTask 3.3: Update `ToolbarEmits` interface to remove `language-change` event

- [x] Task 4: Verify programmatic language setting still works
  - [x] SubTask 4.1: Verify the `language` prop watch updates the editor correctly
  - [x] SubTask 4.2: Verify the `setLanguage()` exposed method works correctly
  - [x] SubTask 4.3: Verify the `language-change` emit from MonacoEditor still fires when language changes programmatically

# Task Dependencies
- Task 2 depends on Task 1 (MonacoEditor needs updated EditorToolbar interface)
- Task 3 depends on Task 1 and Task 2 (types should reflect final component interfaces)
- Task 4 depends on Task 1, Task 2, and Task 3 (verification after all changes)
