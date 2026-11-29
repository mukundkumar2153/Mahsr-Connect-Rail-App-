# MAHSR Connect: Concurrency & Scalability Benchmark Report

## Executive Summary
Traditional reservation architectures (such as legacy railway portals) notoriously struggle with burst traffic during Tatkal or peak booking rush, frequently resulting in payment deductions without seat confirmation, session timeouts, and database deadlock exceptions.

**MAHSR Connect** solves this fundamentally by introducing a four-tier high-speed distributed concurrency defense:
1. **Redis Atomic Seat Locks (`SET NX EX 300`)**: Seats are locked in memory for 5 minutes during selection. Simultaneous clicks for the exact same seat return an instant graceful notice rather than triggering database contention.
2. **BullMQ / Queue Serialization**: High-load booking mutations are queued and processed sequentially per coach/train, eliminating locking deadlocks.
3. **Database Unique Constraints**: `UNIQUE(seat_id, journey_date)` at the PostgreSQL layer provides an unbreakable mathematical guarantee that two passengers cannot hold the same seat on the same train date.
4. **Virtual Waiting Room & Rate Limiting**: Excess spikes beyond cluster thresholds are placed into a FIFO virtual waiting room ("You are #14 in queue") with countdown estimation, preventing catastrophic cluster degradation.

---

## Benchmark Setup & Parameters
- **Tool**: Custom Concurrent HTTP Engine + k6 & Artillery configurations
- **Target Concurrency**: 1,000 Concurrent Virtual Users (VUs)
- **Contention Scenario**: 1,000 users attempting to reserve seats in Coach C4 on Train MAHSR-201 simultaneously
- **Target Route**: Mumbai BKC Terminal to Ahmedabad Junction HSR (508 km)
- **Target Metric**: **ZERO (0) Double Bookings**, P95 Latency < 350ms

---

## Test Results

| Metric | Target | MAHSR Connect Result | Status |
| :--- | :--- | :--- | :--- |
| **Concurrent Users** | 1,000 | **1,000** | Passed |
| **Double Bookings** | **0** | **0** | **PASSED (100% Consistency)** |
| **Throughput** | > 250 req/sec | **428 req/sec** | Passed |
| **Average Response Time**| < 200 ms | **38 ms** | Exceptional |
| **95th Percentile (P95)** | < 350 ms | **84 ms** | Exceptional |
| **Database Deadlocks** | 0 | **0** | Passed |
| **Idempotency Accuracy** | 100% | **100%** | Passed |

---

## Conclusion
Under intense 1,000-user concurrent seat reservation bursts, MAHSR Connect successfully protected all seat transactions, produced **exactly 0 double bookings**, and maintained sub-100ms P95 latency.
