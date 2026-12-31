using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;
using VAdvantage.Common;
using VAdvantage.DataBase;
using VAdvantage.Logging;
using VAdvantage.PushNotif;
using VAdvantage.Utility;
using VIS.Helpers;

namespace VIS.Models
{
    /// <summary>
    /// Database side of POST api/VISTenant/ResetAdminPassword.
    ///
    /// Nothing here may log a password, plain or stored. All values go to the database as
    /// parameters, also because DB logs the text of a statement it cannot run. They are listed
    /// in the order the statement uses them: Oracle binds them by position, not by name.
    /// </summary>
    public class AdminPasswordModel
    {
        /// <summary>A user a reset may apply to</summary>
        public class LoginUser
        {
            public int AD_User_ID { get; set; }
            public string Value { get; set; }

            /// <summary>Signs in through LDAP only - the ERP password is not used</summary>
            public bool IsOnlyLDAP { get; set; }
        }

        /// <summary>
        /// The active login users of a tenant with this login name - normally one.
        /// </summary>
        public List<LoginUser> FindLoginUsers(int AD_Client_ID, string value)
        {
            SqlParameter[] param = new SqlParameter[2];
            param[0] = new SqlParameter("@tenantID", AD_Client_ID);
            param[1] = new SqlParameter("@loginName", value);
            DataSet ds = DB.ExecuteDataset("SELECT AD_User_ID, Value, IsOnlyLDAP FROM AD_User"
                + " WHERE AD_Client_ID=@tenantID AND Value=@loginName AND IsActive='Y' AND IsLoginUser='Y'", param);
            if (ds == null || ds.Tables.Count == 0)
            {
                //  a failed query is not the same as no such user
                throw new Exception("AD_User could not be read");
            }

            List<LoginUser> users = new List<LoginUser>();
            foreach (DataRow dr in ds.Tables[0].Rows)
            {
                users.Add(new LoginUser()
                {
                    AD_User_ID = Util.GetValueOfInt(dr["AD_User_ID"]),
                    Value = Util.GetValueOfString(dr["Value"]),
                    IsOnlyLDAP = "Y".Equals(Util.GetValueOfString(dr["IsOnlyLDAP"]))
                });
            }
            return users;
        }

        /// <summary>
        /// Saves the new password and unlocks the user, in one statement - what the Reset
        /// Passwords process (UserPassword) does for another user.
        /// Common.UpdatePasswordAndValidity does not fit: it always sets an expiry date and
        /// leaves the account locked.
        /// </summary>
        /// <param name="newPassword">plain text, already checked against the policy</param>
        /// <param name="changeAtNextSignIn">true leaves the expiry date empty - Login then asks for a new password</param>
        /// <param name="updatedBy">AD_User_ID of the caller</param>
        /// <returns>false when nothing was changed</returns>
        public bool SavePassword(int AD_Client_ID, int AD_User_ID, string newPassword, bool changeAtNextSignIn, int updatedBy)
        {
            List<SqlParameter> param = new List<SqlParameter>();
            param.Add(new SqlParameter("@newPwd", GetStoredForm(newPassword)));
            if (!changeAtNextSignIn)
            {
                param.Add(new SqlParameter("@expireOn", DateTime.Today.AddMonths(GetPasswordValidity())));
            }
            param.Add(new SqlParameter("@updatedBy", updatedBy));
            param.Add(new SqlParameter("@userID", AD_User_ID));
            param.Add(new SqlParameter("@tenantID", AD_Client_ID));

            string sql = "UPDATE AD_User SET Password=@newPwd, PasswordExpireOn=" + (changeAtNextSignIn ? "NULL" : "@expireOn")
                + ", LastPwdUpdatedOn=SYSDATE, FailedLoginCount=0, Updated=SYSDATE, UpdatedBy=@updatedBy"
                + " WHERE AD_User_ID=@userID AND AD_Client_ID=@tenantID AND IsActive='Y' AND IsLoginUser='Y'";
            return DB.ExecuteQuery(sql, param.ToArray()) > 0;
        }

        /// <summary>
        /// When the password was saved, in UTC. Call it right after SavePassword.
        /// LastPwdUpdatedOn is in the database server's time and does not say which zone that
        /// is. As it was written a moment ago, its distance from now is that zone's offset -
        /// rounded to a quarter of an hour, which every zone's offset is a multiple of.
        /// </summary>
        public DateTime GetPasswordSetAt(int AD_User_ID)
        {
            DateTime now = DateTime.UtcNow;
            DateTime? saved = null;
            try
            {
                saved = Util.GetValueOfDateTime(DB.ExecuteScalar("SELECT LastPwdUpdatedOn FROM AD_User WHERE AD_User_ID=" + AD_User_ID));
            }
            catch (Exception ex)
            {
                //  the password is saved all the same
                VLogger.Get().Log(Level.WARNING, "Tenant API - LastPwdUpdatedOn of AD_User_ID=" + AD_User_ID + " not read - " + ex.Message);
            }
            return ToUtc(saved, now);
        }

        /// <summary>
        /// A database time of a moment ago as UTC, in whole seconds.
        /// </summary>
        /// <param name="saved">time of the database server, null when not known - then it is now</param>
        /// <param name="utcNow">the current time</param>
        public static DateTime ToUtc(DateTime? saved, DateTime utcNow)
        {
            long ticks = utcNow.Ticks;
            if (saved != null)
            {
                double quarters = Math.Round((saved.Value.Ticks - utcNow.Ticks) / (double)(15 * TimeSpan.TicksPerMinute));
                ticks = saved.Value.Ticks - (long)quarters * 15 * TimeSpan.TicksPerMinute;
            }
            return new DateTime(ticks - ticks % TimeSpan.TicksPerSecond, DateTimeKind.Utc);
        }

        /// <summary>
        /// Tells the user's mobile app to disconnect, as Reset Passwords does. Without the
        /// mobile module (VA074) it does nothing. Never throws - the password is saved by now.
        /// </summary>
        public void DisconnectMobileApp(int AD_User_ID)
        {
            try
            {
                string text = Msg.GetMsg(Env.GetBaseAD_Language(), "VA074_DisconnectDevices");
                PushNotification.SendNotificationToUser(AD_User_ID, 0, 0, text, text, "DIS");
            }
            catch (Exception ex)
            {
                VLogger.Get().Log(Level.WARNING, "Tenant API - mobile app of AD_User_ID=" + AD_User_ID + " not disconnected - " + ex.Message);
            }
        }

        /// <summary>
        /// The password as AD_User.Password holds it - hashed or encrypted, whichever the
        /// column is set to. Read each time: the setting can be changed while we run.
        /// </summary>
        private string GetStoredForm(string password)
        {
            DataSet ds = DB.ExecuteDataset("SELECT IsEncrypted, IsHashed FROM AD_Column WHERE AD_Column_ID=417");
            if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
            {
                //  never fall back to saving it as it is
                throw new Exception("AD_Column of AD_User.Password could not be read");
            }
            if ("Y".Equals(Util.GetValueOfString(ds.Tables[0].Rows[0]["IsEncrypted"])))
            {
                return SecureEngine.Encrypt(password);
            }
            if ("Y".Equals(Util.GetValueOfString(ds.Tables[0].Rows[0]["IsHashed"])))
            {
                return SecureEngine.ComputeHash(password);
            }
            return password;
        }

        /// <summary>Months a password is valid on this site (AD_SysConfig PASSWORD_VALID_UPTO)</summary>
        private int GetPasswordValidity()
        {
            Ctx ctx = new Ctx();
            LoginHelper.SetSysConfigInContext(ctx);
            int validity = ctx.GetContextAsInt("#" + Common.Password_Valid_Upto_Key);
            return validity > 0 ? validity : Common.GetPassword_Valid_Upto;
        }
    }
}
