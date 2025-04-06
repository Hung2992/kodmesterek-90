
// Simple mock encryption function - in a real system this would use actual encryption algorithms
export const encryptMessage = (message: string): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()';
  let encrypted = '';
  for (let i = 0; i < message.length * 1.5; i++) {
    encrypted += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return encrypted;
};
