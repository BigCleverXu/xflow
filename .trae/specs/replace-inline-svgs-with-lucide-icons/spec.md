# Replace Inline SVGs with Lucide Icons Spec

## Why
The codebase has inline SVG elements hardcoded directly in Vue components, which reduces code consistency and maintainability. All icons should use the centralized lucide-vue-next library for visual consistency and easier theming.

## What Changes
- Replace inline SVG in `BodyParamsEditor.vue` with Lucide's `Link` icon
- Replace inline SVG in `LogItem.vue` with Lucide's `ChevronRight` icon
- Update `project.md` to document the icon usage rule requiring lucide-vue-next exclusively

## Impact
- Affected components: BodyParamsEditor.vue, LogItem.vue
- No breaking changes to functionality

## ADDED Requirements
### Requirement: Icon Usage Standard
The frontend application SHALL use lucide-vue-next icon components exclusively for all icon rendering. Direct SVG rendering is prohibited.

#### Scenario: Using an icon in a Vue component
- **WHEN** a component needs to display an icon
- **THEN** use the corresponding lucide-vue-next component (e.g., `<Trash2 />`, `<Plus />`)
- **AND** import it from 'lucide-vue-next'

#### Scenario: Reference icon for upstream node connection
- **WHEN** displaying an upstream node reference indicator
- **THEN** use `<Link class="..." />` from lucide-vue-next
- **AND NOT** write inline SVG code

#### Scenario: Expand/collapse chevron
- **WHEN** displaying an expandable item indicator
- **THEN** use `<ChevronRight class="..." />` from lucide-vue-next
- **AND NOT** write inline SVG code

## MODIFIED Requirements
### Requirement: Documentation Update
Update `project.md` to include:
- Icon library reference: lucide-vue-next
- Documentation link: https://lucide.dev/
- Rule: All icons must use lucide-vue-next, no direct SVG
