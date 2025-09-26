import { useEffect, useRef, useCallback } from 'react';
import { useGamepadNavigationContext } from '../contexts/GamepadNavigationContext';
import { getComponentConfig, getActionForButton } from '../config/gamepadConfig';

/**
 * Hook for components to easily integrate with the centralized gamepad navigation system
 * @param {string} componentName - Name of the component (must match config)
 * @param {Object} options - Configuration options
 * @param {string} options.section - Navigation section name
 * @param {Array} options.focusableElements - Array of focusable element refs
 * @param {Object} options.actions - Custom action handlers
 * @param {boolean} options.autoFocus - Whether to auto-focus first element
 * @param {Function} options.onFocusChange - Callback when focus changes
 * @param {Function} options.onAction - Callback when action is triggered
 * @param {boolean} options.isActive - Whether this component is currently active (for priority system)
 */
export const useGamepadComponent = (componentName, options = {}) => {
  const {
    registerFocusableElements,
    switchSection,
    currentSection,
    config,
    addActiveComponent,
    removeActiveComponent
  } = useGamepadNavigationContext();

  const {
    section,
    focusableElements = [],
    actions = {},
    autoFocus = false,
    onFocusChange,
    onAction,
    isActive = true
  } = options;

  const componentConfig = getComponentConfig(componentName);
  const sectionName = section || componentConfig?.section || 'main';
  const elementRefs = useRef([]);
  const actionHandlers = useRef(actions);

  // Update action handlers when actions change
  useEffect(() => {
    actionHandlers.current = actions;
  }, [actions]);

  // Register/unregister component with active components system
  useEffect(() => {
    if (isActive) {
      addActiveComponent(componentName);
    } else {
      removeActiveComponent(componentName);
    }

    return () => {
      removeActiveComponent(componentName);
    };
  }, [componentName, isActive, addActiveComponent, removeActiveComponent]);

  // Register focusable elements with the navigation system
  useEffect(() => {
    if (focusableElements.length > 0) {
      elementRefs.current = focusableElements;
      registerFocusableElements(sectionName, focusableElements);
      
      // Auto-focus first element if requested
      if (autoFocus && focusableElements.length > 0) {
        const firstElement = focusableElements[0];
        if (firstElement && firstElement.focus) {
          setTimeout(() => firstElement.focus(), 0);
        }
      }
    }
  }, [focusableElements, sectionName, registerFocusableElements, autoFocus]);

  // Switch to this component's section when it becomes active
  useEffect(() => {
    if (currentSection === sectionName && focusableElements.length > 0) {
      switchSection(sectionName, focusableElements);
    }
  }, [currentSection, sectionName, focusableElements, switchSection]);

  // Handle component-specific gamepad button events
  const handleComponentButtonPress = useCallback((event) => {
    const { componentName: eventComponentName, action, buttonName } = event.detail;
    
    // Only handle events for this component
    if (eventComponentName !== componentName) return;
    
    console.log(`🎮 ${componentName} received ${buttonName} -> ${action}`);
    
    // Check if this action is handled by this component
    const componentActions = componentConfig?.actions || {};
    const customActions = actionHandlers.current;
    
    // Check component-specific actions first
    if (componentActions[action]) {
      const handlerName = componentActions[action];
      if (customActions[handlerName]) {
        customActions[handlerName](event);
        return;
      }
    }
    
    // Check custom actions
    if (customActions[action]) {
      customActions[action](event);
      return;
    }
    
    // Check global actions
    if (onAction) {
      onAction(action, event);
    }
  }, [componentName, componentConfig, onAction]);

  // Handle global gamepad button events (fallback)
  const handleButtonPress = useCallback((event) => {
    const { action, gamepadIndex } = event.detail;
    
    // Check if this action is handled by this component
    const componentActions = componentConfig?.actions || {};
    const customActions = actionHandlers.current;
    
    // Check component-specific actions first
    if (componentActions[action]) {
      const handlerName = componentActions[action];
      if (customActions[handlerName]) {
        customActions[handlerName](event);
        return;
      }
    }
    
    // Check custom actions
    if (customActions[action]) {
      customActions[action](event);
      return;
    }
    
    // Check global actions
    if (onAction) {
      onAction(action, event);
    }
  }, [componentConfig, onAction]);

  // Handle navigation events
  const handleNavigation = useCallback((event) => {
    const { direction } = event.detail;
    
    // Check if this component has custom navigation handlers
    const customActions = actionHandlers.current;
    const navigationAction = customActions[direction];
    
    if (navigationAction) {
      navigationAction(event);
      return;
    }
    
    // Default navigation behavior
    if (onFocusChange) {
      onFocusChange(direction, event);
    }
  }, [onFocusChange]);

  // Handle component-specific navigation events
  const handleComponentNavigation = useCallback((event) => {
    const { componentName: eventComponentName, direction } = event.detail;
    
    // Only handle events for this component
    if (eventComponentName !== componentName) return;
    
    console.log(`🎮 ${componentName} received navigation: ${direction}`);
    
    // Check if this component has custom navigation handlers
    const customActions = actionHandlers.current;
    const navigationAction = customActions[direction];
    
    if (navigationAction) {
      navigationAction(event);
      return;
    }
    
    // Default navigation behavior
    if (onFocusChange) {
      onFocusChange(direction, event);
    }
  }, [componentName, onFocusChange]);

  // Handle component-specific axis events
  const handleComponentAxis = useCallback((event) => {
    const { componentName: eventComponentName, action, axisName, value } = event.detail;
    
    // Only handle events for this component
    if (eventComponentName !== componentName) return;
    
    console.log(`🎮 ${componentName} received axis ${axisName} -> ${action}, value: ${value}`);
    
    // Check if this action is handled by this component
    const componentActions = componentConfig?.actions || {};
    const customActions = actionHandlers.current;
    
    // Check component-specific actions first
    if (componentActions[action]) {
      const handlerName = componentActions[action];
      if (customActions[handlerName]) {
        customActions[handlerName](event);
        return;
      }
    }
    
    // Check custom actions
    if (customActions[action]) {
      customActions[action](event);
      return;
    }
    
    // Check global actions
    if (onAction) {
      onAction(action, event);
    }
  }, [componentName, componentConfig, onAction]);

  // Set up event listeners
  useEffect(() => {
    // Listen for component-specific button presses (priority system)
    window.addEventListener('gamepadComponentButtonPress', handleComponentButtonPress);
    
    // Listen for component-specific navigation events
    window.addEventListener('gamepadComponentNavigation', handleComponentNavigation);
    
    // Listen for component-specific axis events
    window.addEventListener('gamepadComponentAxis', handleComponentAxis);
    
    // Listen for global button presses (fallback)
    window.addEventListener('gamepadButtonPress', handleButtonPress);
    
    // Listen for navigation events
    window.addEventListener('gamepadNavigation', handleNavigation);
    
    return () => {
      window.removeEventListener('gamepadComponentButtonPress', handleComponentButtonPress);
      window.removeEventListener('gamepadComponentNavigation', handleComponentNavigation);
      window.removeEventListener('gamepadComponentAxis', handleComponentAxis);
      window.removeEventListener('gamepadButtonPress', handleButtonPress);
      window.removeEventListener('gamepadNavigation', handleNavigation);
    };
  }, [handleComponentButtonPress, handleComponentNavigation, handleComponentAxis, handleButtonPress, handleNavigation]);

  // Memoize the registerElements function to prevent infinite loops
  const registerElements = useCallback((elements) => {
    elementRefs.current = elements;
    registerFocusableElements(sectionName, elements);
  }, [sectionName, registerFocusableElements]);

  // Return component-specific utilities
  return {
    // Component state
    isActive: currentSection === sectionName,
    sectionName,
    config: componentConfig,
    
    // Navigation utilities
    switchToSection: () => switchSection(sectionName, focusableElements),
    registerElements,
    
    // Action utilities
    triggerAction: (action, data = {}) => {
      const event = new CustomEvent('gamepadComponentButtonPress', {
        detail: { componentName, action, ...data }
      });
      handleComponentButtonPress(event);
    },
    
    // Focus utilities
    focusElement: (index) => {
      if (focusableElements[index] && focusableElements[index].focus) {
        focusableElements[index].focus();
      }
    },
    
    // Configuration utilities
    getButtonForAction: (action) => {
      const buttonName = componentConfig?.actions?.[action];
      return buttonName ? config.buttons[buttonName] : null;
    },
    
    getActionForButton: (buttonIndex) => {
      return getActionForButton(buttonIndex);
    }
  };
}; 