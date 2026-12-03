import AgentToolError from '@wexample/symfony-loader/js/Class/AgentToolError';

// What an agent reads of a field holding code — a template, an expression —
// without its text: a long one would weigh on every reading of the page, and
// `get` tells it whole when it is wanted.
export function agentCodeSize(text: string): Record<string, number> {
  return { lines: text === '' ? 0 : text.split('\n').length, chars: text.length };
}

// A passage of the text replaced by another, as an agent edits a long one
// without writing it whole again: the passage found exactly once, or an error
// saying how many times it was.
export function agentCodeReplaced(text: string, find: unknown, replacement: unknown): string {
  if (typeof find !== 'string' || find === '') {
    throw new AgentToolError('find_required');
  }

  const count = text.split(find).length - 1;

  if (count === 0) {
    throw new AgentToolError('not_found', { find });
  }

  if (count > 1) {
    throw new AgentToolError('found_several', { find, count });
  }

  return text.replace(find, () => String(replacement ?? ''));
}
