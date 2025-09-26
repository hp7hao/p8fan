
// Enhanced Preact compatibility utilities
import { h, render } from 'preact';

// React compatibility
export const createElement = h;
export const Fragment = ({ children }) => children;

// React Router compatibility
export const useNavigate = () => {
  // Enhanced navigation implementation for Preact
  return (path, options = {}) => {
    if (options.replace) {
      window.history.replaceState(null, '', path);
    } else {
      window.history.pushState(null, '', path);
    }
    // Trigger router update
    window.dispatchEvent(new PopStateEvent('popstate'));
  };
};

export const useParams = () => {
  // Enhanced params implementation for Preact
  const path = window.location.pathname;
  const params = {};
  
  // Simple parameter extraction (can be enhanced)
  const pathParts = path.split('/');
  // Add your parameter extraction logic here
  
  return params;
};

export const useLocation = () => {
  return {
    pathname: window.location.pathname,
    search: window.location.search,
    hash: window.location.hash
  };
};

// Additional React compatibility
export const useState = (initial) => {
  const [state, setState] = useState(initial);
  return [state, setState];
};

export const useEffect = (effect, deps) => {
  useEffect(effect, deps);
};

export const useCallback = (callback, deps) => {
  return useCallback(callback, deps);
};

export const useMemo = (factory, deps) => {
  return useMemo(factory, deps);
};

// Export Preact's render function for compatibility
export { render };
