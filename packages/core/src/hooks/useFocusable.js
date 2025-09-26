import { useEffect, useRef, useCallback } from 'react';
import { useGamepadNavigationContext } from '../contexts/GamepadNavigationContext';

export const useFocusable = (section = 'main', options = {}) => {
  const {
    registerFocusableElements,
    switchSection,
    navigationState,
    currentSection,
    isConnected
  } = useGamepadNavigationContext();
  
  const elementRef = useRef(null);
  const isRegistered = useRef(false);
  const { autoFocus = false, tabIndex = 0 } = options;

  // Register this element as focusable
  const register = useCallback(() => {
    // Only register if gamepad is connected
    if (!isConnected) return;
    
    if (elementRef.current && !isRegistered.current) {
      // Get all focusable elements in the current section
      const focusableElements = Array.from(
        document.querySelectorAll(`[data-gamepad-focusable][data-section="${section}"]`)
      ).filter(el => el !== elementRef.current);
      
      // Add this element to the list
      focusableElements.push(elementRef.current);
      
      // Register with the navigation system
      registerFocusableElements(section, focusableElements);
      isRegistered.current = true;
    }
  }, [section, registerFocusableElements, isConnected]);

  // Unregister this element
  const unregister = useCallback(() => {
    // Only unregister if gamepad is connected
    if (!isConnected) return;
    
    if (elementRef.current && isRegistered.current) {
      const focusableElements = Array.from(
        document.querySelectorAll(`[data-gamepad-focusable][data-section="${section}"]`)
      ).filter(el => el !== elementRef.current);
      
      registerFocusableElements(section, focusableElements);
      isRegistered.current = false;
    }
  }, [section, registerFocusableElements, isConnected]);

  // Focus this element
  const focus = useCallback(() => {
    // Only focus if gamepad is connected
    if (!isConnected) return;
    
    if (elementRef.current) {
      elementRef.current.focus();
    }
  }, [isConnected]);

  // Handle focus events
  const handleFocus = useCallback(() => {
    // Only add visual feedback if gamepad is connected
    if (!isConnected) return;
    
    if (elementRef.current) {
      elementRef.current.classList.add('gamepad-focused');
    }
  }, [isConnected]);

  const handleBlur = useCallback(() => {
    // Only remove visual feedback if gamepad is connected
    if (!isConnected) return;
    
    if (elementRef.current) {
      elementRef.current.classList.remove('gamepad-focused');
    }
  }, [isConnected]);

  // Set up the element
  useEffect(() => {
    if (elementRef.current) {
      // Only add gamepad-specific attributes and event listeners if gamepad is connected
      if (isConnected) {
        // Add necessary attributes
        elementRef.current.setAttribute('data-gamepad-focusable', 'true');
        elementRef.current.setAttribute('data-section', section);
        elementRef.current.setAttribute('tabindex', tabIndex);
        
        // Add event listeners
        elementRef.current.addEventListener('focus', handleFocus);
        elementRef.current.addEventListener('blur', handleBlur);
        
        // Register if this is the current section
        if (section === currentSection) {
          register();
        }
        
        // Auto-focus if requested
        if (autoFocus && section === currentSection) {
          setTimeout(() => {
            focus();
          }, 100);
        }
      }

      return () => {
        if (elementRef.current && isConnected) {
          elementRef.current.removeEventListener('focus', handleFocus);
          elementRef.current.removeEventListener('blur', handleBlur);
          unregister();
        }
      };
    }
  }, [section, currentSection, tabIndex, autoFocus, register, unregister, focus, handleFocus, handleBlur, isConnected]);

  // Re-register when section changes or gamepad connection status changes
  useEffect(() => {
    if (isConnected && section === currentSection) {
      register();
    } else {
      unregister();
    }
  }, [section, currentSection, register, unregister, isConnected]);

  return {
    ref: elementRef,
    focus,
    register,
    unregister,
    isRegistered: isRegistered.current,
    isGamepadConnected: isConnected
  };
}; 