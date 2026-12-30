using System;

namespace VIS.Helpers
{
    /// <summary>
    /// Counts wrong passwords in a row for one account and locks it for a while when there
    /// are too many. Kept in memory: every web server counts for itself, and a restart of
    /// the application starts over.
    ///
    /// Not thread safe by itself. Hold a lock on the instance from IsLocked to AddFailure or
    /// Reset, the password check included - otherwise calls sent in parallel all get past
    /// IsLocked before the first of them is counted.
    /// </summary>
    public class LoginAttemptLimiter
    {
        private readonly int maxFailures;
        private readonly TimeSpan lockTime;

        private int failures = 0;
        private DateTime lockedUntil = DateTime.MinValue;

        /// <param name="maxFailures">wrong passwords in a row that lock the account</param>
        /// <param name="lockTime">how long it stays locked</param>
        public LoginAttemptLimiter(int maxFailures, TimeSpan lockTime)
        {
            this.maxFailures = maxFailures;
            this.lockTime = lockTime;
        }

        /// <summary>True while the account is locked - do not even check the password then</summary>
        public bool IsLocked
        {
            get { return DateTime.UtcNow < lockedUntil; }
        }

        /// <summary>
        /// Counts a wrong password.
        /// </summary>
        /// <returns>true when this one locked the account</returns>
        public bool AddFailure()
        {
            failures++;
            if (failures < maxFailures)
            {
                return false;
            }
            //  the count starts over once the lock has run out
            failures = 0;
            lockedUntil = DateTime.UtcNow.Add(lockTime);
            return true;
        }

        /// <summary>The right password was given - forget the wrong ones before it</summary>
        public void Reset()
        {
            failures = 0;
        }
    }
}
