// Centralized Gamepad Configuration
// This file contains all gamepad-related configuration for the application

// Button mappings for different gamepad types
export const GAMEPAD_CONFIG = {
  // Standard button mappings (Xbox-style)
  buttons: {
    A: 0,           // Confirm/Select
    B: 1,           // Cancel/Back
    X: 2,           // Menu/Alternative
    Y: 3,           // Alternative action
    LB: 4,          // Left Bumper
    RB: 5,          // Right Bumper
    LT: 6,          // Left Trigger
    RT: 7,          // Right Trigger
    SELECT: 8,      // Select/Back
    START: 9,       // Start/Menu
    L3: 10,         // Left Stick Press
    R3: 11,         // Right Stick Press
    UP: 12,         // D-pad Up
    DOWN: 13,       // D-pad Down
    LEFT: 14,       // D-pad Left
    RIGHT: 15,      // D-pad Right
    // Additional buttons for gamepads with more than 16 buttons
    HOME: 16,       // Home button (PS4/PS5)
    TOUCHPAD: 17,   // Touchpad button (PS4/PS5)
    MUTE: 18,       // Mute button (PS5)
    // Add more as needed for other gamepad types
  },

  // Alternative button mappings for different gamepad types
  alternativeMappings: {
    // PlayStation-style mapping
    playstation: {
      A: 0,          // Cross
      B: 1,          // Circle
      X: 2,          // Square
      Y: 3,          // Triangle
      LB: 4,         // L1
      RB: 5,         // R1
      LT: 6,         // L2
      RT: 7,         // R2
      SELECT: 8,     // Share
      START: 9,      // Options
      L3: 10,        // L3
      R3: 11,        // R3
      UP: 12,        // D-pad Up
      DOWN: 13,      // D-pad Down
      LEFT: 14,      // D-pad Left
      RIGHT: 15,     // D-pad Right
      HOME: 16,      // PS button
      TOUCHPAD: 17,  // Touchpad
    },
    // Nintendo-style mapping
    nintendo: {
      A: 0,          // B
      B: 1,          // A
      X: 2,          // Y
      Y: 3,          // X
      LB: 4,         // L
      RB: 5,         // R
      LT: 6,         // ZL
      RT: 7,         // ZR
      SELECT: 8,     // Minus
      START: 9,      // Plus
      L3: 10,        // Left Stick
      R3: 11,        // Right Stick
      UP: 12,        // D-pad Up
      DOWN: 13,      // D-pad Down
      LEFT: 14,      // D-pad Left
      RIGHT: 15,     // D-pad Right
      HOME: 16,      // Home
    }
  },

  // Axis mappings
  axes: {
    LEFT_STICK_X: 0,    // Left stick horizontal
    LEFT_STICK_Y: 1,    // Left stick vertical
    RIGHT_STICK_X: 2,   // Right stick horizontal
    RIGHT_STICK_Y: 3,   // Right stick vertical
  },

  // Thresholds for input detection
  thresholds: {
    STICK_DEADZONE: 0.3,    // Minimum stick movement to register
    TRIGGER_DEADZONE: 0.1,  // Minimum trigger press to register
    REPEAT_DELAY: 200,      // Delay before repeating navigation (ms)
    REPEAT_INTERVAL: 100,   // Interval between navigation repeats (ms)
    BUTTON_DEBOUNCE: 100    // Debounce time for button presses (ms)
  },

  // Global actions that work across all components
  globalActions: {
    confirm: 'A',
    cancel: 'B',
    menu: 'X',
    alternative: 'Y',
    back: 'SELECT',
    start: 'START'
  },

  // Component-specific configurations with priority levels
  components: {
    // Global navigation - handles buttons when no overlays/modals are open
    globalNav: {
      section: 'global',
      priority: 100, // Highest priority for global actions
      focusableElements: [],
      actions: {
        'SELECT': 'toggleTopBarDropdown', // Open TopBar dropdown
        'X': 'toggleBottomDrawer'         // Open BottomDrawer
      }
    },

    // TopBar configuration - only active when dropdown is open
    topBar: {
      section: 'topbar',
      priority: 10, // Lower priority - only active when dropdown open
      focusableElements: ['productDropdown', 'menuButton'],
      actions: {
        'A': 'confirmAction',
        'B': 'closeDropdown',
        'SELECT': 'toggleDropdown',
        'UP': 'previousProduct',
        'DOWN': 'nextProduct'
      }
    },

    // BottomDrawer configuration - only active when drawer is open
    bottomDrawer: {
      section: 'bottomdrawer',
      priority: 10, // Lower priority - only active when drawer open
      focusableElements: ['navItems'],
      actions: {
        'A': 'selectItem',
        'B': 'closeDrawer',
        'X': 'toggleDrawer',
        'LEFT': 'left',
        'RIGHT': 'right',
        'UP': 'up',
        'DOWN': 'down'
      }
    },

    // Pico8ExploreView configuration
    pico8Explore: {
      section: 'pico8explore',
      priority: 50, // Medium priority
      focusableElements: ['playButton', 'forumButton'],
      actions: {
        'A': 'confirmAction',
        'B': 'goBack',
        'LEFT': 'previousButton',
        'RIGHT': 'nextButton',
        'RIGHT_STICK_X': 'throwCardX',
        'RIGHT_STICK_Y': 'throwCardY'
      }
    },

    // Pico8GalleryView configuration - grid navigation
    pico8Gallery: {
      section: 'pico8gallery',
      priority: 50, // Medium priority
      focusableElements: ['gameItems'],
      actions: {
        'A': 'confirmAction',
        'B': 'goBack',
        'LEFT': 'previousItem',
        'RIGHT': 'nextItem',
        'UP': 'up',
        'DOWN': 'down'
      }
    },

    // Pico8PublishView configuration - grid navigation
    pico8Publish: {
      section: 'pico8publish',
      priority: 50, // Medium priority
      focusableElements: ['postItems'],
      actions: {
        'A': 'confirmAction',
        'B': 'goBack',
        'LEFT': 'previousItem',
        'RIGHT': 'nextItem',
        'UP': 'up',
        'DOWN': 'down'
      }
    },

    // GameOverlay configuration (HIGH PRIORITY when active)
    gameOverlay: {
      section: 'gameoverlay',
      priority: 0, // Highest priority when overlay is active
      focusableElements: ['closeButton', 'fullscreenButton'],
      actions: {
        'A': 'confirmAction',
        'B': 'closeOverlay',
        'X': 'gameAction1',
        'Y': 'gameAction2',
        'LB': 'gameAction3',
        'RB': 'gameAction4',
        'LT': 'gameAction5',
        'RT': 'gameAction6',
        'UP': 'gameAction7',
        'DOWN': 'gameAction8',
        'LEFT': 'gameAction9',
        'RIGHT': 'gameAction10'
      }
    },

    // Modal configurations (HIGH PRIORITY when active)
    modal: {
      section: 'modal',
      priority: 0, // Highest priority when modal is active
      focusableElements: ['closeButton', 'confirmButton', 'cancelButton'],
      actions: {
        'A': 'confirmAction',
        'B': 'closeModal',
        'X': 'modalAction1',
        'Y': 'modalAction2',
        'UP': 'modalAction3',
        'DOWN': 'modalAction4',
        'LEFT': 'modalAction5',
        'RIGHT': 'modalAction6'
      }
    }
  },

  // Navigation rules for different sections
  navigation: {
    // Main navigation section
    main: {
      defaultFocus: 0,
      wrapAround: true,
      allowStickNavigation: true,
      allowDpadNavigation: true
    },

    // Menu navigation
    menu: {
      defaultFocus: 0,
      wrapAround: true,
      allowStickNavigation: true,
      allowDpadNavigation: true
    },

    // Grid navigation (for game lists, etc.)
    grid: {
      defaultFocus: 0,
      wrapAround: false,
      allowStickNavigation: true,
      allowDpadNavigation: true,
      columns: 3,  // Number of columns in grid
      rows: 2      // Number of rows in grid
    }
  }
};

// Helper functions for navigation
export const getNavigationDirection = (axisIndex, value) => {
  const threshold = GAMEPAD_CONFIG.thresholds.STICK_DEADZONE;
  
  if (Math.abs(value) < threshold) {
    return null;
  }

  switch (axisIndex) {
    case GAMEPAD_CONFIG.axes.LEFT_STICK_X:
      return value > 0 ? 'right' : 'left';
    case GAMEPAD_CONFIG.axes.LEFT_STICK_Y:
      return value > 0 ? 'down' : 'up';
    case GAMEPAD_CONFIG.axes.RIGHT_STICK_X:
      return value > 0 ? 'right' : 'left';
    case GAMEPAD_CONFIG.axes.RIGHT_STICK_Y:
      return value > 0 ? 'down' : 'up';
    default:
      return null;
  }
};

// Check if a button should trigger an action
export const shouldTriggerAction = (buttonIndex, action) => {
  const buttonName = Object.keys(GAMEPAD_CONFIG.buttons).find(
    key => GAMEPAD_CONFIG.buttons[key] === buttonIndex
  );
  
  if (!buttonName) return false;
  
  return GAMEPAD_CONFIG.globalActions[action] === buttonName;
};

// Get component configuration
export const getComponentConfig = (componentName) => {
  return GAMEPAD_CONFIG.components[componentName] || null;
};

// Get navigation configuration for a section
export const getNavigationConfig = (section) => {
  return GAMEPAD_CONFIG.navigation[section] || GAMEPAD_CONFIG.navigation.main;
};

// Check if navigation is allowed for a section
export const isNavigationAllowed = (section, inputType) => {
  const config = getNavigationConfig(section);
  
  switch (inputType) {
    case 'stick':
      return config.allowStickNavigation;
    case 'dpad':
      return config.allowDpadNavigation;
    default:
      return true;
  }
};

// Get button mapping for a specific action
export const getButtonForAction = (action) => {
  const buttonName = GAMEPAD_CONFIG.globalActions[action];
  return buttonName ? GAMEPAD_CONFIG.buttons[buttonName] : null;
};

// Get action for a specific button
export const getActionForButton = (buttonIndex) => {
  const buttonName = Object.keys(GAMEPAD_CONFIG.buttons).find(
    key => GAMEPAD_CONFIG.buttons[key] === buttonIndex
  );
  
  if (!buttonName) return null;
  
  return Object.keys(GAMEPAD_CONFIG.globalActions).find(
    action => GAMEPAD_CONFIG.globalActions[action] === buttonName
  );
};

// Get component with highest priority that handles a specific button
export const getHighestPriorityComponentForButton = (buttonName, activeComponents = []) => {
  const components = Object.entries(GAMEPAD_CONFIG.components);
  
  // Filter components that are active and handle this button
  const activeHandlers = components
    .filter(([name, config]) => {
      // Check if component handles this button
      const handlesButton = config.actions && config.actions[buttonName];
      if (!handlesButton) return false;
      
      // Special handling for different component types
      switch (name) {
        case 'topBar':
          // TopBar is only active when dropdown is open
          return activeComponents.includes('topBarDropdownOpen');
        case 'bottomDrawer':
          // BottomDrawer is only active when drawer is open
          return activeComponents.includes('bottomDrawerOpen');
        case 'globalNav':
          // GlobalNav is only active when no overlays/modals are open
          const hasOverlay = activeComponents.includes('gameOverlay') || activeComponents.includes('modal');
          const hasOpenComponent = activeComponents.includes('topBarDropdownOpen') || activeComponents.includes('bottomDrawerOpen');
          return !hasOverlay && !hasOpenComponent;
        case 'gameOverlay':
          // GameOverlay is only active when visible
          return activeComponents.includes('gameOverlay');
        case 'modal':
          // Modal is only active when visible
          return activeComponents.includes('modal');
        case 'pico8Gallery':
          // Pico8Gallery is always active when component is mounted
          return activeComponents.includes('pico8Gallery');
        case 'pico8Publish':
          // Pico8Publish is always active when component is mounted
          return activeComponents.includes('pico8Publish');
        default:
          // Other components are only active if they're in the activeComponents array
          return activeComponents.includes(name);
      }
    })
    .map(([name, config]) => ({
      name,
      config,
      priority: config.priority || 999 // Default to low priority
    }))
    .sort((a, b) => a.priority - b.priority); // Sort by priority (lower = higher priority)
  
  return activeHandlers.length > 0 ? activeHandlers[0] : null;
}; 