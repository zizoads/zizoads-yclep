// This file acts as a safeguard against module resolution errors.
// It ensures that any import targeting the root-level 'PublicHeader'
// correctly resolves to the actual component located in the 'components' directory.
export { default } from './components/PublicHeader';
