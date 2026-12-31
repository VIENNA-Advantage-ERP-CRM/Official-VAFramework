using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Web.Http;
using Newtonsoft.Json;
using VAdvantage.DataBase;
using VAdvantage.Logging;
using VAdvantage.Model;
using VAdvantage.Utility;
using VIS.Helpers;
using VIS.Models;

namespace VIS.Controllers
{
    /// <summary>
    /// REST API for tenants: CreateTenant does what the Initial Tenant Setup screen does,
    /// without the screen, and ResetAdminPassword sets a new password for a tenant's
    /// administrator. What follows is about CreateTenant, see ResetAdminPassword for the other.
    ///
    ///   POST api/VISTenant/CreateTenant
    ///   Authorization: Basic base64(user:password)
    ///   Content-Type: application/json
    ///   body: CreateTenantRequest
    ///
    /// Authentication: the user's credentials, checked as the login screen checks them (see
    /// ApiAuthHelper) - except two factor authentication: there is no one time password, the
    /// password alone is enough. Authorization: the user needs a System role (AD_Client_ID = 0) that has
    /// access to the Initial Tenant Setup form - the same people who can open the screen.
    /// The tenant is then created by VSetupModel.InitailizeClientSetup, the method behind
    /// VSetupController.InitailizeClientSetup. When the request carries SystemPasswords, the
    /// SuperUser, System and IdeasIncAdmin accounts given one get it once the tenant exists.
    ///
    /// Named VISTenant rather than Tenant: Web API picks controllers by name across every
    /// loaded assembly, and a module with a TenantController would make both unreachable.
    /// </summary>
    public class VISTenantController : ApiController
    {
        //  the built-in System tenant accounts whose password a call may set
        private const string SUPERUSER = "SuperUser";
        private const string SYSTEM = "System";
        private const string IDEASINCADMIN = "IdeasIncAdmin";

        /// <summary>A system account to give a new password, checked and found</summary>
        private class SystemAccount
        {
            public string Name;
            public int AD_User_ID;
            public string Password;
        }

        /// <summary>
        /// Creates a tenant.
        /// </summary>
        /// <returns>
        /// 200 - created, Tenant holds the tenant, its admin user and password. With
        ///       SystemPasswords, PasswordUpdates says which accounts were changed.
        /// 400 - a field is missing or wrong (Error says which), or a system password does not
        ///       meet the password policy.
        /// 401 - no or wrong credentials.
        /// 403 - authenticated, but not allowed: no System role with access to the setup form,
        ///       account locked, IP not allowed, password expired.
        /// 409 - a tenant with that name exists.
        /// 500 - creation failed or stopped part way; Tenant.Log has the reason.
        /// </returns>
        [HttpPost]
        [AllowAnonymous]    //  the credentials are checked below, per call - there is no login cookie
        public HttpResponseMessage CreateTenant([FromBody] CreateTenantRequest request)
        {
            string language = request == null ? null : request.Language;

            //  Authentication
            ApiAuthHelper.ApiAuthResult auth = ApiAuthHelper.Authenticate(Request);
            if (!auth.IsAuthenticated)
            {
                return Fail(auth.StatusCode, auth.Error, language);
            }

            int AD_User_ID = auth.Model.Login1Model.AD_User_ID;
            string userValue = auth.Model.Login1Model.UserValue;

            //  Authorization
            KeyNamePair role = GetTenantSetupRole(AD_User_ID, auth.Roles, request == null ? 0 : request.RoleID);
            if (role == null)
            {
                VLogger.Get().Log(Level.WARNING, "Tenant API refused for '" + userValue + "' - no System role with Initial Tenant Setup access"
                    + (request != null && request.RoleID > 0 ? " (RoleID=" + request.RoleID + ")" : ""));
                return Fail(HttpStatusCode.Forbidden, "TenantSetupNotAllowed", language);
            }

            //  Request
            if (request == null)
            {
                return Fail(HttpStatusCode.BadRequest, "InvalidRequest", language);
            }
            string error = ValidateRequest(request);
            if (error != null)
            {
                return Fail(HttpStatusCode.BadRequest, error, language);
            }

            /* Checked before anything is created, so a password the policy refuses does not
               leave a tenant behind with the system accounts unchanged. */
            List<SystemAccount> systemAccounts;
            string account;
            error = ValidateSystemPasswords(request.SystemPasswords, out systemAccounts, out account);
            request.SystemPasswords = null;
            if (error != null)
            {
                return Fail(HttpStatusCode.BadRequest, error, language, account);
            }

            VSetupModel setup = new VSetupModel();
            if (!setup.IsTenantNameAvailable(request.ClientName))
            {
                return Fail(HttpStatusCode.Conflict, "VIS_TenantNameExists", language);
            }

            Ctx ctx = null;
            TenantInfo tInfo = null;
            try
            {
                //  System tenant, * organization - where the setup screen runs
                ctx = ApiAuthHelper.CreateContext(auth.Model, role.GetKey(), role.GetName(), 0, 0, language, Request);

                VLogger.Get().SaveInfo("Tenant API", "Tenant creation requested by " + userValue + " (Role=" + role.GetName()
                    + ") - Name=" + request.ClientName + ", Org=" + request.OrgName + ", UserClient=" + request.UserClient
                    + (systemAccounts.Count > 0 ? ", new password for " + String.Join(", ", systemAccounts.Select(a => a.Name)) : ""));

                string selectedPackage = request.SelectedPackage == null ? null : JsonConvert.SerializeObject(request.SelectedPackage);

                //  fileName / folderKey: the accounting file upload moved to FRPT, the model ignores them
                tInfo = setup.InitailizeClientSetup(request.ClientName.Trim(), request.OrgName.Trim(), request.UserClient.Trim(),
                    request.UserOrg == null ? "" : request.UserOrg.Trim(), request.City.Trim(),
                    request.CurrencyID, request.CurrencyName, request.CountryID, request.CountryName, request.RegionID, request.RegionName,
                    request.CfProduct, request.CfBPartner, request.CfProject, request.CfMCampaign, request.CfSRegion,
                    null, null, selectedPackage, ctx);
            }
            catch (Exception ex)
            {
                VLogger.Get().Log(Level.SEVERE, "Tenant API - creation failed for " + request.ClientName, ex);
                return Respond(HttpStatusCode.InternalServerError, new CreateTenantResponse()
                {
                    Success = false,
                    Error = "ErrorCreatingTenant",
                    Message = ex.Message,
                    Tenant = tInfo
                });
            }
            finally
            {
                /* The session stays open while modules are being installed: the install
                   runs after this response, and Market is called with the session's GUID. */
                if (tInfo == null || String.IsNullOrEmpty(tInfo.LogKey))
                {
                    ApiAuthHelper.EndContext(ctx);
                }
            }

            /* InitailizeClientSetup reports failures in Log, not by throwing - the setup
               screen goes by Log alone too */
            if (tInfo == null || !String.IsNullOrWhiteSpace(tInfo.Log))
            {
                string log = tInfo == null ? null : tInfo.Log;
                VLogger.Get().Log(Level.SEVERE, "Tenant API - creation failed for " + request.ClientName + " - " + log);
                return Respond(HttpStatusCode.InternalServerError, new CreateTenantResponse()
                {
                    Success = false,
                    Error = "ErrorCreatingTenant",
                    Message = String.IsNullOrEmpty(log) ? ApiAuthHelper.GetMessage(language, "ErrorCreatingTenant", "Error creating tenant") : log,
                    Tenant = tInfo
                });
            }

            CreateTenantResponse response = new CreateTenantResponse() { Success = true, Tenant = tInfo };

            //  System account passwords - only those sent, and only now that the tenant exists
            if (systemAccounts.Count > 0)
            {
                response.PasswordUpdates = UpdateSystemPasswords(systemAccounts, AD_User_ID, userValue, ctx);
                List<string> notUpdated = response.PasswordUpdates.Where(p => !p.Updated).Select(p => p.User).ToList();
                if (notUpdated.Count > 0)
                {
                    //  the tenant is there all the same - Success stays true, Error says what is missing
                    response.Error = "SystemPasswordNotUpdated";
                    response.Message = ApiAuthHelper.GetMessage(language, response.Error, GetDefaultText(response.Error))
                        + ": " + String.Join(", ", notUpdated);
                }
            }

            return Respond(HttpStatusCode.OK, response);
        }

        /// <summary>
        /// Sets a new password for a tenant's administrator (any active login user of the
        /// tenant). The caller makes the password; it is never logged and never sent back.
        ///
        ///   POST api/VISTenant/ResetAdminPassword
        ///   Authorization: Basic base64(SuperUser:password)
        ///   Content-Type: application/json
        ///   body: ResetAdminPasswordRequest
        ///
        /// Only SuperUser may call it - unlike CreateTenant, a System role is not enough.
        /// The user's open browser and API Services sessions are not ended.
        /// </summary>
        /// <returns>
        /// 200 - the new password is saved (ResetAdminPasswordResponse).
        /// Any other status - it was not changed (ResetAdminPasswordError):
        /// 400 - FillMandatoryFields, mustMatchCriteria.
        /// 401 - UserPwdError.
        /// 403 - PasswordResetNotAllowed: the caller is not SuperUser. Or the sign-in was
        ///       refused: PasswordExpired, MaxFailedLoginAttempts, AccessNotGranted, RoleNotDefined.
        /// 404 - VIS_UserNotFound. Always with Error set: without it the caller takes the 404
        ///       to mean that this version has no such method.
        /// 409 - VIS_UserNotUnique, VIS_UserOnlyLDAP.
        /// 500 - ErrorResettingPassword.
        /// </returns>
        [HttpPost]
        [AllowAnonymous]    //  the credentials are checked below, per call - there is no login cookie
        public HttpResponseMessage ResetAdminPassword([FromBody] ResetAdminPasswordRequest request)
        {
            HttpStatusCode status;
            ResetAdminPasswordError answer;
            try
            {
                answer = ResetPassword(request, out status);
            }
            catch (Exception ex)
            {
                VLogger.Get().Log(Level.SEVERE, "Tenant API - ResetAdminPassword failed - " + ex.Message);
                answer = ResetError(HttpStatusCode.InternalServerError, "ErrorResettingPassword", out status);
            }

            /* One line per call, whatever the outcome, without secrets. As a warning, so it
               is written at the usual log levels too. (SaveInfo writes nothing.) */
            VLogger.Get().Log(Level.WARNING, "Tenant API - ResetAdminPassword: tenant=" + (request == null ? "" : request.TenantID.ToString())
                + ", user=" + (request == null || request.User == null ? "" : request.User.Replace('\r', ' ').Replace('\n', ' '))
                + ", result=" + (int)status + " " + (answer.Success ? "OK" : answer.Error)
                + ", caller address=" + ApiAuthHelper.GetClientIP());

            //  always JSON, whatever the Accept header says
            HttpResponseMessage response = Request.CreateResponse(status, answer, Configuration.Formatters.JsonFormatter);
            if (status == HttpStatusCode.Unauthorized)
            {
                AddChallenge(response);
            }
            return response;
        }

        /// <summary>
        /// The work of ResetAdminPassword. Throws only while nothing has been changed yet.
        /// </summary>
        private ResetAdminPasswordError ResetPassword(ResetAdminPasswordRequest request, out HttpStatusCode status)
        {
            ApiAuthHelper.ApiAuthResult auth = ApiAuthHelper.Authenticate(Request);
            if (!auth.IsAuthenticated)
            {
                return ResetError(auth.StatusCode, auth.Error, out status);
            }
            if (auth.Model.Login1Model.AD_User_ID != ApiAuthHelper.SUPERUSER_ID)
            {
                return ResetError(HttpStatusCode.Forbidden, "PasswordResetNotAllowed", out status);
            }

            //  ModelState: a value of the wrong type. Tenant 0 is refused - no System users here
            if (request == null || !ModelState.IsValid || request.TenantID <= 0
                || String.IsNullOrWhiteSpace(request.User) || String.IsNullOrEmpty(request.NewPassword))
            {
                return ResetError(HttpStatusCode.BadRequest, "FillMandatoryFields", out status);
            }

            AdminPasswordModel model = new AdminPasswordModel();
            List<AdminPasswordModel.LoginUser> users = model.FindLoginUsers(request.TenantID, request.User);
            if (users.Count == 0)
            {
                return ResetError(HttpStatusCode.NotFound, "VIS_UserNotFound", out status,
                    "The tenant " + request.TenantID + " has no active login user " + request.User + ".");
            }
            if (users.Count > 1)
            {
                return ResetError(HttpStatusCode.Conflict, "VIS_UserNotUnique", out status);
            }
            AdminPasswordModel.LoginUser user = users[0];
            if (user.IsOnlyLDAP)
            {
                return ResetError(HttpStatusCode.Conflict, "VIS_UserOnlyLDAP", out status);
            }

            //  not compared with the old password, so the same call can be repeated
            string error = LoginHelper.ValidatePassword(null, request.NewPassword, request.NewPassword);
            if (!String.IsNullOrEmpty(error))
            {
                return ResetError(HttpStatusCode.BadRequest, error, out status);
            }

            bool changeAtNextSignIn = request.ChangeAtNextSignIn ?? true;
            if (!model.SavePassword(request.TenantID, user.AD_User_ID, request.NewPassword, changeAtNextSignIn, ApiAuthHelper.SUPERUSER_ID))
            {
                return ResetError(HttpStatusCode.InternalServerError, "ErrorResettingPassword", out status);
            }

            //  Saved. From here on the answer is 200, so nothing below may throw.
            ResetAdminPasswordResponse response = new ResetAdminPasswordResponse()
            {
                Success = true,
                TenantID = request.TenantID,
                UserID = user.AD_User_ID,
                User = user.Value,
                PasswordSetAt = model.GetPasswordSetAt(user.AD_User_ID),
                ChangeAtNextSignIn = changeAtNextSignIn,
                SessionsEnded = false
            };
            model.DisconnectMobileApp(user.AD_User_ID);
            status = HttpStatusCode.OK;
            return response;
        }

        /// <summary>
        /// Error answer of ResetAdminPassword.
        /// </summary>
        /// <param name="text">English text when the key has no AD_Message, null for the default one</param>
        private ResetAdminPasswordError ResetError(HttpStatusCode errorStatus, string error, out HttpStatusCode status, string text = null)
        {
            status = errorStatus;
            return new ResetAdminPasswordError()
            {
                Success = false,
                Error = error,
                Message = ApiAuthHelper.GetMessage(null, error, text ?? GetDefaultText(error))
            };
        }

        /// <summary>
        /// Checks the system account passwords of the request: each one given must meet the
        /// password policy and its account must exist. Accounts without a password are left out.
        /// </summary>
        /// <param name="accounts">the accounts to change, empty when none was given a password</param>
        /// <param name="account">the account the error is about</param>
        /// <returns>message key of the first problem, null when they are fine</returns>
        private string ValidateSystemPasswords(SystemUserPasswords passwords, out List<SystemAccount> accounts, out string account)
        {
            accounts = new List<SystemAccount>();
            account = null;
            if (passwords == null)
            {
                return null;
            }

            List<KeyValuePair<string, string>> wanted = new List<KeyValuePair<string, string>>()
            {
                new KeyValuePair<string, string>(SUPERUSER, passwords.SuperUser),
                new KeyValuePair<string, string>(SYSTEM, passwords.System),
                new KeyValuePair<string, string>(IDEASINCADMIN, passwords.IdeasIncAdmin)
            };
            foreach (KeyValuePair<string, string> w in wanted)
            {
                if (String.IsNullOrEmpty(w.Value))
                {
                    continue;   //  not sent - that account keeps its password
                }
                account = w.Key;

                /* The policy the login screen applies to a new password. It also keeps quotes
                   out - Common.UpdatePasswordAndValidity puts the value into its SQL as it is. */
                string key = LoginHelper.ValidatePassword(null, w.Value, w.Value);
                if (!String.IsNullOrEmpty(key))
                {
                    return key;
                }

                int id = GetSystemUserID(w.Key);
                if (id < 0)
                {
                    return "SystemUserNotFound";
                }
                accounts.Add(new SystemAccount() { Name = w.Key, AD_User_ID = id, Password = w.Value });
            }
            account = null;
            return null;
        }

        /// <summary>
        /// AD_User_ID of a built-in System tenant account, -1 when it is not there.
        /// </summary>
        private int GetSystemUserID(string name)
        {
            string sql;
            switch (name)
            {
                //  fixed IDs - the login check knows SuperUser as 100 too, whatever its search key
                case SUPERUSER: sql = "SELECT AD_User_ID FROM AD_User WHERE AD_Client_ID=0 AND AD_User_ID=100"; break;
                case SYSTEM: sql = "SELECT AD_User_ID FROM AD_User WHERE AD_Client_ID=0 AND AD_User_ID=0"; break;

                case IDEASINCADMIN: sql = "SELECT MIN(AD_User_ID) FROM AD_User WHERE UPPER(Value)='IDEASINCADMIN'"; break;

                default: return -1;
            }
            object id = DB.ExecuteScalar(sql);
            if (id == null || id == DBNull.Value)
            {
                return -1;
            }
            return Util.GetValueOfInt(id);
        }

        /// <summary>
        /// Sets the new passwords - as the login screen does when a user sets a new password:
        /// stored encrypted or hashed as AD_User.Password is set up, with a fresh expiry date.
        /// Done directly rather than through MUser, which lets only the user themself change the
        /// password of a user with a role.
        /// </summary>
        /// <param name="AD_User_ID">the caller, recorded as UpdatedBy</param>
        private List<SystemPasswordResult> UpdateSystemPasswords(List<SystemAccount> accounts, int AD_User_ID, string userValue, Ctx ctx)
        {
            int validity = ctx == null ? 0 : ctx.GetContextAsInt("#" + VAdvantage.Common.Common.Password_Valid_Upto_Key);
            if (validity <= 0)
            {
                validity = VAdvantage.Common.Common.GetPassword_Valid_Upto;
            }

            List<SystemPasswordResult> results = new List<SystemPasswordResult>();
            foreach (SystemAccount a in accounts)
            {
                bool updated = false;
                try
                {
                    updated = VAdvantage.Common.Common.UpdatePasswordAndValidity(a.Password, a.AD_User_ID, AD_User_ID, validity, null);
                }
                catch (Exception ex)
                {
                    VLogger.Get().Log(Level.SEVERE, "Tenant API - password of " + a.Name + " not changed", ex);
                }
                a.Password = null;

                if (updated)
                {
                    VLogger.Get().SaveInfo("Tenant API", "Password of " + a.Name + " (AD_User_ID=" + a.AD_User_ID + ") changed by " + userValue);
                }
                else
                {
                    VLogger.Get().Log(Level.WARNING, "Tenant API - password of " + a.Name + " (AD_User_ID=" + a.AD_User_ID + ") not changed");
                }
                results.Add(new SystemPasswordResult() { User = a.Name, Updated = updated });
            }
            return results;
        }

        /// <summary>
        /// The System role the call acts as: one of the user's active roles, in the System
        /// tenant, with access to the Initial Tenant Setup form.
        /// </summary>
        /// <param name="loginRoles">the roles the login check let through</param>
        /// <param name="requestedRoleID">role asked for, 0 = the first that qualifies</param>
        /// <returns>null when the user has no such role, or the one asked for is not one</returns>
        private KeyNamePair GetTenantSetupRole(int AD_User_ID, List<KeyNamePair> loginRoles, int requestedRoleID)
        {
            /* The form is found by class name - its ID differs between installations. The
               menu opens it through AD_Form_Access, so that is what decides here too. */
            string sql = "SELECT r.AD_Role_ID, r.Name FROM AD_Role r"
                + " WHERE r.IsActive='Y' AND r.AD_Client_ID=0"
                + " AND EXISTS (SELECT * FROM AD_User_Roles ur WHERE ur.AD_Role_ID=r.AD_Role_ID AND ur.AD_User_ID=@userID AND ur.IsActive='Y')"
                + " AND EXISTS (SELECT * FROM AD_Form_Access fa INNER JOIN AD_Form f ON (f.AD_Form_ID=fa.AD_Form_ID)"
                + " WHERE fa.AD_Role_ID=r.AD_Role_ID AND fa.IsActive='Y' AND f.IsActive='Y'"
                + " AND (UPPER(f.ClassName)='VSETUP' OR UPPER(f.ClassName) LIKE '%.VSETUP'))"
                + " ORDER BY r.Name";
            SqlParameter[] param = new SqlParameter[1];
            param[0] = new SqlParameter("@userID", AD_User_ID);

            List<KeyNamePair> allowed = new List<KeyNamePair>();
            System.Data.DataSet ds = DB.ExecuteDataset(sql, param);
            if (ds != null && ds.Tables.Count > 0)
            {
                foreach (System.Data.DataRow dr in ds.Tables[0].Rows)
                {
                    int AD_Role_ID = Util.GetValueOfInt(dr[0]);
                    //  and the login check must have let it through (active tenant, user level)
                    if (loginRoles.Any(r => r.GetKey() == AD_Role_ID))
                    {
                        allowed.Add(new KeyNamePair(AD_Role_ID, Util.GetValueOfString(dr[1])));
                    }
                }
            }

            if (requestedRoleID > 0)
            {
                return allowed.FirstOrDefault(r => r.GetKey() == requestedRoleID);
            }
            return allowed.FirstOrDefault();
        }

        /// <summary>
        /// The checks the setup screen makes before it posts, with the same message keys.
        /// Fills in the currency, country and region names when they were left out.
        /// </summary>
        /// <returns>message key of the first problem, null when the request is fine</returns>
        private string ValidateRequest(CreateTenantRequest request)
        {
            if (String.IsNullOrWhiteSpace(request.ClientName))
                return "FillTenantName";
            if (String.IsNullOrWhiteSpace(request.OrgName))
                return "FillOrgName";
            if (String.IsNullOrWhiteSpace(request.UserClient))
                return "FillUserClient";
            if (String.IsNullOrWhiteSpace(request.City))
                return "FillCity";
            if (!String.IsNullOrWhiteSpace(request.UserOrg)
                && String.Equals(request.UserClient.Trim(), request.UserOrg.Trim(), StringComparison.Ordinal))
                return "UsernameMustBeDifferent";

            //  Currency
            if (request.CurrencyID <= 0)
                return "FillCurrency";
            string name = Util.GetValueOfString(DB.ExecuteScalar(
                "SELECT Description FROM C_Currency WHERE IsActive='Y' AND C_Currency_ID=" + request.CurrencyID));
            if (String.IsNullOrEmpty(name))
            {
                //  Description is optional on C_Currency - the record may still be there
                if (Util.GetValueOfInt(DB.ExecuteScalar("SELECT COUNT(*) FROM C_Currency WHERE IsActive='Y' AND C_Currency_ID=" + request.CurrencyID)) == 0)
                    return "FillCurrency";
                name = Util.GetValueOfString(DB.ExecuteScalar("SELECT ISO_Code FROM C_Currency WHERE C_Currency_ID=" + request.CurrencyID));
            }
            if (String.IsNullOrWhiteSpace(request.CurrencyName))
                request.CurrencyName = name;

            //  Country
            if (request.CountryID <= 0)
                return "FillCountry";
            name = Util.GetValueOfString(DB.ExecuteScalar(
                "SELECT Name FROM C_Country WHERE IsActive='Y' AND IsSummary='N' AND C_Country_ID=" + request.CountryID));
            if (String.IsNullOrEmpty(name))
                return "FillCountry";
            if (String.IsNullOrWhiteSpace(request.CountryName))
                request.CountryName = name;

            //  Region - the screen insists on one; a country without regions cannot have one
            if (request.RegionID > 0)
            {
                name = Util.GetValueOfString(DB.ExecuteScalar("SELECT Name FROM C_Region WHERE IsActive='Y' AND C_Region_ID="
                    + request.RegionID + " AND C_Country_ID=" + request.CountryID));
                if (String.IsNullOrEmpty(name))
                    return "FillRegion";
                if (String.IsNullOrWhiteSpace(request.RegionName))
                    request.RegionName = name;
            }
            else
            {
                if (Util.GetValueOfInt(DB.ExecuteScalar("SELECT COUNT(*) FROM C_Region WHERE IsActive='Y' AND C_Country_ID=" + request.CountryID)) > 0)
                    return "FillRegion";
                request.RegionID = 0;
                request.RegionName = "";
            }
            return null;
        }

        /// <summary>
        /// Error answer. A 401 also names the scheme to authenticate with.
        /// </summary>
        /// <param name="subject">what the error is about, put in front of the message - e.g. the system account</param>
        private HttpResponseMessage Fail(HttpStatusCode status, string error, string language, string subject = null)
        {
            string message = ApiAuthHelper.GetMessage(language, error, GetDefaultText(error));
            HttpResponseMessage response = Respond(status, new CreateTenantResponse()
            {
                Success = false,
                Error = error,
                Message = String.IsNullOrEmpty(subject) ? message : subject + ": " + message
            });
            if (status == HttpStatusCode.Unauthorized)
            {
                AddChallenge(response);
            }
            return response;
        }

        /// <summary>Completes a 401: names the scheme to authenticate with, and keeps it a 401</summary>
        private static void AddChallenge(HttpResponseMessage response)
        {
            ApiAuthHelper.SuppressLoginRedirect();
            response.Headers.WwwAuthenticate.Add(new AuthenticationHeaderValue("Basic", "realm=\"" + ApiAuthHelper.REALM + "\""));
        }

        private HttpResponseMessage Respond(HttpStatusCode status, CreateTenantResponse body)
        {
            return Request.CreateResponse(status, body);
        }

        /// <summary>
        /// English text for the keys that may have no AD_Message - shown when Msg has nothing.
        /// </summary>
        private static string GetDefaultText(string key)
        {
            switch (key)
            {
                case "UserPwdError": return "User name or password is not correct";
                case "MaxFailedLoginAttempts": return "Account locked - too many failed login attempts";
                case "AccessNotGranted": return "Access is not granted from this IP address";
                case "RoleNotDefined": return "No role defined for the user";
                case "PasswordExpired": return "Password has expired - set a new one through the login screen";
                case "TenantSetupNotAllowed": return "No System role with access to the Initial Tenant Setup";
                case "InvalidRequest": return "Request body missing or not readable";
                case "FillTenantName": return "Tenant name is mandatory";
                case "FillOrgName": return "Organization name is mandatory";
                case "FillUserClient": return "Tenant admin user name is mandatory";
                case "FillCity": return "City is mandatory";
                case "FillCurrency": return "Valid CurrencyID is mandatory";
                case "FillCountry": return "Valid CountryID is mandatory";
                case "FillRegion": return "Valid RegionID of the country is mandatory";
                case "UsernameMustBeDifferent": return "Tenant user and organization user must be different";
                case "VIS_TenantNameExists": return "Invalid: Tenant name already exists";
                case "ErrorCreatingTenant": return "Error creating tenant";
                case "mustMatchCriteria": return "Password must start with a letter, be at least 5 characters long and contain an upper case letter, a lower case letter, a digit and one of @$!%*?&";
                case "SystemUserNotFound": return "System account not found";
                case "SystemPasswordNotUpdated": return "Tenant created, but the password of these system accounts was not changed";
                case "FillMandatoryFields": return "tenantID (above 0), user and newPassword are mandatory";
                case "PasswordResetNotAllowed": return "Only SuperUser may reset the password of a tenant's administrator";
                case "VIS_UserNotUnique": return "More than one active login user of the tenant has this login name";
                case "VIS_UserOnlyLDAP": return "The user signs in through LDAP only - a password set here has no effect";
                case "ErrorResettingPassword": return "The password could not be changed";
                default: return key;
            }
        }
    }
}
