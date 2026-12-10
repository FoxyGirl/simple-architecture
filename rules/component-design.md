# Component Design Rules (Scope: `web/**/*.tsx`, `web/**/use*.ts`)

## 1. Props Minimization

- Pass only the data and callbacks a component actually needs.
- Prefer primitive props over entire objects, entities, or collections when only a subset of their properties is required.
- Keep component interfaces small, explicit, and focused.
- Avoid passing unrelated state or implementation details through component layers.
- Avoid unnecessary prop drilling when a more appropriate state access mechanism is available.
- Do not pass entire store objects or slices as component props.

## 2. Direct Store Access

- Prefer accessing application state directly from the relevant store inside nested components instead of passing the same state through multiple component layers.
- Subscribe only to the specific state properties required by the component.
- Use appropriately scoped selectors to avoid unnecessary re-renders caused by unrelated store updates.
- Avoid subscribing to entire store slices when only a small portion of the state is needed.
- Keep store subscriptions close to the components that consume the data.
- Do not introduce business store dependencies into reusable UI-kit components.
- Do not use store subscriptions as a replacement for props when the data is local to the parent or is explicitly part of the child component's public interface.

## 3. Component Responsibilities

- Components should depend only on the data and state they actually need.
- Keep reusable presentational components independent of application-specific business logic.
- Prefer local state and focused store subscriptions over unnecessarily propagating state through the component tree.
- Avoid introducing additional component dependencies or abstractions solely to reduce the number of props.

## 4. Architectural Guidelines

- Maintain clear component boundaries and separation of concerns.
- Do not sacrifice readability, maintainability, or testability for fewer props or fewer re-renders.
- Prefer explicit dependencies over hidden dependencies whenever they improve component reusability and testability.
- Components should remain predictable and easy to understand independently.
