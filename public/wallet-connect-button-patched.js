/**
 * Patched Wallet Connect Button - Prevents nl-wallet-button redefinition error
 * This wraps the original script and catches the customElements.define error
 */

(function() {
  // Store the original define method
  const originalDefine = window.customElements.define.bind(window.customElements);
  
  // Override customElements.define to catch duplicate registration errors
  window.customElements.define = function(name, constructor, options) {
    try {
      // Check if already defined
      if (window.customElements.get(name)) {
        console.log(`⚠️ Custom element "${name}" already defined, skipping redefinition`);
        return;
      }
      originalDefine(name, constructor, options);
    } catch (error) {
      if (error.name === 'NotSupportedError' && error.message.includes('already been used')) {
        console.warn(`⚠️ Custom element "${name}" already registered, skipping:`, error.message);
      } else {
        throw error;
      }
    }
  };
  
  // Now load the original script
  const script = document.createElement('script');
  script.src = 'https://cdn.jsdelivr.net/gh/kvk-innovatie/wallet-connect-button-vanillajs@v1.0.14/wallet-connect-button.js';
  script.async = false; // Load synchronously to maintain the wrapper
  script.onload = function() {
    console.log('✅ Patched wallet-connect-button script loaded successfully');
    // Restore original define after script loads
    window.customElements.define = originalDefine;
  };
  script.onerror = function(error) {
    console.error('❌ Failed to load wallet-connect-button script:', error);
    // Restore original define even on error
    window.customElements.define = originalDefine;
  };
  document.head.appendChild(script);
})();


