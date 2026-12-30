using System;
using System.Collections.Generic;

namespace VIS.Models
{
    /// <summary>
    /// Body of POST api/VISTenant/CreateTenant. The same fields the Initial Tenant Setup
    /// screen posts to VSetup/InitailizeClientSetup, plus the role the call acts as.
    /// The credentials are not part of it - they come in the Authorization header.
    /// </summary>
    public class CreateTenantRequest
    {
        /// <summary>
        /// System role to act as. 0 = the first of the user's System roles that has access
        /// to the Initial Tenant Setup form.
        /// </summary>
        public int RoleID { get; set; }

        /// <summary>Login language, e.g. en_US - empty for the base language</summary>
        public string Language { get; set; }

        /// <summary>Name of the new tenant - also its search key</summary>
        public string ClientName { get; set; }

        public string OrgName { get; set; }

        /// <summary>Name of the tenant administrator user</summary>
        public string UserClient { get; set; }

        /// <summary>Organization user - the setup screen no longer asks for it and sends it empty</summary>
        public string UserOrg { get; set; }

        public string City { get; set; }

        public int CurrencyID { get; set; }

        /// <summary>Optional - read from C_Currency when empty</summary>
        public string CurrencyName { get; set; }

        public int CountryID { get; set; }

        /// <summary>Optional - read from C_Country when empty</summary>
        public string CountryName { get; set; }

        /// <summary>Required when the country has regions</summary>
        public int RegionID { get; set; }

        /// <summary>Optional - read from C_Region when empty</summary>
        public string RegionName { get; set; }

        //  Accounting dimensions - the check boxes of the setup screen
        public bool CfProduct { get; set; }
        public bool CfBPartner { get; set; }
        public bool CfProject { get; set; }
        public bool CfMCampaign { get; set; }
        public bool CfSRegion { get; set; }

        /// <summary>
        /// Optional localization package, the same shape the setup screen sends:
        /// { "Name": "...", "Value": "...", "Modules": [ { "Name": "...", "LatestAvailableVersion": "..." } ] }.
        /// Its modules are installed after the response has gone out; Tenant.LogKey names that run.
        /// </summary>
        public SelectedPackageInfo SelectedPackage { get; set; }

        /// <summary>
        /// Optional new passwords for the built-in System accounts. Only the accounts given a
        /// password are changed, and only once the tenant has been created.
        /// </summary>
        public SystemUserPasswords SystemPasswords { get; set; }
    }

    /// <summary>
    /// New passwords for the System tenant's built-in accounts. Empty or missing = leave that
    /// account's password as it is. Each one given must meet the password policy.
    /// </summary>
    public class SystemUserPasswords
    {
        /// <summary>SuperUser (AD_User_ID 100)</summary>
        public string SuperUser { get; set; }

        /// <summary>System (AD_User_ID 0)</summary>
        public string System { get; set; }

        /// <summary>IdeasIncAdmin (found by its search key in the System tenant)</summary>
        public string IdeasIncAdmin { get; set; }
    }

    /// <summary>
    /// Outcome of one system account password change.
    /// </summary>
    public class SystemPasswordResult
    {
        /// <summary>SuperUser, System or IdeasIncAdmin</summary>
        public string User { get; set; }

        public bool Updated { get; set; }
    }

    /// <summary>
    /// Answer of the tenant API, whatever the outcome.
    /// </summary>
    public class CreateTenantResponse
    {
        public bool Success { get; set; }

        /// <summary>Message key of the failure (AD_Message), null on success</summary>
        public string Error { get; set; }

        /// <summary>Failure in words, in the login language when the message is translated</summary>
        public string Message { get; set; }

        /// <summary>
        /// What tenant creation reported - the tenant, its admin user and password. Also set
        /// when creation stopped part way (Success false), so the caller can see what exists.
        /// </summary>
        public TenantInfo Tenant { get; set; }

        /// <summary>
        /// One entry per system account a password was sent for - null when none was. With
        /// Success true and Error SystemPasswordNotUpdated the tenant exists but at least one
        /// of these is Updated false.
        /// </summary>
        public List<SystemPasswordResult> PasswordUpdates { get; set; }
    }

    /// <summary>
    /// Body of POST api/VISTenant/ResetAdminPassword.
    /// </summary>
    public class ResetAdminPasswordRequest
    {
        /// <summary>AD_Client_ID of the tenant, above 0</summary>
        public int TenantID { get; set; }

        /// <summary>Login name of the user, AD_User.Value</summary>
        public string User { get; set; }

        /// <summary>The new password, plain text - never log it and never send it back</summary>
        public string NewPassword { get; set; }

        /// <summary>The user must choose a new password at the next sign-in - true when left out</summary>
        public bool? ChangeAtNextSignIn { get; set; }
    }

    /// <summary>
    /// What every answer of ResetAdminPassword has - and all an error has.
    /// </summary>
    public class ResetAdminPasswordError
    {
        public bool Success { get; set; }

        /// <summary>Message key of the failure (AD_Message), null on success</summary>
        public string Error { get; set; }

        /// <summary>Failure in words, null on success</summary>
        public string Message { get; set; }
    }

    /// <summary>
    /// Answer of ResetAdminPassword when the new password is saved.
    /// </summary>
    public class ResetAdminPasswordResponse : ResetAdminPasswordError
    {
        public int TenantID { get; set; }
        public int UserID { get; set; }
        public string User { get; set; }

        /// <summary>The saved LastPwdUpdatedOn, in UTC</summary>
        public DateTime PasswordSetAt { get; set; }

        public bool ChangeAtNextSignIn { get; set; }

        /// <summary>Always false - ResetAdminPassword does not end the user's open sessions</summary>
        public bool SessionsEnded { get; set; }
    }
}
