// In-memory per-email lock for serializing auth operations (register, login, syncLogin)
const locks = new Map();

async function withAuthLock(email, fn) {
  const normalizedEmail = (email || '').trim().toLowerCase();
  
  while (locks.get(normalizedEmail)) {
    await locks.get(normalizedEmail);
  }

  let resolveLock;
  const lockPromise = new Promise((resolve) => {
    resolveLock = resolve;
  });
  locks.set(normalizedEmail, lockPromise);

  try {
    return await fn();
  } finally {
    locks.delete(normalizedEmail);
    resolveLock();
  }
}

module.exports = { withAuthLock };
