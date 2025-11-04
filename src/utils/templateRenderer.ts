import nunjucks from 'nunjucks';

/**
 * Renders a Jinja2/Nunjucks template with the provided data
 */
export function renderTemplate(template: string, data: Record<string, unknown>): { result: string; error: string | null } {
  try {
    // Configure nunjucks
    const env = new nunjucks.Environment(null, {
      autoescape: false,
      trimBlocks: true,
      lstripBlocks: true,
    });

    // Render the template
    const result = env.renderString(template, data);

    return {
      result,
      error: null,
    };
  } catch (error) {
    return {
      result: '',
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

/**
 * Validates a template without rendering it
 */
export function validateTemplate(template: string): { valid: boolean; error: string | null } {
  try {
    const env = new nunjucks.Environment(null, {
      autoescape: false,
    });

    // Try to compile the template
    env.renderString(template, {});

    return {
      valid: true,
      error: null,
    };
  } catch (error) {
    return {
      valid: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}
