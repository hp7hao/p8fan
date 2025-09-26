# Gamepad Navigation System

This document explains how to use the gamepad navigation system in the ManXiangSu web application.

## Overview

The gamepad navigation system allows users to navigate the UI using a gamepad controller. It provides:

- Automatic gamepad detection and connection management
- Focus management for UI elements
- Visual feedback for focused elements
- Button mapping for common actions
- Section-based navigation

## Installation

The system is already integrated into the core package. Make sure you have the `react-gamepads` dependency installed:

```bash
npm install react-gamepads
```

## Basic Setup

### 1. Wrap your app with the GamepadNavigationProvider

```jsx
import { GamepadNavigationProvider } from '@manxiangsu/core';

function App() {
  return (
    <GamepadNavigationProvider>
      {/* Your app content */}
    </GamepadNavigationProvider>
  );
}
```

### 2. Add the GamepadHints component

```jsx
import { GamepadHints } from '@manxiangsu/core';

function App() {
  return (
    <div>
      {/* Your app content */}
      <GamepadHints section="main" showHints={true} />
    </div>
  );
}
```

## Making Elements Focusable

### Using the useFocusable Hook

The easiest way to make an element focusable is to use the `useFocusable` hook:

```jsx
import { useFocusable } from '@manxiangsu/core';

function MyButton() {
  const buttonRef = useFocusable('main', { autoFocus: false });
  
  return (
    <button ref={buttonRef.ref} onClick={handleClick}>
      Click me
    </button>
  );
}
```

### Options

The `useFocusable` hook accepts these options:

- `section` (string): The navigation section this element belongs to (default: 'main')
- `autoFocus` (boolean): Whether to auto-focus this element when the section becomes active (default: false)
- `tabIndex` (number): The tabindex value for the element (default: 0)

## Navigation Sections

You can organize your UI into different navigation sections. Each section has its own set of focusable elements:

```jsx
import { useGamepadNavigationContext } from '@manxiangsu/core';

function MyComponent() {
  const { switchSection } = useGamepadNavigationContext();
  
  const handleOpenMenu = () => {
    // Switch to menu section
    switchSection('menu', [menuButton1, menuButton2, menuButton3]);
  };
  
  return (
    <div>
      <button ref={button1Ref.ref}>Main Button</button>
      <button onClick={handleOpenMenu}>Open Menu</button>
    </div>
  );
}
```

## Button Mappings

The system maps gamepad buttons to actions:

| Button | Action | Description |
|--------|--------|-------------|
| A | Confirm | Select/click the focused element |
| B | Cancel | Go back/close |
| X | Menu | Open menu or perform menu action |
| Y | Alternative | Alternative action |
| LB/RB | Previous/Next | Navigate between sections |
| D-Pad/Left Stick | Navigate | Move between focusable elements |
| SELECT | Menu | Alternative menu action |
| START | Pause | Pause/resume action |

## Visual Feedback

Focused elements automatically get visual feedback:

- Green outline
- Box shadow
- Scale transform (for cards)
- Background color change (for buttons)

The styles are defined in `packages/core/src/styles/gamepad-navigation.css`.

## Event Handling

The system emits custom events that you can listen to:

```jsx
useEffect(() => {
  const handleGamepadBack = (event) => {
    console.log('Gamepad back pressed in section:', event.detail.section);
    // Handle back action
  };
  
  const handleGamepadMenu = (event) => {
    console.log('Gamepad menu pressed in section:', event.detail.section);
    // Handle menu action
  };
  
  window.addEventListener('gamepadGlobalBack', handleGamepadBack);
  window.addEventListener('gamepadGlobalMenu', handleGamepadMenu);
  
  return () => {
    window.removeEventListener('gamepadGlobalBack', handleGamepadBack);
    window.removeEventListener('gamepadGlobalMenu', handleGamepadMenu);
  };
}, []);
```

## Configuration

You can customize the navigation behavior by modifying the `NAVIGATION_CONFIG` in `useGamepadNavigation.js`:

```javascript
const NAVIGATION_CONFIG = {
  buttons: {
    A: 0,           // Confirm/Select
    B: 1,           // Cancel/Back
    // ... more button mappings
  },
  axes: {
    LEFT_STICK_X: 0,    // Horizontal navigation
    LEFT_STICK_Y: 1,    // Vertical navigation
    // ... more axis mappings
  },
  thresholds: {
    STICK_DEADZONE: 0.3,    // Minimum stick movement
    REPEAT_DELAY: 200,      // Delay before repeating
    REPEAT_INTERVAL: 100,   // Interval between repeats
  }
};
```

## Example Usage

See `GamepadNavigationExample.jsx` for a complete example of how to use the system.

## Best Practices

1. **Organize by sections**: Group related elements into navigation sections
2. **Provide visual feedback**: Make sure focused elements are clearly visible
3. **Handle edge cases**: Consider what happens when no elements are focusable
4. **Test with different controllers**: Different gamepads may have different button mappings
5. **Accessibility**: The system works alongside keyboard navigation

## Troubleshooting

### Gamepad not detected
- Make sure the gamepad is connected before the page loads
- Try pressing any button on the gamepad to activate it
- Check browser compatibility (most modern browsers support Gamepad API)

### Navigation not working
- Ensure elements are properly registered with `useFocusable`
- Check that the correct section is active
- Verify that elements have the correct `data-gamepad-focusable` attributes

### Visual feedback missing
- Make sure the gamepad navigation CSS is loaded
- Check that elements have the correct CSS classes
- Verify that the focus styles are not being overridden

## Browser Support

The gamepad navigation system requires the Gamepad API, which is supported in:

- Chrome 21+
- Firefox 29+
- Safari 10.1+
- Edge 12+

For older browsers, the system gracefully degrades and only shows the connection status. 