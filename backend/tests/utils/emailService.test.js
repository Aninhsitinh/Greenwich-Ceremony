import { jest } from '@jest/globals';

// 1. Mock NodeMailer
jest.unstable_mockModule('nodemailer', () => ({
  default: {
    createTransport: jest.fn().mockReturnValue({
      sendMail: jest.fn().mockResolvedValue({
        message: {
          toString: jest.fn().mockReturnValue('mocked-base64-mime')
        }
      })
    })
  }
}));

// 2. Mock Google Auth Library
jest.unstable_mockModule('google-auth-library', () => ({
  OAuth2Client: jest.fn().mockImplementation(() => ({
    setCredentials: jest.fn(),
    getAccessToken: jest.fn().mockResolvedValue({ token: 'mock-access-token' })
  }))
}));

// 3. Mock global fetch
global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve({ id: 'msg-id-123', threadId: 'thread-id-123' })
  })
);

// 4. Import the module dynamically AFTER mocking
const emailService = await import('../../src/utils/emailService.js');

describe('emailService Utils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('sendContactEmail', () => {
    it('should successfully send both admin and confirmation emails via Gmail API', async () => {
      const mockPayload = {
        name: 'John Doe',
        email: 'john@example.com',
        subject: 'Test Subject',
        message: 'Hello World'
      };

      const result = await emailService.sendContactEmail(mockPayload);
      expect(result.success).toBe(true);

      // fetch should be called twice (once for admin, once for user)
      expect(global.fetch).toHaveBeenCalledTimes(2);

      // Verify fetch endpoint and headers
      const fetchCall = global.fetch.mock.calls[0];
      expect(fetchCall[0]).toBe('https://gmail.googleapis.com/gmail/v1/users/me/messages/send');
      expect(fetchCall[1].method).toBe('POST');
      expect(fetchCall[1].headers.Authorization).toBe('Bearer mock-access-token');
      expect(JSON.parse(fetchCall[1].body).raw).toBe('mocked-base64-mime');
    });

    it('should throw an error if Gmail API fetch fails', async () => {
      // Override fetch to fail
      global.fetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: false,
          status: 403,
          json: () => Promise.resolve({ error: { message: 'Forbidden' } })
        })
      );

      const mockPayload = {
        name: 'John Doe',
        email: 'john@example.com',
        subject: 'Test Subject',
        message: 'Hello World'
      };

      await expect(emailService.sendContactEmail(mockPayload)).rejects.toThrow('Failed to send email via Gmail API');
    });
  });

  describe('sendInvitationEmail', () => {
    it('should successfully format and send the digital invitation', async () => {
      const mockPayload = {
        guestName: 'Jane Smith',
        guestEmail: 'jane@example.com',
        studentName: 'John Doe',
        rsvpToken: 'token-xyz',
        ceremonyDate: '2026-10-15T09:00:00Z',
        ceremonyLocation: 'Main Hall',
        mapLink: 'https://maps.google.com/xyz'
      };

      const result = await emailService.sendInvitationEmail(mockPayload);
      expect(result.success).toBe(true);
      expect(result.data.id).toBe('msg-id-123');

      // fetch should be called once
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });
  });
});
