/**
 * SeatLockService: Implements Redis-style atomic locks (SET NX EX 300)
 * 5-minute seat hold to eliminate race conditions between passengers.
 */

class SeatLockService {
  constructor() {
    this.locks = new Map(); // key: `lock:${seatId}:${journeyDate}` -> { userId, expiresAt }
    
    // Periodic cleanup of expired locks every 10 seconds
    setInterval(() => {
      const now = Date.now();
      for (const [key, lock] of this.locks.entries()) {
        if (lock.expiresAt <= now) {
          this.locks.delete(key);
        }
      }
    }, 10000);
  }

  getLockKey(seatId, journeyDate) {
    return `lock:${seatId}:${journeyDate}`;
  }

  /**
   * Atomic lock acquisition: SET NX EX 300 (5 minutes = 300s)
   */
  async acquireLock(seatId, journeyDate, userId, ttlSeconds = 300) {
    const key = this.getLockKey(seatId, journeyDate);
    const now = Date.now();
    const existing = this.locks.get(key);

    if (existing && existing.expiresAt > now) {
      if (existing.userId === userId) {
        // Refresh TTL for same user
        existing.expiresAt = now + (ttlSeconds * 1000);
        return { success: true, remainingSeconds: ttlSeconds };
      }
      return { 
        success: false, 
        message: 'Seat is temporarily held by another passenger. Please select another seat or wait.' 
      };
    }

    // Set lock
    const expiresAt = now + (ttlSeconds * 1000);
    this.locks.set(key, { userId, expiresAt });

    return { 
      success: true, 
      remainingSeconds: ttlSeconds,
      expiresAt: new Date(expiresAt).toISOString()
    };
  }

  /**
   * Release lock upon user cancel or navigation
   */
  async releaseLock(seatId, journeyDate, userId) {
    const key = this.getLockKey(seatId, journeyDate);
    const existing = this.locks.get(key);
    if (!existing) return true;

    if (existing.userId === userId) {
      this.locks.delete(key);
      return true;
    }
    return false;
  }

  /**
   * Release all locks for a user on a given journey date
   */
  async releaseAllUserLocks(userId, journeyDate) {
    for (const [key, lock] of this.locks.entries()) {
      if (lock.userId === userId && (!journeyDate || key.endsWith(journeyDate))) {
        this.locks.delete(key);
      }
    }
    return true;
  }

  /**
   * Check if seat is currently locked
   */
  async isLocked(seatId, journeyDate, currentUserId = null) {
    const key = this.getLockKey(seatId, journeyDate);
    const existing = this.locks.get(key);
    if (!existing) return { locked: false };

    if (existing.expiresAt <= Date.now()) {
      this.locks.delete(key);
      return { locked: false };
    }

    const isMine = currentUserId ? existing.userId === currentUserId : false;
    const remainingSeconds = Math.max(0, Math.round((existing.expiresAt - Date.now()) / 1000));
    return {
      locked: true,
      isMine,
      remainingSeconds
    };
  }

  /**
   * Get all active locks for a train coach on a journey date
   */
  async getActiveLocksForCoach(coachId, journeyDate, currentUserId = null) {
    const lockedSeatIds = [];
    const now = Date.now();
    for (const [key, lock] of this.locks.entries()) {
      if (lock.expiresAt > now && key.includes(coachId) && key.endsWith(journeyDate)) {
        // extract seatId
        const parts = key.split(':');
        const seatId = parts[1];
        lockedSeatIds.push({
          seatId,
          isMine: currentUserId ? lock.userId === currentUserId : false,
          remainingSeconds: Math.round((lock.expiresAt - now) / 1000)
        });
      }
    }
    return lockedSeatIds;
  }
}

module.exports = new SeatLockService();
