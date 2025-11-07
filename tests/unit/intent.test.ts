import { parseIntent } from '@/app/lib/intent';

describe('parseIntent', () => {
  it('parses add task', () => {
    const i = parseIntent('add task buy milk');
    expect(i.kind).toBe('add_task');
    if (i.kind === 'add_task') expect(i.title).toBe('buy milk');
  });

  it('parses complete task', () => {
    const i = parseIntent('complete task');
    expect(i.kind).toBe('complete_task');
  });

  it('parses recall', () => {
    const i = parseIntent('recall when was she born');
    expect(i.kind).toBe('recall');
  });
});


