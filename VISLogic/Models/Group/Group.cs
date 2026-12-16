/********************************************************
 * Module Name    : VIS
 * Purpose        : Assign roles to user and windows, forms, processes to Roles
 * Chronological Development
 * Karan          3-June-2015
 ******************************************************/


using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Web;
using VAdvantage.Model;
using VAdvantage.Utility;
using VAdvantage.WF;
using VIS.DBase;

namespace VIS.Models
{
    public class Group
    {
        private Ctx ctx = null;

        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="ctx"></param>
        public Group(Ctx ctx)
        {
            this.ctx = ctx;
        }

        /// <summary>
        /// Get All Users of current client and org
        /// </summary>
        /// <param name="searchText"></param>
        /// <param name="sortBy"></param>
        /// <param name="pageNo"></param>
        /// <param name="pageSize"></param>
        /// <returns></returns>
        public List<UserInfo> GetUserInfo(string searchText, int sortBy, int pageNo, int pageSize)
        {
            List<UserInfo> uInfo = new List<UserInfo>();
            int UserTableID = MTable.Get_Table_ID("AD_User");
            int UserWindowID = Convert.ToInt32(DB.ExecuteScalar("SELECT AD_Window_ID from AD_Window WHERE Name='User'", null, null));

            if (!(bool)MRole.GetDefault(ctx).GetWindowAccess(UserWindowID))
            {
                return uInfo;
            }

            if (!MRole.GetDefault(ctx).IsTableAccess(UserTableID, false))
            {
                return uInfo;
            }


            string sql = @"SELECT AD_User.Name,
                                      AD_User.Email,
                                      AD_User.AD_User_ID,
                                      AD_User.IsActive,
                                      AD_User.AD_Image_ID,
                                        AD_User.AD_Client_ID,
                                        AD_User.AD_Org_ID,
                                      C_Country.Name as CName
                                    FROM AD_User
                                    LEFT OUTER JOIN C_LOcation
                                    ON AD_User.C_Location_ID=C_Location.C_Location_ID
                                    LEFT OUTER JOIN C_Country
                                    ON C_Country.C_Country_ID=C_Location.C_Country_ID WHERE IsLoginUser='Y' ";
            if (!String.IsNullOrEmpty(searchText))
            {
                // SECURITY: searchText is user input concatenated into LIKE literals; escape embedded quotes.
                searchText = searchText.Replace("'", "''");
                sql += " AND ( upper(AD_User.Value) like Upper('%" + searchText + "%') OR upper(AD_User.Name) like Upper('%" + searchText + "%')  OR  upper(AD_User.Email) like Upper('%" + searchText + "%'))";
            }
            sql += " ORDER BY  AD_User.IsActive desc";

            if (sortBy == -1 || sortBy == 1)
            {
                sql += " , upper(AD_User.Name) ASC";
            }
            else if (sortBy == 2)
            {
                sql += " , upper(AD_User.Value) ASC";
            }
            else if (sortBy == 3)
            {
                sql += " , upper(AD_User.Email) ASC";
            }

            sql = MRole.GetDefault(ctx).AddAccessSQL(sql, "AD_User", true, false);

            DataSet ds = DB.ExecuteDatasetPaging(sql, pageNo, pageSize);

            if (ds != null && ds.Tables[0].Rows.Count > 0)
            {
                for (int i = 0; i < ds.Tables[0].Rows.Count; i++)
                {
                    UserInfo userInfo = new UserInfo();

                    userInfo.HasAccess = MRole.GetDefault(ctx).IsRecordAccess(UserTableID, Convert.ToInt32(ds.Tables[0].Rows[i]["AD_User_ID"]), true);
                    userInfo.Username = Convert.ToString(ds.Tables[0].Rows[i]["Name"]);
                    userInfo.Email = Convert.ToString(ds.Tables[0].Rows[i]["Email"]);
                    userInfo.AD_UserID = Convert.ToInt32(ds.Tables[0].Rows[i]["AD_User_ID"]);
                    userInfo.AD_OrgID = Convert.ToInt32(ds.Tables[0].Rows[i]["AD_Org_ID"]);
                    userInfo.AD_ClientID = Convert.ToInt32(ds.Tables[0].Rows[i]["AD_Client_ID"]);
                    userInfo.Country = Convert.ToString(ds.Tables[0].Rows[i]["CName"]);
                    userInfo.UserTableID = UserTableID;
                    userInfo.UserWindowID = UserWindowID;
                    userInfo.IsActive = ds.Tables[0].Rows[i]["IsActive"].ToString() == "Y" ? true : false;

                    userInfo.IsUpdate = MRole.GetDefault(ctx).CanUpdate(userInfo.AD_ClientID, userInfo.AD_OrgID, userInfo.UserTableID, userInfo.AD_UserID, false);

                    if (ds.Tables[0].Rows[i]["AD_Image_ID"] != DBNull.Value && ds.Tables[0].Rows[i]["AD_Image_ID"] != null && Convert.ToInt32(ds.Tables[0].Rows[i]["AD_Image_ID"]) > 0)
                    {
                        MImage mimg = new MImage(ctx, Convert.ToInt32(ds.Tables[0].Rows[i]["AD_Image_ID"]), null);
                        var imgfll = mimg.GetThumbnailURL(46, 46);
                        userInfo.UserImage = imgfll;

                        if (userInfo.UserImage == "FileDoesn'tExist" || userInfo.UserImage == "NoRecordFound")
                        {
                            userInfo.UserImage = "";
                        }
                    }
                    else
                    {
                        userInfo.UserImage = "";
                    }
                    uInfo.Add(userInfo);
                }
            }

            return uInfo;

        }

        /// <summary>
        /// Set current user Active
        /// </summary>
        /// <param name="AD_User_ID"></param>
        /// <returns></returns>
        public int ActiveUser(int AD_User_ID)
        {
            return DB.ExecuteQuery("Update AD_User Set IsActive='Y' WHERE AD_User_ID=" + AD_User_ID, null, null);
        }

        /// <summary>
        /// Set current user inActive
        /// </summary>
        /// <param name="AD_User_ID"></param>
        /// <returns></returns>
        public int InActiveUser(int AD_User_ID)
        {
            return DB.ExecuteQuery("Update AD_User Set IsActive='N' WHERE AD_User_ID=" + AD_User_ID, null, null);
        }

        /// <summary>
        /// Get all the roles of current User. if a role is assigned then it will be shown as checked otherwise unchecked
        /// </summary>
        /// <param name="AD_User_ID"></param>
        /// <param name="name"></param>
        /// <returns></returns>
        public List<RolesInfo> GetRoleInfo(int AD_User_ID, string name)
        {
            List<RolesInfo> rInfo = new List<RolesInfo>();

            int RoleWindowID = Convert.ToInt32(DB.ExecuteScalar("SELECT AD_Window_ID from AD_Window WHERE Name='Role'", null, null));

            if (!(bool)MRole.GetDefault(ctx).GetWindowAccess(RoleWindowID))
            {
                return rInfo;
            }

            int UserTableID = MTable.Get_Table_ID("AD_User");
            bool IsUpdate = true;
            String sql = "SELECT AD_Client_ID, AD_ORg_ID from AD_User WHERE AD_User_ID=" + AD_User_ID;
            DataSet ds = DB.ExecuteDataset(sql);
            if (ds != null && ds.Tables[0].Rows.Count > 0)
            {
                IsUpdate = MRole.GetDefault(ctx).CanUpdate(Convert.ToInt32(ds.Tables[0].Rows[0]["AD_Client_ID"]), Convert.ToInt32(ds.Tables[0].Rows[0]["AD_Org_ID"]), UserTableID, AD_User_ID, false);
            }






            sql = @"Select AD_Role.AD_Role_ID, AD_Role.Name from AD_Role WHERE AD_Role.AD_Client_ID=" + ctx.GetAD_Client_ID() + " AND AD_Role.AD_Role_ID > 0 AND  IsActive='Y'";


            //            string sql = @"SELECT AD_Role.AD_Role_ID,
            //                          AD_Role.Name
            //                        FROM AD_Role
            //                        JOIN ad_user_roles
            //
            //                        on AD_Role.AD_role_ID=ad_user_roles.AD_Role_ID
            //                    WHERE AD_User_Roles.IsActive='Y' AND AD_Role.IsActive='Y' AND  AD_User_Roles.AD_User_ID=" + ctx.GetAD_User_ID();

            if (name != null && name.Length > 0)
            {
                sql += " AND upper(AD_Role.Name) like ('%" + name.ToUpper().Replace("'", "''") + "%')";
            }

            sql += " ORDER BY upper(AD_Role.Name)";
            sql = MRole.GetDefault(ctx).AddAccessSQL(sql, "AD_Role", true, false);
            ds = DB.ExecuteDataset(sql);
            if (ds != null && ds.Tables[0].Rows.Count > 0)
            {

                for (int i = 0; i < ds.Tables[0].Rows.Count; i++)
                {
                    RolesInfo roleInfo = new RolesInfo();
                    roleInfo.AD_Role_ID = Convert.ToInt32(ds.Tables[0].Rows[i]["AD_Role_ID"]);
                    roleInfo.Name = Convert.ToString(ds.Tables[0].Rows[i]["Name"]);
                    roleInfo.IsAssignedToUser = false;
                    roleInfo.roleWindowID = RoleWindowID;
                    roleInfo.IsUpdate = IsUpdate;
                    rInfo.Add(roleInfo);
                }


                sql = "Select AD_Role_ID, IsActive from ad_user_roles where AD_User_ID=" + AD_User_ID;
                DataSet dsURoles = DB.ExecuteDataset(sql);
                if (dsURoles != null && dsURoles.Tables[0].Rows.Count > 0)
                {
                    for (int i = 0; i < dsURoles.Tables[0].Rows.Count; i++)
                    {
                        RolesInfo rrinfo = rInfo.Where(a => a.AD_Role_ID == Convert.ToInt32(dsURoles.Tables[0].Rows[i]["AD_Role_ID"])).FirstOrDefault();
                        if (rrinfo != null)
                        {
                            if (dsURoles.Tables[0].Rows[i]["IsActive"].ToString().Equals("Y"))
                            {
                                rrinfo.IsAssignedToUser = true;
                            }
                            else
                            {
                                rrinfo.IsAssignedToUser = false;
                            }
                        }
                    }
                }
            }

            rInfo = rInfo.OrderBy(a => !a.IsAssignedToUser).ToList();

            return rInfo;
        }

        /// <summary>
        /// Set User's Role Active/InActive in AD_User_Roles if already exist. If not exist for current role and user then create new entry.
        /// </summary>
        /// <param name="AD_User_ID"></param>
        /// <param name="roles"></param>
        public void UpdateUserRoles(int AD_User_ID, List<RolesInfo> roles)
        {
            string sql = "SELECT isActive, AD_Role_ID FROM AD_User_Roles WHERE AD_User_ID= " + AD_User_ID;
            DataSet ds = DB.ExecuteDataset(sql);

            StringBuilder setActive = new StringBuilder();
            StringBuilder setInActive = new StringBuilder();

            for (int i = 0; i < roles.Count; i++)
            {
                if (roles[i].IsAssignedToUser)
                {
                    if (ds != null && ds.Tables[0].Rows.Count > 0)
                    {
                        DataRow[] dr = ds.Tables[0].Select("AD_Role_ID=" + roles[i].AD_Role_ID);
                        if (dr != null && dr.Length > 0)
                        {
                            if (setActive.Length > 0)
                            {
                                setActive.Append(" OR ");
                            }
                            setActive.Append("(AD_Role_ID=" + roles[i].AD_Role_ID + " AND AD_User_ID=" + AD_User_ID + ")");
                        }
                        else
                        {
                            CreateNewUserRole(roles[i].AD_Role_ID, AD_User_ID);
                        }
                    }
                    else
                    {
                        CreateNewUserRole(roles[i].AD_Role_ID, AD_User_ID);
                    }
                }
                else
                {
                    DataRow[] dr = ds.Tables[0].Select("AD_Role_ID=" + roles[i].AD_Role_ID);
                    if (dr != null && dr.Length > 0)
                    {
                        if (setInActive.Length > 0)
                        {
                            setInActive.Append(" OR ");
                        }
                        setInActive.Append("(AD_Role_ID=" + roles[i].AD_Role_ID + " AND AD_User_ID=" + AD_User_ID + ")");
                    }
                }

            }

            if (setActive.Length > 0)
            {
                DB.ExecuteQuery("Update AD_User_Roles Set IsActive='Y' WHERE " + setActive.ToString(), null, null);
            }
            if (setInActive.Length > 0)
            {
                DB.ExecuteQuery("Update AD_User_Roles Set IsActive='N' WHERE " + setInActive.ToString(), null, null);
            }


        }

        /// <summary>
        /// Assign New Role to Current User.
        /// </summary>
        /// <param name="AD_Role_ID"></param>
        /// <param name="AD_User_ID"></param>
        private void CreateNewUserRole(int AD_Role_ID, int AD_User_ID)
        {
            MUserRoles role = new MUserRoles(ctx, 0, null);
            role.SetAD_Org_ID(ctx.GetAD_Org_ID());
            role.SetAD_Client_ID(ctx.GetAD_Client_ID());
            role.SetAD_User_ID(AD_User_ID);
            role.SetAD_Role_ID(AD_Role_ID);
            role.Save();
        }

        /// <summary>
        /// Get All the groups of current client. If a group is assigned to current role then it will be checked otherwise unchecked.
        /// </summary>
        /// <param name="AD_Role_ID"></param>
        /// <param name="name"></param>
        /// <returns></returns>
        public List<GroupInfo> GetGroupInfo(int AD_Role_ID, string name)
        {
            List<GroupInfo> gInfo = new List<GroupInfo>();
            int groupWindowID = Convert.ToInt32(DB.ExecuteScalar("SELECT AD_Window_ID from AD_Window WHERE Name='Group Rights'", null, null));

            if (MRole.GetDefault(ctx).GetWindowAccess(groupWindowID) == null || !(bool)MRole.GetDefault(ctx).GetWindowAccess(groupWindowID))
            {
                return gInfo;
            }

            string sql = @"SELECT Name, AD_GroupInfo_ID FROM AD_GroupInfo WHERE IsActive='Y'";

            if (!string.IsNullOrEmpty(name))
            {
                sql += " AND upper(Name) like ('%" + name.ToUpper().Replace("'", "''") + "%')";
            }

            sql += " ORDER BY upper(name) ";
            sql = MRole.GetDefault(ctx).AddAccessSQL(sql, "AD_GroupInfo", true, false);

            DataSet ds = DB.ExecuteDataset(sql);        // get All Groups.
            if (ds != null && ds.Tables[0].Rows.Count > 0)
            {
                for (int i = 0; i < ds.Tables[0].Rows.Count; i++)
                {
                    GroupInfo roleInfo = new GroupInfo();
                    roleInfo.AD_Group_ID = Convert.ToInt32(ds.Tables[0].Rows[i]["AD_GroupInfo_ID"]);
                    roleInfo.Name = Convert.ToString(ds.Tables[0].Rows[i]["Name"]);
                    roleInfo.IsAssignedToUser = false;
                    roleInfo.GroupWindowID = groupWindowID;
                    gInfo.Add(roleInfo);
                }
            }

            sql = "select ad_role_group.AD_GroupInfo_ID,ad_role_group.IsActive from ad_role_group join AD_GroupInfo on ad_role_group.AD_GroupInfo_ID=AD_GroupInfo.AD_GroupInfo_ID WHERE  ad_role_group.AD_Role_ID=" + AD_Role_ID;
            if (!string.IsNullOrEmpty(name))
            {
                sql += " AND upper(AD_GroupInfo.Name) like ('%" + name.ToUpper().Replace("'", "''") + "%')";
            }

            sql = MRole.GetDefault(ctx).AddAccessSQL(sql, "AD_GroupInfo", true, false);

            DataSet dsURoles = DB.ExecuteDataset(sql);                  // Get All groups that are assigned to current Role...
            if (dsURoles != null && dsURoles.Tables[0].Rows.Count > 0)
            {
                for (int i = 0; i < dsURoles.Tables[0].Rows.Count; i++)
                {
                    GroupInfo ginofs = gInfo.Where(a => a.AD_Group_ID == Convert.ToInt32(dsURoles.Tables[0].Rows[i]["AD_GroupInfo_ID"])).FirstOrDefault();

                    if (ginofs != null)
                    {
                        if (dsURoles.Tables[0].Rows[i]["IsActive"].ToString().Equals("Y"))      // if a group is assigned to current role, then show it as checked
                        {
                            ginofs.IsAssignedToUser = true;
                        }
                        else
                        {
                            ginofs.IsAssignedToUser = false;
                        }
                    }
                }
            }

            gInfo = gInfo.OrderBy(a => !a.IsAssignedToUser).ToList();       // Show assigned Users on the Top.

            return gInfo;
        }

        /// <summary>
        /// Assign/UnAssign group to roles.
        /// </summary>
        /// <param name="AD_Role_ID"></param>
        /// <param name="groups"></param>
        public void UpdateUserGroup(int AD_Role_ID, List<GroupInfo> groups)
        {
            string sql = " select isActive,ad_groupinfo_id from ad_role_group where AD_Role_ID =" + AD_Role_ID;
            DataSet ds = DB.ExecuteDataset(sql);

            StringBuilder setActive = new StringBuilder();
            StringBuilder setInActive = new StringBuilder();

            // groups ticked / being un-ticked in this request: a window another group still grants is not withdrawn
            HashSet<int> ticked = new HashSet<int>();
            HashSet<int> leaving = new HashSet<int>();
            for (int i = 0; i < groups.Count; i++)
            {
                if (groups[i].IsAssignedToUser)
                    ticked.Add(groups[i].AD_Group_ID);
                else if (ds != null && ds.Tables[0].Select("AD_GroupInfo_ID=" + groups[i].AD_Group_ID).Length > 0)
                    leaving.Add(groups[i].AD_Group_ID);
            }

            for (int i = 0; i < groups.Count; i++)
            {
                bool newGroupCreated = false;
                bool reactivated = false;
                if (groups[i].IsAssignedToUser)
                {
                    if (ds != null && ds.Tables[0].Rows.Count > 0)      // if current group is assigned to role 
                    {
                        DataRow[] dr = ds.Tables[0].Select("AD_GroupInfo_ID=" + groups[i].AD_Group_ID);
                        if (dr != null && dr.Length > 0)            // check if assigned group was inActive AD_Role_Group then Active it.
                        {
                            if (setActive.Length > 0)
                            {
                                setActive.Append(" OR ");
                            }
                            setActive.Append("(AD_GroupInfo_ID=" + groups[i].AD_Group_ID + " AND AD_Role_ID=" + AD_Role_ID + ")");
                            reactivated = !"Y".Equals(Util.GetValueOfString(dr[0]["IsActive"]));
                        }
                        else
                        {
                            CreateNewUserGroup(AD_Role_ID, groups[i].AD_Group_ID);  // else create new role group
                            newGroupCreated = true;
                        }
                    }
                    else
                    {
                        CreateNewUserGroup(AD_Role_ID, groups[i].AD_Group_ID);  // else create new role group
                        newGroupCreated = true;
                    }
                }
                else// if current is group is unchecked..
                {
                    DataRow[] dr = ds.Tables[0].Select("AD_GroupInfo_ID=" + groups[i].AD_Group_ID);
                    if (dr != null && dr.Length > 0)        // if group is already assigned and now marked unchecked, then delete it from AD_Role_Group
                    {
                        if (setInActive.Length > 0)
                        {
                            setInActive.Append(" OR ");
                        }
                        setInActive.Append("(AD_GroupInfo_ID=" + groups[i].AD_Group_ID + " AND AD_Role_ID=" + AD_Role_ID + ")");
                    }
                }

                DataRow[] drr = ds.Tables[0].Select("AD_GroupInfo_ID=" + groups[i].AD_Group_ID);
                if ((drr != null && drr.Length > 0) || newGroupCreated)     // update group's window/ form/process/workflow    OR      window Create new entry in window/ form/process/workflow
                {
                    // un-ticked: withdraw the group's own grants; newly ticked: grant; still ticked: only add missing access
                    GroupAccessMode mode = !groups[i].IsAssignedToUser ? GroupAccessMode.Withdraw
                        : (newGroupCreated || reactivated) ? GroupAccessMode.Grant : GroupAccessMode.AddMissing;
                    foreach (GroupAccessType type in GetGroupAccessTypes())
                    {
                        ApplyGroupAccess(type, groups[i].AD_Group_ID, AD_Role_ID, mode, ticked, leaving);
                    }
                }

            }

            if (setActive.Length > 0)
            {
                DB.ExecuteQuery("Update AD_Role_Group Set IsActive='Y' WHERE " + setActive.ToString(), null, null);
            }
            if (setInActive.Length > 0)
            {
                //DB.ExecuteQuery("Update AD_Role_Group Set IsActive='N' WHERE " + setInActive.ToString(), null, null);
                DB.ExecuteQuery("DELETE FROM AD_Role_Group WHERE " + setInActive.ToString(), null, null);
            }
            //}


        }

        /// <summary>
        /// Assign Role to group
        /// </summary>
        /// <param name="AD_Role_ID"></param>
        /// <param name="AD_Group_ID"></param>
        private void CreateNewUserGroup(int AD_Role_ID, int AD_Group_ID)
        {
            X_AD_Role_Group role = new X_AD_Role_Group(ctx, 0, null);
            role.SetAD_Org_ID(ctx.GetAD_Org_ID());
            role.SetAD_Client_ID(ctx.GetAD_Client_ID());
            role.SetAD_Role_ID(AD_Role_ID);
            role.SetAD_GroupInfo_ID(AD_Group_ID);
            role.Save();
        }

        /* ------------------------------------------------------------------------------------------------
         * Group -> role access (window, form, process, widget, workflow)                     (CODE_DEFECTS d-107)
         *
         * The access tables do not record where a row came from, and there is no column for it. A row counts
         * as granted BY a group when its Created matches the role's AD_Role_Group.Created for that group:
         * rows this code creates or (re)activates for a group are stamped with exactly that value, and rows
         * made by the earlier code were created right after it (GROUP_GRANT_WINDOW_SECONDS).
         * - Grant (group newly ticked): create missing access; re-activate inactive access (it granted nothing);
         *   access that is already active (direct, or from another group) is never changed - no widening,
         *   no narrowing of IsReadWrite.
         * - AddMissing (group still ticked, saved again): only create missing access; nothing existing changes.
         * - Withdraw (group un-ticked): only access granted by this group. When another group the role keeps
         *   still contains the same item, the access stays and is handed over to that group; otherwise it is
         *   deactivated. Direct access (or access from before the group was assigned) is never touched.
         * ------------------------------------------------------------------------------------------------ */

        private const int GROUP_GRANT_WINDOW_SECONDS = 120;

        private enum GroupAccessMode { Grant, AddMissing, Withdraw }

        /// <summary>One kind of access a group can carry to a role.</summary>
        private class GroupAccessType
        {
            public string AccessTable;          // e.g. AD_Window_Access
            public string GroupTable;           // e.g. AD_Group_Window
            public string KeyColumn;            // e.g. AD_Window_ID
            public bool HasReadWrite;           // access table has IsReadWrite (widget access has not)
            public bool GroupLineReadWrite;     // group line carries its own IsReadWrite (windows)
            public Func<int, int, bool, bool> Create;   // (record id, role id, read-write) => saved
        }

        private List<GroupAccessType> GetGroupAccessTypes()
        {
            return new List<GroupAccessType>
            {
                new GroupAccessType { AccessTable = "AD_Window_Access", GroupTable = "AD_Group_Window", KeyColumn = "AD_Window_ID",
                    HasReadWrite = true, GroupLineReadWrite = true, Create = CreateWindowAccess },
                new GroupAccessType { AccessTable = "AD_Form_Access", GroupTable = "AD_Group_Form", KeyColumn = "AD_Form_ID",
                    HasReadWrite = true, Create = CreateFormAccess },
                new GroupAccessType { AccessTable = "AD_Process_Access", GroupTable = "AD_Group_Process", KeyColumn = "AD_Process_ID",
                    HasReadWrite = true, Create = CreateProcessAccess },
                new GroupAccessType { AccessTable = "AD_Widget_Access", GroupTable = "AD_Group_Widget", KeyColumn = "AD_Widget_ID",
                    HasReadWrite = false, Create = CreateWidgetAccess },
                new GroupAccessType { AccessTable = "AD_Workflow_Access", GroupTable = "AD_Group_Workflow", KeyColumn = "AD_Workflow_ID",
                    HasReadWrite = true, Create = CreateWorkflowAccess },
            };
        }

        /// <summary>SQL value: the role's assignment time of a group (the provenance stamp)</summary>
        private static string GroupStampSql(int AD_Group_ID, int AD_Role_ID)
        {
            return "(SELECT MAX(Created) FROM AD_Role_Group WHERE AD_Role_ID=" + AD_Role_ID + " AND AD_GroupInfo_ID=" + AD_Group_ID + ")";
        }

        /// <summary>
        /// Apply one group's items of one access type to a role (see the block comment above).
        /// </summary>
        /// <param name="ticked">groups ticked in this request</param>
        /// <param name="leaving">groups being un-ticked in this request</param>
        private void ApplyGroupAccess(GroupAccessType t, int AD_Group_ID, int AD_Role_ID, GroupAccessMode mode,
            HashSet<int> ticked, HashSet<int> leaving)
        {
            bool withdraw = mode == GroupAccessMode.Withdraw;

            // group lines: active ones to grant; all of them to withdraw (a line deactivated later was still granted)
            string sql = "SELECT " + t.KeyColumn + (t.GroupLineReadWrite ? ", IsReadWrite" : "") + " FROM " + t.GroupTable
                + " WHERE AD_GroupInfo_ID=" + AD_Group_ID + (withdraw ? "" : " AND IsActive='Y'");
            DataSet ds = DB.ExecuteDataset(sql);
            if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                return;

            Dictionary<int, bool> lines = new Dictionary<int, bool>();     // id -> read-write to grant
            foreach (DataRow r in ds.Tables[0].Rows)
            {
                if (r[t.KeyColumn] == null || r[t.KeyColumn] == DBNull.Value)
                    continue;
                lines[Convert.ToInt32(r[t.KeyColumn])] = !t.GroupLineReadWrite || "Y".Equals(Util.GetValueOfString(r["IsReadWrite"]));
            }
            if (lines.Count == 0)
                return;

            // the role's current access to those items, with this group's assignment time
            sql = "SELECT a." + t.KeyColumn + ", a.IsActive, a.Created, rg.Created AS GroupCreated FROM " + t.AccessTable + " a"
                + " LEFT OUTER JOIN AD_Role_Group rg ON (rg.AD_Role_ID=a.AD_Role_ID AND rg.AD_GroupInfo_ID=" + AD_Group_ID + ")"
                + " WHERE a.AD_Role_ID=" + AD_Role_ID + " AND a." + t.KeyColumn + " IN (" + string.Join(",", lines.Keys) + ")";
            ds = DB.ExecuteDataset(sql);
            Dictionary<int, DataRow> access = new Dictionary<int, DataRow>();
            if (ds != null && ds.Tables.Count > 0)
            {
                foreach (DataRow r in ds.Tables[0].Rows)
                    access[Convert.ToInt32(r[t.KeyColumn])] = r;
            }

            string where = " WHERE AD_Role_ID=" + AD_Role_ID + " AND " + t.KeyColumn + "=";
            foreach (KeyValuePair<int, bool> line in lines)
            {
                DataRow row;
                access.TryGetValue(line.Key, out row);
                bool active = row != null && "Y".Equals(Util.GetValueOfString(row["IsActive"]));
                string rw = line.Value ? "Y" : "N";

                if (!withdraw)
                {
                    if (row == null)
                    {
                        // new access: from this group
                        if (t.Create(line.Key, AD_Role_ID, line.Value))
                        {
                            DB.ExecuteQuery("UPDATE " + t.AccessTable + " SET Created=" + GroupStampSql(AD_Group_ID, AD_Role_ID)
                                + where + line.Key, null, null);
                        }
                    }
                    else if (!active && mode == GroupAccessMode.Grant)
                    {
                        // inactive access grants nothing: the group grants it now (and owns it)
                        DB.ExecuteQuery("UPDATE " + t.AccessTable + " SET IsActive='Y'"
                            + (t.HasReadWrite ? ", IsReadWrite='" + rw + "'" : "")
                            + ", Created=" + GroupStampSql(AD_Group_ID, AD_Role_ID)
                            + where + line.Key, null, null);
                    }
                    // active access: direct or another group's - left exactly as it is
                    continue;
                }

                // withdraw: only active access this group granted
                if (!active || !IsGrantedByGroup(row))
                    continue;

                int otherGroup = GetOtherGroupGranting(t, AD_Role_ID, AD_Group_ID, line.Key, ticked, leaving);
                if (otherGroup > 0)
                {
                    // still granted by another group of the role: hand it over, keep the access
                    DB.ExecuteQuery("UPDATE " + t.AccessTable + " SET Created=" + GroupStampSql(otherGroup, AD_Role_ID)
                        + where + line.Key, null, null);
                }
                else
                {
                    DB.ExecuteQuery("UPDATE " + t.AccessTable + " SET IsActive='N'" + (t.HasReadWrite ? ", IsReadWrite='N'" : "")
                        + where + line.Key, null, null);
                }
            }
        }

        /// <summary>access row created (or stamped) by its group's assignment, not before it</summary>
        private static bool IsGrantedByGroup(DataRow row)
        {
            if (row["Created"] == DBNull.Value || row["GroupCreated"] == DBNull.Value)
                return false;
            double seconds = (Convert.ToDateTime(row["Created"]) - Convert.ToDateTime(row["GroupCreated"])).TotalSeconds;
            return seconds >= 0 && seconds <= GROUP_GRANT_WINDOW_SECONDS;
        }

        /// <summary>
        /// Another group the role keeps after this request whose active line grants the same item; 0 if none.
        /// </summary>
        private int GetOtherGroupGranting(GroupAccessType t, int AD_Role_ID, int AD_Group_ID, int recordID,
            HashSet<int> ticked, HashSet<int> leaving)
        {
            List<int> excluded = new List<int>(leaving);
            excluded.Add(AD_Group_ID);
            string keep = ticked.Count > 0 ? " OR rg.AD_GroupInfo_ID IN (" + string.Join(",", ticked) + ")" : "";
            string sql = "SELECT rg.AD_GroupInfo_ID FROM AD_Role_Group rg"
                + " INNER JOIN " + t.GroupTable + " gl ON (gl.AD_GroupInfo_ID=rg.AD_GroupInfo_ID AND gl.IsActive='Y')"
                + " WHERE rg.AD_Role_ID=" + AD_Role_ID + " AND gl." + t.KeyColumn + "=" + recordID
                + " AND rg.AD_GroupInfo_ID NOT IN (" + string.Join(",", excluded) + ")"
                + " AND (rg.IsActive='Y'" + keep + ")"
                + " ORDER BY rg.Created";
            return Util.GetValueOfInt(DB.ExecuteScalar(sql, null, null));
        }

        private bool CreateWindowAccess(int AD_Window_ID, int AD_Role_ID, bool readWrite)
        {
            MWindowAccess wAccess = new MWindowAccess(new MWindow(ctx, AD_Window_ID, null), AD_Role_ID);
            wAccess.SetAD_Client_ID(ctx.GetAD_Client_ID());
            wAccess.SetAD_Org_ID(ctx.GetAD_Org_ID());
            wAccess.SetAD_Role_ID(AD_Role_ID);
            wAccess.SetAD_Window_ID(AD_Window_ID);
            wAccess.SetIsActive(true);
            wAccess.SetIsReadWrite(readWrite);   // from the group's window line
            return wAccess.Save();
        }

        private bool CreateFormAccess(int AD_Form_ID, int AD_Role_ID, bool readWrite)
        {
            MFormAccess fAccess = new MFormAccess(new MForm(ctx, AD_Form_ID, null), AD_Role_ID);
            fAccess.SetAD_Client_ID(ctx.GetAD_Client_ID());
            fAccess.SetAD_Org_ID(ctx.GetAD_Org_ID());
            fAccess.SetAD_Role_ID(AD_Role_ID);
            fAccess.SetAD_Form_ID(AD_Form_ID);
            fAccess.SetIsReadWrite(readWrite);
            return fAccess.Save();
        }

        private bool CreateProcessAccess(int AD_Process_ID, int AD_Role_ID, bool readWrite)
        {
            MProcessAccess pAccess = new MProcessAccess(new MProcess(ctx, AD_Process_ID, null), AD_Role_ID);
            pAccess.SetAD_Client_ID(ctx.GetAD_Client_ID());
            pAccess.SetAD_Org_ID(ctx.GetAD_Org_ID());
            pAccess.SetAD_Role_ID(AD_Role_ID);
            pAccess.SetAD_Process_ID(AD_Process_ID);
            pAccess.SetIsReadWrite(readWrite);
            return pAccess.Save();
        }

        private bool CreateWidgetAccess(int AD_Widget_ID, int AD_Role_ID, bool readWrite)
        {
            MWidgetAccess wAccess = new MWidgetAccess(new MWidget(ctx, AD_Widget_ID, null), AD_Role_ID);
            wAccess.SetAD_Client_ID(ctx.GetAD_Client_ID());
            wAccess.SetAD_Org_ID(ctx.GetAD_Org_ID());
            wAccess.SetAD_Role_ID(AD_Role_ID);
            wAccess.SetAD_Widget_ID(AD_Widget_ID);
            wAccess.SetIsActive(true);
            return wAccess.Save();
        }

        private bool CreateWorkflowAccess(int AD_Workflow_ID, int AD_Role_ID, bool readWrite)
        {
            MWorkflowAccess wAccess = new MWorkflowAccess(new MWorkflow(ctx, AD_Workflow_ID, null), AD_Role_ID);
            wAccess.SetAD_Client_ID(ctx.GetAD_Client_ID());
            wAccess.SetAD_Org_ID(ctx.GetAD_Org_ID());
            wAccess.SetAD_Role_ID(AD_Role_ID);
            wAccess.SetAD_Workflow_ID(AD_Workflow_ID);
            wAccess.SetIsReadWrite(readWrite);
            return wAccess.Save();
        }

        /// <summary>
        /// Gets Name and ID of windows('User','Role', 'Group Rights')
        /// </summary>
        /// <returns></returns>
        public WindowID GetWindowIds()
        {
            WindowID wID = new WindowID();

            DataSet ds = DB.ExecuteDataset("SELECT name,AD_Window_ID from AD_Window where Name  In ( 'User','Role', 'Group Rights')");
            if (ds != null && ds.Tables[0].Rows.Count > 0)
            {
                for (int i = 0; i < ds.Tables[0].Rows.Count; i++)
                {
                    if ("User".Equals(ds.Tables[0].Rows[i]["Name"].ToString()))
                    {
                        wID.UserWindowID = Convert.ToInt32(ds.Tables[0].Rows[i]["AD_Window_ID"]);
                    }
                    else if ("Role".Equals(ds.Tables[0].Rows[i]["Name"].ToString()))
                    {
                        wID.RoleWindowID = Convert.ToInt32(ds.Tables[0].Rows[i]["AD_Window_ID"]);
                    }
                    if ("Group Rights".Equals(ds.Tables[0].Rows[i]["Name"].ToString()))
                    {
                        wID.GroupWindowID = Convert.ToInt32(ds.Tables[0].Rows[i]["AD_Window_ID"]);
                    }
                }
            }
            return wID;
        }

        /// <summary>
        /// Get Information of group like windows, forms, processes,Widgets, workflows it contained.
        /// </summary>
        /// <param name="groupID"></param>
        /// <returns></returns>
        public GroupChildInfo GetGroupInfo(int groupID)
        {
            GroupChildInfo gInfo = new GroupChildInfo();

            string sql = "SELECT Name, Description from AD_GroupInfo WHERE AD_GroupInfo_ID=" + groupID;
            sql = MRole.GetDefault(ctx).AddAccessSQL(sql, "AD_GroupInfo", true, false);

            DataSet ds = DB.ExecuteDataset(sql);
            if (ds == null || ds.Tables[0].Rows.Count == 0)
            {
                return gInfo;
            }
            if (ds.Tables[0].Rows[0]["Name"] != null)
            {
                gInfo.GroupName = ds.Tables[0].Rows[0]["Name"].ToString();
            }
            if (ds.Tables[0].Rows[0]["Description"] != null)
            {
                gInfo.Description = ds.Tables[0].Rows[0]["Description"].ToString();
            }


            sql = @"SELECT AD_WIndow.Name,AD_WIndow.AD_Window_ID FROM AD_Group_Window  JOIN AD_WIndow
                         ON AD_Group_Window.AD_Window_ID=AD_Window.AD_Window_ID
                         WHERE AD_Group_Window.IsActive='Y' AND AD_Group_Window.AD_GroupInfo_ID=" + groupID + " ORDER BY AD_WIndow.Name";

            ds = DB.ExecuteDataset(sql);

            StringBuilder windows = new StringBuilder();
            StringBuilder windowID = new StringBuilder();

            if (ds != null && ds.Tables[0].Rows.Count > 0)
            {
                for (int i = 0; i < ds.Tables[0].Rows.Count; i++)
                {
                    if (windows.Length > 0)
                    {
                        windows.Append(",  ");
                        windowID.Append(",  ");
                    }
                    windows.Append(ds.Tables[0].Rows[i]["Name"].ToString());
                    windowID.Append(Util.GetValueOfInt(ds.Tables[0].Rows[i]["AD_Window_ID"]));
                }
            }
            gInfo.WindowName = windows.ToString();

            sql = @"SELECT AD_Form.Name,AD_Form.AD_Form_ID FROM AD_Group_Form JOIN AD_Form
                     ON AD_Group_Form.AD_Form_ID=AD_Form.AD_Form_ID
                     WHERE AD_Group_Form.IsActive='Y' AND  AD_Group_Form.AD_GroupInfo_ID=" + groupID + " ORDER BY AD_Form.Name";



            ds = DB.ExecuteDataset(sql);

            StringBuilder forms = new StringBuilder();
            StringBuilder formID = new StringBuilder();
            if (ds != null && ds.Tables[0].Rows.Count > 0)
            {
                for (int i = 0; i < ds.Tables[0].Rows.Count; i++)
                {
                    if (forms.Length > 0)
                    {
                        forms.Append(",  ");
                        formID.Append(",  ");
                    }
                    forms.Append(ds.Tables[0].Rows[i]["Name"].ToString());
                    formID.Append(Util.GetValueOfInt(ds.Tables[0].Rows[i]["AD_Form_ID"]));
                }
            }

            gInfo.FormName = forms.ToString();

            sql = @"SELECT AD_Process.Name,AD_Process.AD_Process_ID FROM AD_Group_Process  JOIN AD_Process
                     ON AD_Group_Process.AD_Process_ID=AD_Process.AD_Process_ID
                     WHERE AD_Group_Process.IsActive='Y' AND AD_Group_Process.AD_GroupInfo_ID=" + groupID + " ORDER BY AD_Process.Name";

            ds = DB.ExecuteDataset(sql);

            StringBuilder processes = new StringBuilder();
            StringBuilder processID = new StringBuilder();
            if (ds != null && ds.Tables[0].Rows.Count > 0)
            {
                for (int i = 0; i < ds.Tables[0].Rows.Count; i++)
                {
                    if (processes.Length > 0)
                    {
                        processes.Append(",  ");
                        processID.Append(",  ");
                    }
                    processes.Append(ds.Tables[0].Rows[i]["Name"].ToString());
                    processID.Append(Util.GetValueOfInt(ds.Tables[0].Rows[i]["AD_Process_ID"]));
                }
            }
            gInfo.ProcessName = processes.ToString();

            sql = @"SELECT AD_Widget.Name,AD_Widget.AD_Widget_ID FROM AD_Group_Widget JOIN AD_Widget
                     ON AD_Group_Widget.AD_Widget_ID=AD_Widget.AD_Widget_ID
                     WHERE AD_Group_Widget.IsActive='Y' AND AD_Group_Widget.AD_GroupInfo_ID=" + groupID + " ORDER BY AD_Widget.Name";

            ds = DB.ExecuteDataset(sql);

            StringBuilder widgets = new StringBuilder();
            StringBuilder widgetID = new StringBuilder();
            if (ds != null && ds.Tables[0].Rows.Count > 0)
            {
                for (int i = 0; i < ds.Tables[0].Rows.Count; i++)
                {
                    if (widgets.Length > 0)
                    {
                        widgets.Append(",  ");
                        widgetID.Append(",  ");
                    }
                    widgets.Append(ds.Tables[0].Rows[i]["Name"].ToString());
                    widgetID.Append(Util.GetValueOfInt(ds.Tables[0].Rows[i]["AD_Widget_ID"]));
                }
            }
            gInfo.WidgetName = widgets.ToString();


            sql = @"SELECT AD_workflow.Name,AD_workflow.AD_workflow_ID FROM AD_Group_workflow  JOIN AD_workflow
                     ON AD_Group_workflow.AD_workflow_ID=AD_workflow.AD_workflow_ID
                     WHERE AD_Group_workflow.IsActive='Y' AND AD_Group_workflow.AD_GroupInfo_ID=" + groupID + " ORDER BY AD_workflow.Name";

            ds = DB.ExecuteDataset(sql);

            StringBuilder workflows = new StringBuilder();
            StringBuilder workflowsID = new StringBuilder();
            if (ds != null && ds.Tables[0].Rows.Count > 0)
            {
                for (int i = 0; i < ds.Tables[0].Rows.Count; i++)
                {
                    if (workflows.Length > 0)
                    {
                        workflows.Append(",  ");
                        workflowsID.Append(",  ");
                    }
                    workflows.Append(ds.Tables[0].Rows[i]["Name"].ToString());
                    workflowsID.Append(Util.GetValueOfInt(ds.Tables[0].Rows[i]["AD_workflow_ID"]));
                }
            }
            gInfo.WorkflowName = workflows.ToString();

            //Getting the processes, forms and workflows which is available but not displaying on window.

            if (windowID.Length > 0)
            {
                sql = $@"SELECT DISTINCT PR.Name FROM AD_Process PR
                      INNER JOIN AD_Column CM ON (CM.AD_Process_ID=PR.AD_Process_ID)
                      INNER JOIN AD_Table TB ON (CM.AD_Table_ID = TB.AD_Table_ID)
                      INNER JOIN AD_Tab TL ON (TB.AD_Table_ID = TL.AD_Table_ID)
                      INNER JOIN AD_Window WD ON (TL.AD_Window_ID = WD.AD_Window_ID)
                      WHERE WD.AD_Window_ID IN ({ windowID }) AND CM.IsActive='Y'";

                if (processID.Length > 0)
                {
                    sql += " AND CM.AD_Process_ID NOT IN (" + processID + ")";
                }

                sql += $@" UNION
                            SELECT DISTINCT PR.Name FROM AD_Process PR
                               INNER JOIN AD_WF_Node ND ON (PR.AD_Process_ID = ND.AD_Process_ID)
                               INNER JOIN AD_Workflow WF ON (ND.AD_Workflow_ID = WF.AD_Workflow_ID)
                               INNER JOIN AD_Table TL ON (TL.AD_Table_ID = WF.AD_Table_ID)
                               INNER JOIN AD_Tab TB ON (TB.AD_Table_ID = TL.AD_Table_ID)
                               INNER JOIN AD_Window WD ON (TL.AD_Window_ID = WD.AD_Window_ID)
                               WHERE WF.AD_Workflow_ID > 0 AND ND.IsActive ='Y'
                               AND WD.AD_Window_ID IN ({ windowID })";
                if (processID.Length > 0)
                {
                    sql += " AND PR.AD_Process_ID NOT IN (" + processID + ")";
                }

                ds = DB.ExecuteDataset(sql);

                StringBuilder processNotBind = new StringBuilder();
                if (ds == null || ds.Tables[0].Rows.Count > 0)
                {
                    for (int i = 0; i < ds.Tables[0].Rows.Count; i++)
                    {
                        if (processNotBind.Length > 0)
                        {
                            processNotBind.Append(",  ");
                        }
                        processNotBind.Append(ds.Tables[0].Rows[i]["Name"].ToString());
                    }
                }
                gInfo.processNotBinded = processNotBind.ToString();

                sql = $@"SELECT DISTINCT FM.Name FROM AD_Form FM
                      INNER JOIN AD_Column CM ON(CM.AD_Form_ID = FM.AD_Form_ID)
                      INNER JOIN AD_Table TB ON(CM.AD_Table_ID = TB.AD_Table_ID)
                      INNER JOIN AD_Tab TL ON(TB.AD_Table_ID = TL.AD_Table_ID)
                      INNER JOIN AD_Window WD ON(TL.AD_Window_ID = WD.AD_Window_ID)
                      WHERE WD.AD_Window_ID IN ({ windowID }) AND CM.IsActive='Y'";
                if (formID.Length > 0)
                {
                    sql += " AND CM.AD_Form_ID NOT IN (" + formID + ")";
                }

                ds = DB.ExecuteDataset(sql);

                StringBuilder fromNotBind = new StringBuilder();
                if (ds == null || ds.Tables[0].Rows.Count > 0)
                {
                    for (int i = 0; i < ds.Tables[0].Rows.Count; i++)
                    {
                        if (fromNotBind.Length > 0)
                        {
                            fromNotBind.Append(",  ");
                        }
                        fromNotBind.Append(ds.Tables[0].Rows[i]["Name"].ToString());
                    }
                }
                gInfo.formNotBinded = fromNotBind.ToString();

                string[] parts = windowID.ToString().Split(',');
                for (int i = 0; i < parts.Length; i++)
                {
                    parts[i] = parts[i].Trim();
                }

                string strWinID = string.Join("|", parts);

                sql = $@"SELECT DISTINCT WG.Name FROM AD_Widget WG
                       LEFT JOIN AD_Window WD ON (CAST(WD.AD_Window_ID AS NVARCHAR2(1000)) = WG.AD_Window_ID) 
                      WHERE REGEXP_LIKE(WG.AD_Window_ID, '(^|,)({strWinID})(,|$)') AND WG.IsActive='Y'";

                if (VAdvantage.DataBase.DB.IsPostgreSQL())
                {
                    sql = $@"SELECT DISTINCT WG.Name FROM AD_Widget WG 
                          LEFT JOIN AD_Window WD ON (CAST(WD.AD_Window_ID AS TEXT) = WG.AD_Window_ID)
                           WHERE WG.AD_Window_ID ~ '(^|,)({strWinID})(,|$)'AND WG.IsActive = 'Y'";
                }
                    if (widgetID.Length > 0)
                {
                    sql += " AND WG.AD_Widget_ID NOT IN (" + widgetID + ")";
                }

                ds = DB.ExecuteDataset(sql);

                StringBuilder widgetNotBind = new StringBuilder();
                if (ds == null || ds.Tables[0].Rows.Count > 0)
                {
                    for (int i = 0; i < ds.Tables[0].Rows.Count; i++)
                    {
                        if (widgetNotBind.Length > 0)
                        {
                            widgetNotBind.Append(",  ");
                        }
                        widgetNotBind.Append(ds.Tables[0].Rows[i]["Name"].ToString());
                    }
                }
                gInfo.WidgetNotBinded = widgetNotBind.ToString();


                sql = $@"SELECT DISTINCT WF.Name FROM AD_Workflow WF
                      INNER JOIN AD_Table TL ON (TL.AD_Table_ID = WF.AD_Table_ID)
                      INNER JOIN AD_Tab TB ON (TB.AD_Table_ID = TL.AD_Table_ID)
                      INNER JOIN AD_Window WD ON (TL.AD_Window_ID = WD.AD_Window_ID)
                      WHERE WF.AD_Workflow_ID > 0 AND WD.IsActive ='Y'
                      AND WD.AD_Window_ID IN ({ windowID })";
                if (workflowsID.Length > 0)
                {
                    sql += " AND WF.AD_Workflow_ID NOT IN (" + workflowsID + ")";
                }

                sql += $@" UNION
                            SELECT DISTINCT WF.Name FROM AD_Workflow WF
                               INNER JOIN AD_Process PR ON(PR.AD_Workflow_ID = WF.AD_Workflow_ID)
                               INNER JOIN AD_Column CM ON(CM.AD_Process_ID = PR.AD_Process_ID)
                               INNER JOIN AD_Table TL ON (TL.AD_Table_ID = WF.AD_Table_ID)
                               INNER JOIN AD_Tab TB ON (TB.AD_Table_ID = TL.AD_Table_ID)
                               INNER JOIN AD_Window WD ON (TL.AD_Window_ID = WD.AD_Window_ID)
                               WHERE WF.AD_Workflow_ID > 0 AND WD.IsActive ='Y'
                               AND WD.AD_Window_ID IN ({ windowID })";
                if (workflowsID.Length > 0)
                {
                    sql += " AND WF.AD_Workflow_ID NOT IN (" + workflowsID + ")";
                }

                ds = DB.ExecuteDataset(sql);

                StringBuilder workflowNotBind = new StringBuilder();
                if (ds == null || ds.Tables[0].Rows.Count > 0)
                {
                    for (int i = 0; i < ds.Tables[0].Rows.Count; i++)
                    {
                        if (workflowNotBind.Length > 0)
                        {
                            workflowNotBind.Append(",  ");
                        }
                        workflowNotBind.Append(ds.Tables[0].Rows[i]["Name"].ToString());
                    }
                }
                gInfo.workflowNotBinded = workflowNotBind.ToString();

            }

            return gInfo;

        }

        /// <summary>
        /// Create New Role
        /// </summary>
        /// <param name="Name"></param>
        /// <param name="userLevel"></param>
        /// <param name="OrgID"></param>
        /// <returns></returns>
        public String AddNewRole(string Name, string userLevel, List<int> OrgID)
        {

            string info = "";
            string msg;
            int AD_Role_Table_ID = Convert.ToInt32(DB.ExecuteScalar("SELECT AD_Table_ID FROM AD_Table WHERE TableName='AD_Role'", null, null));

            try
            {
                string sql = @"SELECT AD_Column_ID,ColumnName,
                                  defaultvalue
                                FROM AD_Column
                                WHERE AD_Table_ID =" + AD_Role_Table_ID + @"
                                AND isActive      ='Y'
                                AND defaultvalue IS NOT NULL";

                DataSet ds = DB.ExecuteDataset(sql);                    // Get Default Values
                if (ds == null || ds.Tables[0].Rows.Count == 0)
                {
                    return VAdvantage.Utility.Msg.GetMsg(ctx, "DefaultValueNotFound");
                }

                MRole role = new MRole(ctx, 0, null);

                for (int i = 0; i < ds.Tables[0].Rows.Count; i++)           // Setting Default Values 
                {
                    string value = ds.Tables[0].Rows[i]["DefaultValue"].ToString();

                    if (value.StartsWith("@"))
                    {
                        value = value.Substring(0, value.Length - 1);
                        string columnName = value.Substring(value.IndexOf("@") + 1);
                        value = ctx.GetContext(columnName);	// get global context
                    }
                    role.Set_Value(ds.Tables[0].Rows[i]["ColumnName"].ToString(), value);
                }
                role.SetIsManual(true);
                role.SetName(Name);
                role.SetUserLevel(userLevel);
                if (role.Save())
                {
                    if (OrgID != null)
                    {
                        for (int i = 0; i < OrgID.Count; i++)           // Assigning org access to role
                        {
                            MOrg org = new MOrg(ctx, OrgID[i], null);
                            MRoleOrgAccess roles = new MRoleOrgAccess(org, role.GetAD_Role_ID());
                            roles.SetAD_Client_ID(ctx.GetAD_Client_ID());
                            roles.SetAD_Org_ID(OrgID[i]);
                            roles.SetIsReadOnly(false);
                            roles.Save();
                        }

                    }

                }
                else
                {
                    ValueNamePair ppE = VAdvantage.Logging.VLogger.RetrieveError();

                    if (ppE != null)
                    {
                        msg = ppE.GetValue();
                        info = ppE.GetName();
                    }
                }



                return info;
            }
            catch (Exception ex)
            {

                return ex.Message;
            }


            //rr.Set_Value(




        }

        /// <summary>
        /// Get User levels to assign to role.
        /// </summary>
        /// <returns></returns>
        public List<KeyVal> GetUserLevel()
        {
            List<KeyVal> keyval = new List<KeyVal>();

            string sql = @"SELECT AD_Ref_List.value,
                                      AD_Ref_List.Name
                                    FROM AD_Ref_List
                                    JOIN ad_reference
                                    ON ad_reference.ad_reference_id = ad_ref_list.ad_reference_id
                                    WHERE ad_reference.Name         ='AD_Role User Level'
                                    ORDER BY AD_Ref_List_ID";
            DataSet ds = DB.ExecuteDataset(sql);
            if (ds != null && ds.Tables[0].Rows.Count > 0)
            {
                for (int i = 0; i < ds.Tables[0].Rows.Count; i++)
                {
                    if (ctx.GetAD_Client_ID() > 0 && ds.Tables[0].Rows[i]["value"].ToString() == "S  ")
                    {
                        continue;
                    }
                    KeyVal ke = new KeyVal()
                    {
                        ID = ds.Tables[0].Rows[i]["value"].ToString(),
                        Name = ds.Tables[0].Rows[i]["Name"].ToString()
                    };
                    keyval.Add(ke);
                }
            }
            return keyval;
        }


    }

    public class UserData
    {
        public List<UserInfo> UserInfo { get; set; }

    }

    public class UserInfo
    {
        public string Username { get; set; }
        public int AD_UserID { get; set; }
        public int AD_OrgID { get; set; }
        public int AD_ClientID { get; set; }
        public string Email { get; set; }
        public string Country { get; set; }
        public bool IsActive { get; set; }
        public bool IsUpdate { get; set; }
        public string UserImage { get; set; }
        public int UserTableID { get; set; }
        public int UserWindowID { get; set; }
        public bool HasAccess { get; set; }
    }

    public class RolesInfo
    {
        public int AD_Role_ID { get; set; }
        public string Name { get; set; }
        public bool IsAssignedToUser { get; set; }
        public int roleWindowID { get; set; }
        public bool IsUpdate { get; set; }

        /*  These will be used for Gmail Contacts Settings */
        public int UserID { get; set; }
        public string Password { get; set; }
        public string ConnectionProfile { get; set; }
        /*      */
    }

    public class GroupInfo
    {
        public int AD_Group_ID { get; set; }
        public string Name { get; set; }
        public bool IsAssignedToUser { get; set; }
        public int GroupWindowID { get; set; }
    }

    public class WindowID
    {
        public int UserWindowID { get; set; }
        public int RoleWindowID { get; set; }
        public int GroupWindowID { get; set; }
    }

    public class GroupChildInfo
    {
        public string GroupName { get; set; }
        public string Description { get; set; }
        public string WindowName { get; set; }
        public string FormName { get; set; }
        public string ProcessName { get; set; }
        public string WidgetName { get; set; }
        public string WorkflowName { get; set; }
        public string processNotBinded { get; set; }
        public string formNotBinded { get; set; }
        public string WidgetNotBinded { get; set; }
        public string workflowNotBinded { get; set; }
    }

    public class KeyVal
    {
        public string Name { get; set; }
        public string ID { get; set; }
    }

    public class WindowRole
    {
        public bool IsActive { get; set; }
        public bool IsReadWrite { get; set; }
    }

}