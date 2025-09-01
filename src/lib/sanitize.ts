import DOMPurify from 'dompurify';

/**
 * Sanitizes HTML content to prevent XSS attacks
 * @param html - Raw HTML string to sanitize
 * @returns Sanitized HTML string safe for rendering
 */
export const sanitizeHtml = (html: string): string => {
  return DOMPurify.sanitize(html, {
    // Allow common safe tags and attributes
    ALLOWED_TAGS: [
      'p', 'br', 'strong', 'em', 'u', 'a', 'ul', 'ol', 'li', 
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'div', 'span'
    ],
    ALLOWED_ATTR: ['href', 'title', 'target', 'rel', 'class'],
    // Forbid dangerous attributes
    FORBID_ATTR: ['onclick', 'onerror', 'onload']
  });
};

/**
 * Creates a safe HTML object for React's dangerouslySetInnerHTML
 * @param html - Raw HTML string to sanitize
 * @returns Object with __html property containing sanitized HTML
 */
export const createSafeHtml = (html: string) => ({
  __html: sanitizeHtml(html)
});

/**
 * Sanitizes text content to prevent script injection
 * @param text - Raw text to sanitize
 * @returns Sanitized plain text
 */
export const sanitizeText = (text: string): string => {
  return DOMPurify.sanitize(text, { ALLOWED_TAGS: [] });
};