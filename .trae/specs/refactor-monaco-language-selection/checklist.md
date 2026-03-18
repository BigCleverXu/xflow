# Checklist

## EditorToolbar Changes
- [x] EditorToolbar.vue no longer has `language` prop in its interface
- [x] EditorToolbar.vue no longer emits `language-change` event
- [x] EditorToolbar.vue no longer imports or uses Select components for language selection
- [x] EditorToolbar.vue template no longer contains language dropdown UI elements
- [x] EditorToolbar.vue still has all other toolbar functionality (format, undo, redo, maximize, font size)

## MonacoEditor Changes
- [x] MonacoEditor.vue no longer passes `language` prop to EditorToolbar
- [x] MonacoEditor.vue no longer binds `@language-change` event to EditorToolbar
- [x] MonacoEditor.vue still accepts `language` prop for programmatic configuration
- [x] MonacoEditor.vue still exposes `setLanguage()` method for programmatic language changes
- [x] MonacoEditor.vue still emits `language-change` event when language changes programmatically

## Types Cleanup
- [x] types.ts no longer exports `LANGUAGE_OPTIONS` constant
- [x] types.ts `ToolbarProps` interface does not include `language` property
- [x] types.ts `ToolbarEmits` interface does not include `language-change` event

## Functional Verification
- [x] Editor language can be set via the `language` prop
- [x] Editor language can be changed via the `setLanguage()` exposed method
- [x] Editor language is correctly derived from `fieldKey` when applicable
- [x] No TypeScript errors after changes
- [x] No lint errors after changes
