import { afterEach, describe, expect, it, vi } from 'vitest';
import { createHandler, readMessage } from '../supabase/functions/_shared/messageEmail';

const contact = { name: 'Maya Lopez', email: 'maya@example.com', subject: 'Interview tips', message: 'Hi,\nhow do I prepare?' };
const settings = { apiKey: 're_test', to: 'owner@example.com' };
const post = (body: unknown, ip = '1.1.1.1') =>
  new Request('https://x.test/send-message', { method: 'POST', headers: { 'x-forwarded-for': ip }, body: typeof body === 'string' ? body : JSON.stringify(body) });
const resend = (status = 200) => vi.fn(async (_url: string | URL | Request, _init?: RequestInit) => new Response('{"message":"maya@example.com"}', { status }));

describe('readMessage', () => {
  it('writes a plain email for each form', () => {
    expect(readMessage({ kind: 'contact', fields: contact })).toEqual({
      subject: 'PrepPath message: Interview tips', replyTo: 'maya@example.com',
      text: 'Name: Maya Lopez\nEmail: maya@example.com\nSubject: Interview tips\nMessage: Hi,\nhow do I prepare?',
    });
    expect(readMessage({ kind: 'school', fields: { schoolName: 'Oak Hall', contactName: 'Sam', email: 'sam@oak.org', phone: '' } })?.text)
      .toBe('School: Oak Hall\nName: Sam\nEmail: sam@oak.org');
  });

  it.each([
    ['no body', null],
    ['an unknown form', { kind: 'other', fields: contact }],
    ['a missing field', { kind: 'contact', fields: { ...contact, message: ' ' } }],
    ['a bad address', { kind: 'contact', fields: { ...contact, email: 'maya' } }],
    ['two addresses', { kind: 'contact', fields: { ...contact, email: 'a@b.co,c@d.co' } }],
    ['a field that is not text', { kind: 'contact', fields: { ...contact, name: { a: 1 } } }],
    ['a very long message', { kind: 'contact', fields: { ...contact, message: 'a'.repeat(5001) } }],
  ])('refuses %s', (_name, body) => expect(readMessage(body)).toBeNull());

  it('keeps the subject on one line', () => {
    expect(readMessage({ kind: 'contact', fields: { ...contact, subject: 'Hi\r\nBcc: all@example.com' } })?.subject).toBe('PrepPath message: Hi Bcc: all@example.com');
  });
});

describe('send-message', () => {
  afterEach(() => vi.restoreAllMocks());

  it('sends to PrepPath only, with replies going to the visitor', async () => {
    const send = resend();
    const res = await createHandler(() => settings, send)(post({ kind: 'contact', fields: contact, to: 'someone@else.com' }));
    expect(await res.json()).toEqual({ sent: true });
    const [url, init] = send.mock.calls[0];
    expect(url).toBe('https://api.resend.com/emails');
    expect(init?.headers).toMatchObject({ Authorization: 'Bearer re_test' });
    expect(JSON.parse(init?.body as string)).toMatchObject({ to: ['owner@example.com'], reply_to: 'maya@example.com' });
  });

  it('says so when it is not set up, and sends nothing', async () => {
    const send = resend();
    for (const s of [{}, { apiKey: 're_test' }, { to: 'owner@example.com' }]) {
      expect((await createHandler(() => s, send)(post({ kind: 'contact', fields: contact }))).status).toBe(503);
    }
    expect(send).not.toHaveBeenCalled();
  });

  it('reports a refusal without logging the address', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect((await createHandler(() => settings, resend(403))(post({ kind: 'contact', fields: contact }))).status).toBe(502);
    expect((await createHandler(() => settings, vi.fn(async () => { throw new Error('maya@example.com'); }))(post({ kind: 'contact', fields: contact }))).status).toBe(502);
    expect(JSON.stringify(log.mock.calls)).not.toContain('maya');
  });

  it('allows 5 messages in 10 minutes from one visitor', async () => {
    const send = resend();
    let time = 0;
    const handle = createHandler(() => settings, send, () => time);
    const statuses = [];
    for (let i = 0; i < 6; i++) statuses.push((await handle(post({ kind: 'contact', fields: contact }))).status);
    expect(statuses).toEqual([200, 200, 200, 200, 200, 429]);
    expect((await handle(post({ kind: 'contact', fields: contact }, '2.2.2.2'))).status).toBe(200);
    time = 11 * 60 * 1000;
    expect((await handle(post({ kind: 'contact', fields: contact }))).status).toBe(200);
  });

  it('answers a browser check and refuses broken input', async () => {
    const handle = createHandler(() => settings, resend());
    expect((await handle(new Request('https://x.test', { method: 'OPTIONS' }))).headers.get('Access-Control-Allow-Origin')).toBe('*');
    expect((await handle(post('{not json'))).status).toBe(400);
    expect((await handle(new Request('https://x.test'))).status).toBe(405);
  });
});
