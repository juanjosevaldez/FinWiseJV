import { describe, expect, it } from 'vitest';
import { CREDITS, PROJECT_DESCRIPTION } from './Credits';

describe('creator credits', () => {
  it('names the creator, program, course and copyright', () => {
    expect(CREDITS.creator).toBe('Juan Jose Valdez Lopez');
    expect(`${CREDITS.school} — ${CREDITS.program}`).toBe("Florida Atlantic University — Master's in Business Analytics");
    expect(CREDITS.copyright).toBe('© 2026 FinWise');
    expect(PROJECT_DESCRIPTION).toContain('Business Innovation with AI');
    expect(PROJECT_DESCRIPTION).toContain('educational personal finance project');
  });
});
