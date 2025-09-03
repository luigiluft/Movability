import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export const TidioWidgetController = () => {
  const location = useLocation();

  useEffect(() => {
    const isAdminPage = location.pathname.startsWith('/admin');
    
    // Esconder/mostrar o widget do Tidio baseado na rota
    const tidioWidget = document.querySelector('[data-tidio-id]') || 
                        document.querySelector('#tidio-chat') ||
                        document.querySelector('.tidio-widget');
    
    if (tidioWidget) {
      (tidioWidget as HTMLElement).style.display = isAdminPage ? 'none' : 'block';
    }

    // Também esconder via CSS global para cobrir todos os possíveis seletores do Tidio
    const style = document.getElementById('tidio-admin-hide');
    if (isAdminPage) {
      if (!style) {
        const hideStyle = document.createElement('style');
        hideStyle.id = 'tidio-admin-hide';
        hideStyle.textContent = `
          #tidio-chat,
          [data-tidio-id],
          .tidio-widget,
          #tidio-chat-widget,
          .tidio-iframe-widget,
          iframe[src*="tidio"],
          div[id*="tidio"],
          div[class*="tidio"] {
            display: none !important;
            visibility: hidden !important;
            opacity: 0 !important;
          }
        `;
        document.head.appendChild(hideStyle);
      }
    } else {
      if (style) {
        style.remove();
      }
    }
  }, [location.pathname]);

  return null;
};