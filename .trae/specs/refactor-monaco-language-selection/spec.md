# Monaco Editor Language Selection Refactoring Spec

## Why
The current Monaco Editor component includes a dropdown UI for users to manually select the editor language. This creates an unnecessary UI element when the language should be determined programmatically based on the context (e.g., node type, field key). Removing the dropdown simplifies the UI and enforces a cleaner, more predictable language configuration pattern.

## What Changes
- Remove the language selection dropdown from `EditorToolbar.vue`
- Remove the `language-change` event from `EditorToolbar.vue` component
- Remove the `LANGUAGE_OPTIONS` constant from `types.ts` (no longer needed)
- Remove the `language` prop and related event handling from `EditorToolbar.vue`
- Update `MonacoEditor.vue` to remove the `handleLanguageChange` handler and related event binding to the toolbar
- Ensure language is set exclusively through the `language` prop and `setLanguage()` exposed method

## Impact
- Affected specs: Monaco Editor component API
- Affected code:
  - `d:\self\test-node-red\src\components\ui\monaco-editor\EditorToolbar.vue`
  - `d:\self\test-node-red\src\components\ui\monaco-editor\MonacoEditor.vue`
  - `d:\self\test-node-red\src\components\ui\monaco-editor\types.ts`

## ADDED Requirements

### Requirement: Programmatic Language Configuration
The system SHALL provide language configuration exclusively through programmatic input parameters.

#### Scenario: Language set via prop
- **WHEN** a parent component passes a `language` prop to `MonacoEditor`
- **THEN** the editor SHALL apply that language to the editor instance

#### Scenario: Language set via method
- **WHEN** a parent component calls the `setLanguage()` exposed method
- **THEN** the editor SHALL update its language configuration accordingly

#### Scenario: Language derived from field key
- **WHEN** the `fieldKey` prop is provided without an explicit `language` prop
- **THEN** the editor SHALL derive the appropriate language from the field key

## MODIFIED Requirements

### Requirement: EditorToolbar Component Interface
The `EditorToolbar` component SHALL NOT include language selection UI elements.

#### Scenario: Toolbar renders without language dropdown
- **WHEN** the `EditorToolbar` is rendered
- **THEN** no language selection dropdown SHALL be displayed

#### Scenario: Toolbar props without language
- **WHEN** the `EditorToolbar` receives props
- **THEN** it SHALL NOT expect a `language` prop
- **AND** it SHALL NOT emit a `language-change` event

## REMOVED Requirements

### Requirement: Language Selection Dropdown
**Reason**: Language selection should be controlled programmatically, not through user UI interaction.
**Migration**: Parent components should use the `language` prop or `setLanguage()` method to configure the editor language.
