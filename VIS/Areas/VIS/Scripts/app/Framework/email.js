//; vis = window.VACOM || {};
; (function (VIS, $) {

    function Email(to, _curtab, _curGC, Record_ID, isEmail, isWindowForm, tableID, body, subject, attchID) {

        //local variables          
        this.frame = null;
        this.windowNo = VIS.Env.getWindowNo();
        var ctx = VIS.Env.getCtx();
        var ch = null;
        var bpColumnName = "C_BPARTNER_ID";
        var rowsSource = null;
        var rowsSingleView = null;
        var selectedTemplateID = 0;
        var formatName;
        var saveForAllWindows;
        var lstLatestFiles = [];
        var oldFiles = [];
        var dLAContent = null;
        var dOldAtt = null;
        var dOAContent = null;
        var attachmentID = 0;
        if (attchID) {
            attachmentID = attchID;
        }

        //Is used to hide buttons of select file and upload , if it is set true then attachment design wil be changed
        var newdesign = true;
        // used to check email entered in inputs are valid or not
        var hsaValidinputmails = false;
        //  var dOAContent = null;

        var currentTable_ID = 0;
        var selectedValues = [];
        var callingFromOutsideofWindow = false;
        var filesforAttachmentforOpenFormat = [];
        var filesforAttachmentforNewAttachment = [];
        //var attachmentContainerOpen = false;

        // Design variables        //contains Field names of tab on left side
        var $ulFieldNames = null;
        var $root = null;
        var $leftDiv = null;
        var $middleDiv = null;
        var $rightDiv = null;
        var $attachDmsDoc = null;
        var $imgAction = null;
        //contain list of bcc emails
        var $bccChkList = null;
        var $dynamicDisplay = null;
        var $to = null;
        var $bcc = null;
        var $cc = null;
        var $refresh = null;
        var $attachment = null;
        var $subject = null;
        // Text Area of editor
        var $txtArea = null;
        // JQuery object of Text Area of editor after inserting kendo ui
        var $textAreakeno = null;
        //contains dynmic display checkbox and rest
        var $leftfootArea = null;
        // preview button
        var $btnHdrPreview = null;
        //send Button
        var $btnHdrSend = null;
        //open saved format button
        var $btnHdrOpen = null;
        //save new Format button
        var $btnHdrSaveAs = null;
        //save exsisting format if there, else save new format
        var $btnHdrSave = null;
        var $savePdf = null;
        var $btnHdrCancel = null;
        var $bsyDiv;
        var $toolbarDiv = $('<div class="vis-awindow-header vis-menuTitle">');
        var self = this;
        var $uploaddiv;
        var $btnupload;
        var $Attachdiv;
        var $insertAttachdiv;
        var $btnSavePdf;

        var $btnNewLetter;

        var $btnInsert;
        var formHeight = 0;
        var formWidth = 0;
        var winNo = self.windowNo;
        var arrWindowNo = [];
        $root = $('<div class="vis-email-rootDiv vis-forms-container"></div>');
        var isBusy = $('<div class="vis-email-rootDivBusy"></div>');
        var $AttacmentOption = $("<ul id='ulAttachmentOption' class='vis-apanel-rb-ul'>");
        // Added By Param On date 18-sep-2015
        //Start//
        var doc = null;
        var $fileSystemOption = null;
        var $dmsOption = null;
        //End//
        var isViewLoaded = false;
        var $lineImgDiv;

        var $toggleAction;
        var $scrollIcon;
        var flagImg = false;

        var $genReply = null;
        var $syncfusionEditorContainer = null;
        var IsSyncEditor = false;

        var divReadOnly = $("<div style='width: 100%;height: 100%;background:black;opacity: .1;display:none'>");//table-cell
        var divProgress = null;
        if (VIS.Application.isRTL) {
            divProgress = $("<div id='progress_bar' class='vis-ui-progress-bar ui-container' style='top:41%;width: 80%;right: 10%;'>");

        }
        else {
            divProgress = $("<div id='progress_bar' class='vis-ui-progress-bar ui-container' style='top:41%;width: 80%;left: 9%;'>");
        }
        divReadOnly.append(divProgress);
        var divGreen = $("<div class='vis-ui-progress' style='width: 0%; display: block;position:absolute;margin-top:2px'>");
        divProgress.append(divGreen);
        var lblpercentage = $("<span class='ui-label' >").append("0%");
        divProgress.append(lblpercentage);



        //Atachment
        var currentchunk = 0;
        var currentFile = 0;
        var folder = Date.now().toString();
        var chunkSize = 1 * 1024 * 1024;
        var totalChunks = 0;
        var currentFileChunkNo = 0;
        var filesInfo = [];
        var htt = '';
        var fileBrowser = null;
        var file;
        var $dmsheader = null;
        var $divlbNav;
        // var $divlbNav;

        var $SubjectTextChange = 0;


        //Lakhwinder
        //send printformats as attachment Dynamically
        var $chkBSendPFasAtt = null;
        var $cmbPfFiletype = null;

        /** Tab panel-adding cc & bcc emails ** Dt: 28/06/2021 ** Modified By: Kumar **/
        var ccmail = '';
        var bccmail = '';
        var currThreadID = '';
        // DMS
        var $btnUploadToDMS = null;

        var rteObj;
        initEmail();

        function initEmail() {

            callingFromOutsideofWindow = isWindowForm;
            if (!callingFromOutsideofWindow) {
                currentTable_ID = _curtab.gridTable.AD_Table_ID;
                // this is data source for multiView Records
                rowsSource = _curGC.getSelectedRows();

                // this is data source for single View Records
                rowsSingleView = _curtab.getRecords()[_curtab.getCurrentRow()];
            }
            else {
                if (tableID != null && tableID != undefined) {
                    currentTable_ID = tableID;
                }
            }
            $bccChkList = $('<ul class="vis-email-ul" ></ul>');


            $bsyDiv = $("<div>");
            $bsyDiv.css("position", "absolute");
            $bsyDiv.css("bottom", "0");
            $bsyDiv.css("background", "url('" + VIS.Application.contextUrl + "Areas/VIS/Images/LoadingCircle.gif') no-repeat");
            $bsyDiv.css("background-position", "center center");
            $bsyDiv.css("width", "98%");
            $bsyDiv.css("height", "98%");
            $bsyDiv.css('text-align', 'center');
            $bsyDiv.css('opacity', '.1');
            $bsyDiv[0].style.visibility = "hidden";

        };

        this.initializeComponent = function () {

            var $btncloseChart = null;
            var pheader;
            if (isEmail == true) {
                $btncloseChart = $('<a href="javascript:void(0)"  class="vis-icon-menuclose"><i class="vis vis-cross"></i></a>');
                if (callingFromOutsideofWindow) {
                    pheader = $('<p>' + VIS.Msg.getMsg("EMail") + ' (' + VIS.Msg.getMsg("Contacts") + ')' + ' </p>');
                }
                else {
                    pheader = $('<p>' + VIS.Msg.getMsg("EMail") + ' (' + _curGC.aPanel.$parentWindow.getName() + ')' + ' </p>');
                }
                //$btncloseChart.append(pheader); 

            }
            else {
                $btncloseChart = $('<a href="javascript:void(0)"  class="vis-icon-menuclose"><i class="vis vis-cross"></i></a>');
                if (callingFromOutsideofWindow) {
                    pheader = $('<p>' + VIS.Msg.getMsg("Letter") + ' (' + VIS.Msg.getMsg("Contacts") + ')' + ' </p>');
                }
                else {
                    pheader = $('<p>' + VIS.Msg.getMsg("Letter") + ' (' + _curGC.aPanel.$parentWindow.getName() + ')' + ' </p>');
                }
                //$btncloseChart.append(pheader);
            }

            $root.append($toolbarDiv.append($btncloseChart).append(pheader));

            $btncloseChart.click(function (e) {
                self.dispose();
                self = null;
                e.stopPropagation();
            });

            //if (checktextArea() == false) {
            //    return;
            //}


            loadView();

            if (loadTextArea() == false) {
                return;
            }

            $root.append($bsyDiv);
            Addbuttons();
            if (!callingFromOutsideofWindow) {
                if (isEmail) {
                    loadEmails(false);
                }
            }

            if (!callingFromOutsideofWindow) {
                loadFields(false);
                addPrintOption();
                //   initEmailAutoComplete();  
            }
            //  loadTextArea();
            //createDesign();

            eventhandlers();
            initAddressAutoComplete();
            initAddressBoxes();
        };

        this.getRoot = function () {
            return $root;
        };

        function Addbuttons() {
            if (isEmail) {
                $btnHdrSend = $('<i class="vis-email-sendbtn vis vis-paper-plane"  title="' + VIS.Msg.getMsg("SendMail").replace('&', '') + '"></i>');
                $toolbarDiv.append($btnHdrSend);
            }
            else {
                if (window.VADMS) {
                    var hideDMSIcon = 'd-none';
                    if (window.VADMS.uploadfromotherform != undefined) {
                        hideDMSIcon = '';
                    }

                    $btnUploadToDMS = $('<i class="vis-email-saveAttachbtn vis vis-uploaddocument ' + hideDMSIcon + '" title="' + VIS.Msg.getMsg("Upload").replace('&', '') + '" ></i>');

                    $toolbarDiv.append($btnUploadToDMS);

                }

                $btnHdrSend = $('<i class="vis-email-saveAttachbtn vis vis-save-attach"  title="' + VIS.Msg.getMsg("SaveAttachment").replace('&', '') + '" ></i>');
                $toolbarDiv.append($btnHdrSend);
            }

            //$btnHdrdDivider = $('<img  style="margin-top:10px;margin-right:20px;cursor: pointer;float:right"  src="' + VIS.Application.contextUrl + 'Areas/vis/Images/divider.png"> </img>');
            //$toolbarDiv.append($btnHdrdDivider);

            //$btnHdrCancel = $('<img  style="margin-top:10px;margin-right:20px;cursor: pointer;float:right" title="' + VIS.Msg.getMsg("Cancel").replace('&', '') + '" src="' + VIS.Application.contextUrl + 'Areas/vis/Images/cancel.png"> </img>');
            //$toolbarDiv.append($btnHdrCancel);
            if (!callingFromOutsideofWindow) {
                $btnHdrPreview = $('<i class="vis-email-btns vis vis-viewdocument"  title="' + VIS.Msg.getMsg("Preview").replace('&', '') + '" ></i>');
                $toolbarDiv.append($btnHdrPreview);

                $btnHdrSaveAs = $('<i class="vis-email-btns vis vis-save-as" title="' + VIS.Msg.getMsg("SaveAs").replace('&', '') + '" ></i>');
                $toolbarDiv.append($btnHdrSaveAs);

                $btnHdrSave = $('<i class="vis-email-btns vis vis-save" title="' + VIS.Msg.getMsg("Save").replace('&', '') + '"></i>');
                $toolbarDiv.append($btnHdrSave);

                $btnHdrOpen = $('<i class="vis-email-btns vis vis-open-file" title="' + VIS.Msg.getMsg("Open").replace('&', '') + '" ></i>');
                $toolbarDiv.append($btnHdrOpen);
            }
            if (!isEmail) {
                $btnSavePdf = $('<i class="vis-email-btns vis vis-save-pdf" title="' + VIS.Msg.getMsg("SavePdf").replace('&', '') + '"></i>');
                ///Manish 31/5/2016                                                                                                                                    
                var newLetterLabel = VIS.Msg.getMsg("NewLetter").replace('&', '');
                $btnNewLetter = $('<i class="vis-email-btns vis vis-new" role="button" tabindex="0"></i>')
                    .attr({ "title": newLetterLabel, "aria-label": newLetterLabel })
                    .on("keydown", function (e) {
                        // keyboard access: Enter/Space act like a click
                        if (e.keyCode == 13 || e.keyCode == 32) {
                            e.preventDefault();
                            $(this).trigger("click");
                        }
                    });
                ///End 31/5/2016
                $toolbarDiv.append($btnSavePdf).append($btnNewLetter);
            }
        }

        function loadView() {
            var datainit = {
                windowNo: self.windowNo,
                language: VIS.Env.getAD_Language(VIS.Env.getCtx()),
                isEmail: isEmail
            };

            $.ajax({
                type: 'Get',
                async: false,
                url: VIS.Application.contextUrl + "Email/Init",
                data: datainit,
                success: function (data) {
                    setDesign(data);
                },
            });
        };

        function setDesign(data) {

            $root.append($(data));
            var middleDivWidth = 0;
            $dynamicDisplay = $root.find('#' + self.windowNo + "_dyndis");

            $chkBSendPFasAtt = $root.find('#' + self.windowNo + "_dynPF");
            $cmbPfFiletype = $root.find('#' + self.windowNo + "_dynPFType");
            $btnSend = $root.find('#' + self.windowNo + "_sendBtn");

            $root.find('.vis-email-attachmentContainer').hide();

            $leftDiv = $root.find('.vis-email-leftDiv');
            $rightDiv = $root.find('.vis-Email-BccList');
            $subject = $root.find('#' + self.windowNo + "_emailSubject");
            //Add By Param on Date 22-sep-2015//
            $attachDmsDoc = $root.find('.vis-DMSAttachDocList');
            $dmsheader = $root.find('.vis-dmsdocumentheader');

            if (!window.VADMS) {
                $attachDmsDoc.css('display', 'none');
                $dmsheader.css('display', 'none');
            }
            //End//
            if (subject != undefined && subject != null) {
                $subject.val(subject);
            }

            $attachment = $root.find('#' + self.windowNo + "_vis-email-attacImg");
            $txtArea = $root.find('#' + self.windowNo + "_vis-Email-textarea");
            $leftfootArea = $root.find(".vis-Email-leftFooter");
            $syncfusionEditorContainer = $root.find('#' + self.windowNo + "_syncfusionEditorContainer");
            if ($syncfusionEditorContainer.is(":visible") && !isEmail) {
                IsSyncEditor = true;
            }
            else {
                IsSyncEditor = false;
            }

            //$root.find('.vis-form-data-sub').css('margin-top', '10px');
            $root.find('.contentArea').css('height', $root.height() - 44);
            $root.find(".vis-Email-textarea-div").css({ 'margin-top': '10px' });

            var ismobile = /ipad|iphone|ipod/i.test(navigator.userAgent.toLowerCase())
            if (ismobile == true) {
                $root.find(".vis-Email-textarea-div").css({ 'overflow': 'auto' });
            }

            $genReply = $root.find(".vis-Email-inputWrap");

            $root.find('.vis-email-leftDiv').height($root.find('.contentArea').height());
            if (callingFromOutsideofWindow) {
                $root.find('.vis-form-data-sub').css('margin-top', '0px');
                $root.find('.vis-email-leftDiv').hide();
                $root.find('.vis-Email-rytWrap').hide();
                $to = $root.find('#' + self.windowNo + "_emailToTop");
                $bcc = $root.find('#' + self.windowNo + "_emailBccTop");
                $cc = $root.find('#' + self.windowNo + "_eamilCcTop");

                /** Tab panel-adding cc & bcc emails ** Dt: 28/06/2021 ** Modified By: Kumar **/
                if (ccmail != undefined && ccmail != null && ccmail != '') {
                    $cc.val(ccmail);
                }
                else
                    $cc.hide();

                /** Tab panel-adding cc & bcc emails ** Dt: 28/06/2021 ** Modified By: Kumar **/
                if (bccmail != undefined && bccmail != null && bccmail != '') {
                    $bcc.val(bccmail);
                }
                else
                    $bcc.hide();

                $root.find(".vis-Email-textarea-div").height($root.height() - (180));

                $root.find('.vis-Email-leftWrap').css("width", '100%');
                $root.find('.vis-Email-leftFooter').hide();
                middleDivWidth = $root.width() - 40;
                $dynamicDisplay.prop('checked', false);
                $root.find('.vis-Email-topinputWrap').css('overflow', 'auto');
                $dynamicDisplay.hide();


                $chkBSendPFasAtt.prop('checked', false);
                $chkBSendPFasAtt.parent().hide();
                $cmbPfFiletype.prop('checked', false);
                $cmbPfFiletype.parent().hide();

                if (to != undefined && to != null) {
                    $to.val(to);
                }

                //$root.find('.vis-form-data-sub').css({ 'width': '100%', 'padding-right': '42px' });
                //$root.find('.vis-form-data-sub').width($root.find('.vis-Email-leftWrap').width() - 60);
                $root.find('.vis-form-data-sub').width($root.width() - 85);
            }
            else {
                if (isEmail) {
                    $root.find('.vis-Email-topinputWrap').hide();
                    $to = $root.find('#' + self.windowNo + "_emailTo");
                    $bcc = $root.find('#' + self.windowNo + "_emailBcc");
                    $cc = $root.find('#' + self.windowNo + "_eamilCc");
                    // $cc.css("margin-top", "2px");
                    $cc.parent().css("margin-top", "4px");
                    $root.find(".vis-Email-textarea-div").height($root.height() - (115 + 30));
                    $refresh = $root.find('#' + self.windowNo + "_emailRefresh");

                    //if ($textAreakeno != null && $textAreakeno != undefined) {
                    //    $textAreakeno.body.style.height = ($root.find(".vis-Email-textarea-div").height() - 80) + "px";
                    //}
                    middleDivWidth = $root.width() - 90;
                    $root.find('.vis-Email-leftWrap').width(middleDivWidth - 350);
                    $root.find('.vis-form-data-sub').width($root.find('.vis-Email-leftWrap').width() - 60);
                }
                else {
                    $root.find('.vis-Email-rytWrap').hide();
                    $root.find('.vis-Email-topinputWrap').hide();
                    $attachment.hide();
                    $root.find(".vis-Email-textarea-div").height($root.height() - (125 + 17));
                    $root.find('.vis-Email-leftWrap').css("margin-right", '20px');
                    middleDivWidth = $root.width() - 240;
                    $root.find('.vis-Email-leftWrap').width(middleDivWidth - 25);
                    //$root.find('.vis-form-data-sub').width($root.find('.vis-Email-leftWrap').width());
                    $root.find('.vis-form-data-sub').width($root.find('.vis-Email-leftWrap').width() - 60);

                }

            }



            if (window.VADMS) {
                $root.find('.vis-Email-BccList').height(($root.find('.vis-Email-rytContent').height() - ($root.find('.vis-Email-rytForm').height() + 70)) - 520);
            }
            else {
                $root.find('.vis-Email-BccList').height(($root.find('.vis-Email-rytContent').height() - ($root.find('.vis-Email-rytForm').height() + 70)) - 280);
            }

            $middleDiv = $root.find('.vis-Email-ContentWrap');
            $middleDiv.css('width', middleDivWidth);

            if ($textAreakeno != null && $textAreakeno != undefined) {
                $textAreakeno.body.style.width = (middleDivWidth - 370) + "px";
            }

            isViewLoaded = true;

            // Hide Send Print Format as attachment in case of letter --VIS0228
            if (isEmail == true) {
                $chkBSendPFasAtt.show();
                $chkBSendPFasAtt.next().show();
            } else {
                $chkBSendPFasAtt.hide();
                $chkBSendPFasAtt.next().hide();
            }

            var _windowID = 0;
            var _tabID = 0;
            if (_curtab != null) {
                _windowID = _curtab.getAD_Window_ID();
                _tabID = _curtab.getAD_Tab_ID();
            }

            $.ajax({
                type: 'POST',
                async: false,
                url: VIS.Application.contextUrl + "Email/GetRecordThread",
                contentType: 'application/json',
                data: JSON.stringify({
                    recordId: Record_ID,
                    tableID: currentTable_ID,
                    windowID: _windowID,
                    tabID: _tabID
                }),
                success: function (data) {
                    currThreadID = JSON.parse(data);
                },
            });
        };

        function loadLocale(language, callback) {
            let primary = language.split('-')[0];   // ar_IQ → ar

            // Try full locale first (ar-IQ.json)
            $.getJSON(VIS.Application.contextUrl + `Areas/KJS/Scripts/SyncfusionLocale/${language}.json`)
                .done(function (data) {
                    ej.base.L10n.load(data);
                    ej.base.setCulture(language);
                    callback(language); // success with full code
                })
                .fail(function () {
                    // If full locale not found, try the primary one (ar.json)
                    $.getJSON(VIS.Application.contextUrl + `Areas/KJS/Scripts/SyncfusionLocale/${primary}.json`)
                        .done(function (data) {
                            ej.base.L10n.load(data);
                            ej.base.setCulture(primary);
                            callback(primary); // fallback success
                        })
                        .fail(function () {
                            console.error("Localization not found for:", language, "or", primary);
                            callback("en-US"); // or set default language
                        });
                });
        }




        // Signature of the sending mailbox (Mail Configuration), placeholders already filled; empty for none
        var mailSignature = "";

        // The signature in the body: a div with this class, so it can be found again after the body is replaced
        var SIGNATURE_CLASS = "vis-email-signature";

        function signatureBlock() {
            return "<div class='" + SIGNATURE_CLASS + "'>" + mailSignature + "</div>";
        }

        /**
         * Whether the body still holds the signature (false once the user deleted it, then it is not added again)
         */
        function hasSignature() {
            if (!mailSignature || !$textAreakeno) {
                return false;
            }
            return $("<div>").html($textAreakeno.value()).find("." + SIGNATURE_CLASS).length > 0;
        }

        /**
         * Body without the signature, for saving it as a mail format
         * @param {string} html body
         */
        function withoutSignature(html) {
            if (!mailSignature || !html) {
                return html;
            }
            var $html = $("<div>").html(html);
            var $sig = $html.find("." + SIGNATURE_CLASS);
            if ($sig.length == 0) {
                return html;
            }
            $sig.remove();
            return $html.html();
        }

        /**
         * Adds the signature of the sending mailbox: in a new mail below an empty line where the user types,
         * in a reply or forward (the form opened with the quoted mail as body) above the quoted mail.
         */
        function loadSignature() {
            $.ajax({
                url: VIS.Application.contextUrl + "Email/GetSignature",
                dataType: "json",
                success: function (data) {
                    if (!data || !$textAreakeno) {
                        return;
                    }
                    mailSignature = data;
                    var current = $textAreakeno.value();
                    if (body != undefined && body != null && body != "") {
                        $textAreakeno.value("<p><br></p>" + signatureBlock() + "<br>" + current);
                    }
                    else {
                        $textAreakeno.value((current || "<p><br></p>") + signatureBlock());
                    }
                }
            });
        }

        function loadTextArea() {
            if (isEmail || !IsSyncEditor) {
                try {


                    $txtArea.kendoEditor({
                        tools: [
                            "bold",
                            "italic",
                            "underline",
                            "strikethrough",
                            "justifyLeft",
                            "justifyCenter",
                            "justifyRight",
                            "justifyFull",
                            "insertUnorderedList",
                            "insertOrderedList",
                            "indent",
                            "outdent",
                            "createLink",
                            "unlink",
                            "insertImage",
                            "insertFile",
                            "subscript",
                            "superscript",
                            "createTable",
                            "addRowAbove",
                            "addRowBelow",
                            "addColumnLeft",
                            "addColumnRight",
                            "deleteRow",
                            "deleteColumn",
                            "viewHtml",
                            "formatting",
                            "cleanFormatting",
                            "fontName",
                            {
                                name: "fontSize",
                                items: [].concat(
                                    [{ text: "8px", value: "8px" }],
                                    [{ text: "12px", value: "12px" }],
                                    [{ text: "16px", value: "16px" }],
                                    [{ text: "20px", value: "20px" }],
                                    [{ text: "24px", value: "24px" }]
                                )
                            },
                            "foreColor",
                            "backColor"
                        ],
                        keyup: getTextChange,
                        encoded: false
                    });

                    $textAreakeno = $txtArea.data("kendoEditor");
                    $textAreakeno.value("");

                    if (body != undefined && body != null) {
                        $textAreakeno.value(body);
                    }
                    if (isEmail) {
                        loadSignature();
                    }
                }
                catch (ex) {
                    console.log(ex);
                    VIS.ADialog.error("PleaseInstallKendoUIModule");
                    self.dispose();
                    self = null;
                    return false;
                }

            } else if (isEmail === false && IsSyncEditor === true) {

                var str = $("<div style='width:100%; height:100%'>");
                $syncfusionEditorContainer.append(str);
                var langCode = VIS.context.getAD_Language();
                langCode = langCode.replace('_', '-');
                loadLocale(langCode, function (appliedLocale) {

                    console.log("Using locale:", appliedLocale);

                    try {
                        rteObj = new ej.documenteditor.DocumentEditorContainer({
                            enableToolbar: true,
                            height: $root.height() - (180) + "px",
                            width: '100%',
                            enablePrint: true,
                            enableSelection: true,
                            enableEditor: true,
                            enableSfdtExport: true,
                            enableLocalPaste: true,
                            locale: appliedLocale,
                            enableRtl: VIS.Application.isRTL ? true : false

                            // serviceUrl: VIS.Application.contextUrl + "api/documenteditor/" // if you use service features
                        });
                    } catch (ex) {
                        console.error("Syncfusion initialization failed:", ex);
                        VIS.ADialog.error("Document editor not available. Make sure Syncfusion scripts are loaded.");
                    }

                    //setTimeout(function () {
                    // IMPORTANT

                    rteObj.appendTo(str[0]);

                    if (VIS.Application.isRTL) {
                        rteObj.documentEditor.documentEditorSettings = { rtl: true };

                        rteObj.documentEditor.contentChanged = function () {
                            rteObj.documentEditor.selection.paragraphFormat = {
                                bidirectional: true,
                                textAlignment: 'Right'
                            };
                        };
                    }


                    rteObj.documentEditor.keyDown = function (args) {
                        // run after editor processes the key
                        setTimeout(function () {
                            $SubjectTextChange = 1;
                        }, 0);
                    };
                });

                //}, 500);
            }

            return true;

            //$textAreakeno.body.style.height = ($root.find(".vis-Email-textarea-div").height() - 80) + "px";
            //if ($textAreakeno != null && $textAreakeno != undefined) {
            //    $textAreakeno.body.style.width = ($middleDiv.width() - 370) + "px";
            //}
        };

        function getTextChange() {
            //if ($textAreakeno.value() != "") {
            //    if ($subject.val() != "") {
            //        $SubjectTextChange = 1;
            //    }
            //    else {
            //        $SubjectTextChange = 0;
            //    }
            //}
            //else {
            //    $SubjectTextChange = 0;
            //}

            if ($textAreakeno.value() != "" || $subject.val() != "") {
                $SubjectTextChange = 1;
            }

        };
        function loadEmails(refersh) {

            if (refersh == true) {
                rowsSource = _curGC.getSelectedRows();
                rowsSingleView = _curtab.getRecords()[_curtab.getCurrentRow()];

                // if To still holds the address we auto-filled earlier, clear it so it can be recalculated

                autoToEmail = "";
            }
            if (_curGC.singleRow && rowsSource.length == 0) {
                loademailforSingleView();
            }
            else {
                if (rowsSource.length > 0) {
                    if (isEmail) {

                        // 1) collect rows that have an email
                        var withEmail = [];
                        for (var i = 0; i < rowsSource.length; i++) {
                            var em = rowsSource[i]["email"];
                            if (em != null && $.trim(em) != "") {
                                withEmail.push(rowsSource[i]);
                            }
                        }

                        if (withEmail.length == 1) {
                            // 2) only one email -> To field, not the checklist
                            var onlyEmail = $.trim(withEmail[0]["email"]);
                            if ($to && $to.length > 0 && $.trim($to.val()) == "") {
                                // $to.val(onlyEmail);
                                $to.val(onlyEmail + ";");
                                autoToEmail = onlyEmail;
                                resizeAddressBox($to);
                            }
                        }
                        else if (withEmail.length > 1) {
                            // 3) several emails -> checklist (Bcc), as before
                            var htm = '';
                            for (var j = 0; j < withEmail.length; j++) {
                                var email = withEmail[j]["email"];
                                var ID = withEmail[j][_curtab.getKeyColumnName().toLower()];

                                htm += '<li class="vis-list-li-bcc" data-email="' + email + '"><input data-currentrec="Y" data-recID="' + ID + '" id="' + self.windowNo + '_' + email + '_CheckBoxList1" type="checkbox" value="' + email + '" checked/><label class="vis-chcklist-label" for="' + self.windowNo + '_' + email + '_CheckBoxList1">' + email + '(' + ID + ')</label></li>';
                            }
                            $bccChkList.append(htm);
                            htm = null;
                        }
                    }
                }
                else {
                    loademailforSingleView();
                }
            }
            if (!refersh) {
                $rightDiv.append($bccChkList);
            }
        };

        /* function loadEmails(refersh) {
 
             if (refersh == true) {
                 //$bccChkList.empty();
                 // this is data source for multiView Records
                 rowsSource = _curGC.getSelectedRows();
 
                 // this is data source for single View Records
                 rowsSingleView = _curtab.getRecords()[_curtab.getCurrentRow()];
             }
             if (_curGC.singleRow && rowsSource.length == 0)//show records for single window
             {
                 loademailforSingleView();
             }
             else {
                 if (rowsSource.length > 0) {
                     var htm = '';
                     for (var i = 0; i < rowsSource.length; i++) {
 
                         // else {
                         if (isEmail) {
                             if (rowsSource[i]["email"] != null) {
                                 isEmail = true;
                                 var ID = rowsSource[i][_curtab.getKeyColumnName().toLower()];
 
                                 htm += '<li class="vis-list-li-bcc"  data-email="' + rowsSource[i]["email"] + '"><input data-currentrec="Y" data-recID="' + ID + '" id="' + self.windowNo + '_' + rowsSource[i]["email"] + '_CheckBoxList1" type="checkbox" value="' + rowsSource[i]["email"] + '" checked/><label class="vis-chcklist-label"  for="' + self.windowNo + '_' + rowsSource[i]["email"] + '_CheckBoxList1">' + rowsSource[i]["email"] + '(' + ID + ')</label></li>';
                             }
 
                         }
                     }
                     $bccChkList.append(htm);
                     htm = null;
                 }
                 else {
                     loademailforSingleView();
                 }
             }
             if (!refersh) {
                 $rightDiv.append($bccChkList);
             }
         };*/

        function loademailforSingleView() {
            if (isEmail) {
                //  var singleEmail = rowsSingleView ? rowsSingleView["email"] : null;
                if (rowsSingleView["email"] != null) {
                    isEmail = true;
                    var ID = rowsSingleView[_curtab.getKeyColumnName().toLower()];

                    $bccChkList.append('<li class="vis-list-li-bcc" data-email="' + rowsSingleView["email"] + '"><input id="' + self.windowNo + '_' + rowsSingleView["email"] + '_CheckBoxList1" type="checkbox" value="' + rowsSingleView["email"]
                        + '" checked /><label class="vis-chcklist-label" for="' + self.windowNo + '_' + rowsSingleView["email"] + '_CheckBoxList1">' + rowsSingleView["email"] + '(' + ID + ')</label></li>');
                    /* if ($to && $to.length > 0 && $.trim($to.val()) == "") {
                         $to.val(singleEmail);
                     }*/
                }
            }
        };

        function loadFields(isRefresh) {


            if (!isRefresh) {
                $lineImgDiv = $('<div class="vis-apanel-lb-toggle">');

                $imgAction = $('<i class="fa fa-bars"></i>');
                //$toggleAction = $('<div class="vis-apanel-lb-toggle" style="height:100%;overflow-x:hidden;overflow-y: hidden;"></div>');
                $toggleAction = $('<div class="vis-apanel-lb-toggle" style="border:none;height:100%;overflow-x:hidden;overflow-y: hidden;"></div>');


                ///$divlbNav = $("<div class='vis-apanel-lb-oflow'>").hide();
                $divlbNav = $("<div class='vis-apanel-lb-oflow' style='border-top:0;display:none' >");
                $divlbNav.html("<a data-dir='u' href='javascript:void(0)'><i class='vis vis-arrow-up' data-dir='u'></i></a><a data-dir='d' href='javascript:void(0)' ><i class='vis vis-arrow-down' data-dir='d'></i></a>");

                $scrollIcon = $('<div class="vis-apanel-lb-toggle" style="padding: 5px 10px;overflow-x:hidden;overflow-y: hidden;"></div>');
                $scrollIcon.append($divlbNav);


                //$toggleAction.append($imgAction);
                $lineImgDiv.append($imgAction);
                $leftDiv.append($lineImgDiv);
                $leftDiv.append($toggleAction);
                $leftDiv.append($scrollIcon);

                //$divlbNav.hide();                
                //$toggleAction.css("border-bottom", "none");

                $ulFieldNames = $('<ul class="vis-apanel-lb-ul"></ul>');

                //$ulFieldNames.append($divlbNav);
                $ulFieldNames.css({ "overflow": "auto", "overflow-x": "hidden", "white-space": "nowrap", "width": "100%" });

            }
            else {
                $ulFieldNames.empty();
            }


            var htmlmail = '';

            for (var i = 0; i < _curtab.gridTable.getFields().length; i++) {

                var iskeyColumn = (_curtab.gridTable.getFields(0)[i].getColumnName().toUpper() == _curtab.getKeyColumnName().toUpper());// in case of custmer Master , C_BPartner is not displayed but it is required to show its user's email which have isEmail=Y

                if (!_curtab.gridTable.getFields(0)[i].getIsDisplayed() && !iskeyColumn) {
                    continue;
                }

                if (!iskeyColumn) {
                    htmlmail += '<li>' + _curtab.gridTable.getFields(0)[i].getHeader() + '</li>';
                }


                var bpList = [];
                var pkList = [];

                if (_curtab.gridTable.getFields(0)[i].getColumnName().toUpper().equals(bpColumnName)) {
                    for (var q = 0; q < rowsSource.length; q++) {
                        // record already has its own email -> it is shown from loadEmails, don't add its BP contacts
                        if (rowsSource[q]["email"] != null && $.trim(rowsSource[q]["email"]) != "") {
                            continue;
                        }
                        if (VIS.DisplayType.IsLookup(_curtab.getField(bpColumnName).getDisplayType())) {
                            if (rowsSource[q][bpColumnName.toLower()] != null) {
                                bpList.push(rowsSource[q][bpColumnName.toLower()]);
                                pkList.push(rowsSource[q][_curtab.getKeyColumnName().toLower()]);
                            }
                        }
                        else if (rowsSource[q][bpColumnName.toLower()] != null) {
                            bpList.push(rowsSource[q][bpColumnName.toLower()]);
                            pkList.push(rowsSource[q][_curtab.getKeyColumnName().toLower()]);
                        }
                    }
                }
                fillIDsOFUsers(bpList, pkList);
            }
            if (!iskeyColumn) {
                $ulFieldNames.append(htmlmail);
            }


            if (!isRefresh) {
                $toggleAction.append($ulFieldNames);
            }

            $ulFieldNames.children('li').on("click", insertSelectedField)
        };



        this.leftULsize = function () {
            //debugger;

            if (!callingFromOutsideofWindow) {
                var ulHeight = ($scrollIcon.height() + $lineImgDiv.height()) + 53;
                $($ulFieldNames.parent()).height($leftDiv.height() - ulHeight);


                //$ulFieldNames.height($leftDiv.height() - ulHeight);
                //$toggleAction.height($leftDiv.height() - ulHeight);
                if (flagImg == true) {
                    leftULdynamicheight();
                }
            }

        };

        function leftULdynamicheight() {
            debugger;

            if (!callingFromOutsideofWindow) {
                if ($ulFieldNames.height() > $($ulFieldNames.parent()).height()) {
                    $toggleAction.css("border-bottom", "1px solid rgba(var(--v-c-secondary), 1)");
                    $divlbNav.css("display", "block");

                    var ulHeight = ($scrollIcon.height() + $lineImgDiv.height()) + 37;
                    $toggleAction.height($leftDiv.height() - ulHeight);

                    $leftDiv.css("overflow", "hidden");
                    $toggleAction.css({ "overflow-x": "hidden", "width": "100%", "overflow-y": "visible" });


                }
                else {
                    $toggleAction.css("border-bottom", "none");
                    $divlbNav.css("display", "none");

                    //$divlbNav.hide();
                }
            }
        };


        function fillIDsOFUsers(bpID, prID) {
            //Dictionary<int, string> dicExsit = vchkListBoxTop.GetKeyValues();
            //List<int> exsisitnIDS = vchkListBoxTop.GetKeyValues().Keys.ToList();




            var pvID = 0;
            // emails added in this call but not yet appended to $bccChkList
            var addedEmails = [];
            for (var i = 0; i < bpID.length; i++) {
                //var sql = "Select AD_User_ID,email from ad_user where isEmail='Y' AND c_bpartner_ID=" + bpID[i];
                //var ds = VIS.DB.executeDataSet(sql);
                var ds = VIS.dataContext.getJSONData(VIS.Application.contextUrl + "Email/GetUser", { "BPartner_ID": bpID[i] }, null);
                var isBroken = false;
                var htm = '';
                //if (ds != null && ds.getTables()[0].getRows().length > 0) {
                //    for (var j = 0; j < ds.getTables()[0].getRows().length; j++) {
                //        if (ds.getTables()[0].getRows()[j].getCell("email") != null) {
                //            //if (ds.getTables()[0].getRows()[j].getCell("ISEMAIL").toString().equals("Y")) {
                //            if (ds.getTables()[0].getRows()[j].getCell("EMAIL") == null || ds.getTables()[0].getRows()[j].getCell("EMAIL") == "") {
                //                continue;
                //            }

                //            if ($($bccChkList.children('li').data(ds.getTables()[0].getRows()[j].getCell("EMAIL") + prID[i])).length > 0) {
                //                continue;
                //            }

                //            htm += '<li  class="vis-list-li-bcc"><input id="' + self.windowNo + '_' + ds.getTables()[0].getRows()[j].getCell("EMAIL") + '_CheckBoxList1" type="checkbox"  value="' + ds.getTables()[0].getRows()[j].getCell("EMAIL")
                //                 + '" checked/><label class="vis-chcklist-label"  for="' + self.windowNo + '_' + ds.getTables()[0].getRows()[j].getCell("EMAIL") + '_CheckBoxList1">' + ds.getTables()[0].getRows()[j].getCell("EMAIL") + '(' + prID[i] + ')</label></li>';
                //            // }
                //        }
                //    }
                //}

                if (ds != null) {
                    for (var j in ds) {
                        if (ds[j]["Email"] != null) {
                            if (ds[j]["Email"] == null || ds[j]["Email"] == "") {
                                continue;
                            }

                            // skip if this email is already in the Bcc list (or pending in htm)
                            var bccEmail = $.trim(ds[j]["Email"]).toLowerCase();
                            var isAdded = false;
                            $bccChkList.find('input[type="checkbox"]').each(function () {
                                if ($.trim($(this).val()).toLowerCase() == bccEmail) {
                                    isAdded = true;
                                    return false;
                                }
                            });
                            if (isAdded || addedEmails.indexOf(bccEmail) > -1) {
                                continue;
                            }
                            addedEmails.push(bccEmail);

                            htm += '<li  class="vis-list-li-bcc"><input data-currentrec="N" data-recid="' + prID[i] + '" id="' + self.windowNo + '_' + ds[j]["Email"] + '_CheckBoxList1" type="checkbox"  value="' + ds[j]["Email"]
                                + '" checked/><label class="vis-chcklist-label"  for="' + self.windowNo + '_' + ds[j]["Email"] + '_CheckBoxList1">' + ds[j]["Email"] + '(' + prID[i] + ')</label></li>';
                            // }
                        }
                    }
                }
                $bccChkList.append(htm);
                htm = null;
            }
        };

        function eventhandlers() {


            //$attachment.on("click", attachContainer);

            //if ($dynamicDisplay.is(":checked"))
            //{
            //    $divlbNav.show();
            //    $toggleAction.css("border-bottom", "1px solid white");
            //}
            //else
            //{
            //    $divlbNav.hide();
            //    $toggleAction.css("border-bottom", "none");
            //};
            $subject.on("change", getTextChange);


            //$divlbNav.off("click");
            if (!callingFromOutsideofWindow) {
                $divlbNav.on("click", function (e) {



                    e.stopPropagation();
                    var dir = $(e.target).data('dir');
                    if (!dir) return;

                    var dHeight = ($ulFieldNames.parent()).height();
                    var ulheight = $ulFieldNames.height();
                    var cPos = ($ulFieldNames.parent()).scrollTop();
                    var offSet = Math.ceil(dHeight / 2);
                    var s = 0;
                    if (dir == 'd') {
                        if ((cPos + offSet) >= ulheight - offSet)
                            return;
                        var ms = ulheight - dHeight;
                        s = cPos + offSet;
                        ($ulFieldNames.parent()).animate({ scrollTop: s > ms ? ms : s }, 1000);
                    }
                    else if (dir == 'u') {
                        if (cPos == 0)
                            return;
                        s = (cPos - offSet);
                        ($ulFieldNames.parent()).animate({ scrollTop: s < 0 ? 0 : s }, 1000);
                        //$divTabControl.scrollLeft(cPos - offSet);
                    }
























                    //e.stopPropagation();
                    //var dir = $(e.target).data('dir');
                    //if (!dir) return;

                    //var dHeight = $toggleAction.height();
                    //var ulheight = $ulFieldNames.height();                
                    //var cPos = $toggleAction.scrollTop();
                    //var offSet = Math.ceil(dHeight / 2);
                    //var s = 0;
                    //if (dir == 'd') {
                    //    if ((cPos + offSet) >= (ulheight - offSet))
                    //        return;
                    //    var ms = ulheight - dHeight;
                    //    s = cPos + offSet;
                    //    $toggleAction.animate({ scrollTop: s > ms ? ms : s }, 1000, "easeOutBounce");
                    //}
                    //else if (dir == 'u')
                    //{
                    //    if (cPos == 0) {
                    //        return;
                    //    }
                    //    else {
                    //        s = (cPos - offSet);
                    //        $toggleAction.animate({ scrollTop: s < 0 ? 0 : s }, 1000, "easeOutBounce");
                    //    }
                    //    //$divTabControl.scrollLeft(cPos - offSet);
                    //}


                    //e.stopPropagation();
                    //var dir = $(e.target).data('dir');
                    //if (!dir) return;

                    //var dHeight = $leftDiv.height();
                    //var ulheight = $ulFieldNames.height();
                    //var cPos = $ulFieldNames.scrollTop();
                    //var offSet = Math.ceil(dHeight / 2);
                    //var s = 0;
                    //if (dir == 'd')
                    //{
                    //    if ((cPos + offSet) >= ulheight - offSet)
                    //        //return;
                    //    var ms = ulheight - dHeight;
                    //    s = cPos + offSet;
                    //    $ulFieldNames.animate({ scrollTop: s > ms ? ms : s }, 1000, "easeOutBounce");
                    //}
                    //else if (dir == 'u') {
                    //    if (cPos == 0)
                    //        return;
                    //    s = (cPos - offSet);
                    //    $ulFieldNames.animate({ scrollTop: s < 0 ? 0 : s }, 1000, "easeOutBounce");
                    //    //$divTabControl.scrollLeft(cPos - offSet);
                    //}
                });
            }




            $attachment.on("click", function () {
                AttachOptionOverLay();

            });
            $AttacmentOption.on("click", "li", function (evt) {
                evt.stopPropagation();
                // stopPropagation keeps w2overlay's own hide from running, so close it (menu + backdrop) here
                closeAttachOptionOverLay();
                var value = $(this).attr("value");
                if (parseInt(value) == 0) {
                    attachContainer(evt);
                }
                else if (parseInt(value) == 1) {
                    if (doc != null && doc.GetDmsCloseOrNot()) {
                        VIS.ADialog.info('DMSAlreadyOpen');
                        return;
                    }
                    var frame = new VIS.CFrame();
                    doc = new VADMS.DocumentManagementSystem();// window.VADMS.DocumentManagementSystem.prototype.init(VIS.Env.getWindowNo(), frame);
                    frame.setName(VIS.Msg.getMsg("VADMS_Document"));
                    frame.setTitle(VIS.Msg.getMsg("VADMS_Document"));
                    frame.hideHeader(true);
                    doc.setWindowNo(self.windowNo);
                    doc.OpenFromEmail(true);
                    frame.setContent(doc);
                    doc.initialize();
                    frame.show();
                    // arrWindowNo.push(winNo);
                    // winNo++;
                }

            });
            if (isEmail) {
                $btnHdrSend.on("click", send);
                if ($refresh != null && $refresh != undefined) {
                    $refresh.on("click", refresh);
                }
            }
            else {
                $btnHdrSend.on("click", saveAttachment);
                if (window.VADMS) {
                    $btnUploadToDMS.off("click");
                    $btnUploadToDMS.on("click", uploadToDMS);
                }
            }
            if (!isEmail) {
                $btnSavePdf.on("click", pdf);
                ///Manish 31/5/2016
                $btnNewLetter.on("click", createNewLetter)
                /////End 31/5/2016
            }
            //ch.onClose = dispose;
            if (!callingFromOutsideofWindow) {

                $imgAction.on("click", imgActionClick);
                $dynamicDisplay.on("click", dynamicDisplaychange);
                ///  $ulFieldNames.children('li').on("click", insertSelectedField);
                $btnHdrPreview.on("click", preview);
                $btnHdrOpen.on("click", open);
                $btnHdrSaveAs.on("click", saveAs);
                $btnHdrSave.on("click", save);
                //$btnHdrCancel.on("click", cancel);
                $imgAction.trigger('click');

                $chkBSendPFasAtt.on("click", attachDynamicPF);

            }
            else {
                $root.find('.vis-Email-CcBcc').on("click", showBccpanel);
            }

            //$dynamicDisplay.trigger('click');
            setDesignOnSizeChange();
            //if (!isEmail) {
            //    $subject.on("keypress", function ()
            //    {
            //        if ($textAreakeno.value() != "" && $subject.val() != "") {
            //            $SubjectTextChange = 1;
            //        }
            //        else
            //        {
            //            $SubjectTextChange = 0;
            //        }
            //    });
            //}
            if (!isEmail) {
                $subject.keyup(function (e) {
                    if ($subject.val() != "") {
                        if ($textAreakeno.value() != "") {
                            $SubjectTextChange = 1;
                        }
                        else {
                            $SubjectTextChange = 0;
                        }
                    }
                    else {
                        $SubjectTextChange = 0;
                    }
                });
            }

            $btnSend.on("click", function () {
                if (!window.VAI01) {
                    VIS.ADialog.info('VAI01_InstallChatBot');
                    return;
                }



                var subject = $subject.val();
                var message = $txtArea.val();
                var _rec_ID = Record_ID;
                var _tbl_ID = currentTable_ID;
                var prompt = $root.find('#' + self.windowNo + "_emailPrompt").val();

                if (currThreadID == "" && prompt == "") {
                    VIS.ADialog.info('VIS_NoThreadEnterPrompt');
                    return;
                }

                self.IsBusy(true);
                $.ajax({
                    type: 'POST',
                    url: VIS.Application.contextUrl + "Email/EmailAPI",
                    contentType: 'application/json',
                    data: JSON.stringify({
                        Subject: subject,
                        Message: message,
                        recordId: _rec_ID,
                        tableID: _tbl_ID,
                        prompt: prompt,
                    }),
                    success: function (response) {
                        self.IsBusy(false);
                        $root.find('#' + self.windowNo + "_emailPrompt").val('');
                        //  console.log("Success:", response);
                        if (typeof response === "string") {
                            response = JSON.parse(response);
                        }
                        // Store values in variables
                        var subject = response.Subject;
                        var message = response.Message;
                        var success = response.success;
                        var error = response.error;
                        $subject.val(response.Subject);
                        let editor = $txtArea.data("kendoEditor");
                        if (editor) {
                            var keepSignature = hasSignature();
                            editor.value(""); // Set content in the rich text editor
                            let formattedMessage = "<p>" + response.Message.split(/\n{2,}/).join("</p><p>") + "</p>";
                            if (keepSignature) {
                                // The generated text replaces the body: the signature goes back below it
                                formattedMessage = formattedMessage + signatureBlock();
                            }
                            if (body != undefined && body != null) {
                                formattedMessage = formattedMessage + "<br/> <br/>" + body;
                            }
                            editor.value(formattedMessage); // Set content in the rich text editor
                        } else {
                            $txtArea.val(response.Message); // Fallback if editor not initialized
                        }
                    },
                    error: function (xhr, status, error) {
                        self.IsBusy(false);
                        console.error("Error:", error);
                        $root.find('#' + self.windowNo + "_emailPrompt").val('');
                        // Optionally show error message to user
                    }
                });
            });

        };

        function AttachOptionOverLay() {
            if ($AttacmentOption != null) {
                $AttacmentOption.empty();
            }

            var $root = $('<div/>');//, {
            $root.css('width', 'auto');

            $root.css('height', '100%');

            $AttacmentOption.css('width', 'auto');
            $AttacmentOption.css('height', '100%');
            var li = "<li class='vis-filesystem' value='0'>" + VIS.Msg.getMsg("FileSystem") + "</li> ";
            if (window.VADMS) {
                li += "<li class='vis-dms' value='1'>" + VIS.Msg.getMsg("VIS_DMS") + "</li>"
            }
            $AttacmentOption.append(li);
            $root.append($AttacmentOption);
            closeAttachOptionOverLay();
            $attachment.w2overlay($root.clone(true), {
                name: attachOverlayName,
                css: { height: '300px' },
                onShow: function () {
                    // Escape closes the menu and its full-screen backdrop
                    $(document).off('keydown.' + attachOverlayName).on('keydown.' + attachOverlayName, function (e) {
                        if (e.keyCode == 27) {
                            closeAttachOptionOverLay();
                        }
                    });
                },
                onHide: function () {
                    $(document).off('keydown.' + attachOverlayName);
                }
            });
            $root.css("top", "395px");
            $AttacmentOption.load();


        };

        /* Close the attachment option menu AND its z-index 1001 backdrop (w2ui-overlay-main-*).
           Safe to call when it is not open. */
        var attachOverlayName = 'visEmailAttach';
        function closeAttachOptionOverLay() {
            var $menu = $('#w2ui-overlay-' + attachOverlayName);
            if ($menu.length > 0) {
                // mousedown on the menu sets keepOpen, which makes hide() a no-op once; clear it first
                $menu.removeData('keepOpen');
                if (typeof $menu[0].hide === 'function') {
                    $menu[0].hide();
                }
            }
            $('#w2ui-overlay-' + attachOverlayName).remove();
            $('#w2ui-overlay-main-' + attachOverlayName).remove();
            $(document).off('keydown.' + attachOverlayName);
        };


        function imgActionClick(e) {

            if ($dynamicDisplay.prop("checked") == true) {
                if ($leftDiv.width() == 40) {

                    //   $middleDiv.width($middleDiv.width() - 160);
                    // $root.find('.vis-Email-leftWrap').width($root.find('.vis-Email-leftWrap').width() - 160);
                    // $root.find('.vis-form-data-sub').width($root.find('.vis-Email-leftWrap').width() - 20);

                    if (!isEmail) {
                        middleDivWidth = formWidth - ($root.find('.vis-email-leftDiv').width() + 200);
                        $root.find('.vis-Email-leftWrap').width(middleDivWidth - 15);
                        $root.find('.vis-form-data-sub').width(middleDivWidth - 40);
                        $middleDiv.width(middleDivWidth);

                    }
                    else {
                        middleDivWidth = formWidth - ($root.find('.vis-email-leftDiv').width() + 200);
                        $root.find('.vis-Email-leftWrap').width(middleDivWidth - 355);
                        $root.find('.vis-form-data-sub').width($root.find('.vis-Email-leftWrap').width() - 45);
                        $middleDiv.width(middleDivWidth);
                    }
                    $leftDiv.css('width', '200px');
                    $leftDiv.find('ul').show();

                    leftULdynamicheight();

                    //$divlbNav.css("display", "inherit");
                    //$toggleAction.css("border-bottom", "1px solid white");

                    if ($textAreakeno != null && $textAreakeno != undefined) {
                        $textAreakeno.body.style.width = $textAreakeno.body.style.width - 160;
                    }
                }
                else {
                    shrinkLeftDiv();
                    //leftULdynamicheight();

                    $toggleAction.css("border-bottom", "none");
                    if (!callingFromOutsideofWindow) {
                        $divlbNav.css("display", "none");
                    }
                }
            }
            else {
                if ($leftDiv.width() != 40) {
                    shrinkLeftDiv();
                }
            }
            e.stopPropagation();
        };

        function shrinkLeftDiv() {
            $leftDiv.css({ 'width': '40px' });
            $leftDiv.find('ul').hide();
            //$middleDiv.width($middleDiv.width() + 160);
            //$root.find('.vis-Email-leftWrap').width($root.find('.vis-Email-leftWrap').width() + 160);
            //$root.find('.vis-form-data-sub').width($root.find('.vis-Email-leftWrap').width() - 20);

            if (!isEmail) {
                middleDivWidth = formWidth - ($root.find('.vis-email-leftDiv').width() + 40);
                $root.find('.vis-Email-leftWrap').width(middleDivWidth - 15);
                $root.find('.vis-form-data-sub').width(middleDivWidth - 40);
                $middleDiv.width(middleDivWidth);
            }
            else {
                middleDivWidth = formWidth - ($root.find('.vis-email-leftDiv').width() + 40);
                $root.find('.vis-Email-leftWrap').width(middleDivWidth - 355);
                $root.find('.vis-form-data-sub').width($root.find('.vis-Email-leftWrap').width() - 45);
                $middleDiv.width(middleDivWidth);
            }

            if ($textAreakeno != null && $textAreakeno != undefined) {
                $textAreakeno.body.style.width = $textAreakeno.body.style.width + 160;
            }
        };

        function attachContainer(e) {
            if (newdesign == false) {
                if (!$root.find('.vis-email-attachmentContainer').is(":visible")) {
                    var conheight = $root.find('.vis-Email-ContentArea').height();

                    $root.find('.vis-email-attachmentContainer').show();

                    $root.find(".vis-Email-textarea-div").height($root.find(".vis-Email-textarea-div").height() - ($root.find(".vis-email-attachmentContainer").height() + 13));
                    if (fileBrowser == null || fileBrowser == undefined) {

                        createattachmentcontainer();
                        fileBrowser = $root.find("<input type='file' multiple='true' style='display:none;'>");
                        $uploaddiv.append(fileBrowser);

                        $btnupload.on("click", function () {
                            fileBrowser.trigger('click');

                        });

                        //Add file to Latest File Content
                        fileBrowser.change(function () {
                            AppendFile(this);
                        });
                    }
                }
                else {
                    $root.find('.vis-email-attachmentContainer').hide();
                    $root.find(".vis-Email-textarea-div").height($root.find(".vis-Email-textarea-div").height() + ($root.find(".vis-email-attachmentContainer").height() + 13));
                }
            }
            else {

                if (!$root.find('.vis-email-attachmentContainer').is(":visible")) {
                    var conheight = $root.find('.vis-Email-ContentArea').height();


                    // if (attachmentContainerOpen == false) {
                    if (fileBrowser == null || fileBrowser == undefined) {

                        createattachmentcontainer();
                        fileBrowser = $("<input type='file' multiple='true' style='display:none;'>");
                        //Add file to Latest File Content
                        fileBrowser.change(function () {
                            if (this.files.length < 1) {
                                return;
                            }
                            $root.find('.vis-email-attachmentContainer').show();
                            AppendFile(this);
                            //if ($root.find('.vis-email-attachmentContainer').is(':visible')) {
                            //    $root.find(".vis-Email-textarea-div").height($root.find(".vis-Email-textarea-div").height() - ($root.find(".vis-email-attachmentContainer").height() + 13));
                            //}
                            if (callingFromOutsideofWindow) {
                                $root.find(".vis-Email-textarea-div").height($root.find('.vis-Email-ContentArea').height() - ($root.find('.vis-form-horizontal').height() + 30));
                            }
                            else {
                                $root.find(".vis-Email-textarea-div").height($root.find('.vis-Email-ContentArea').height() - ($root.find('.vis-form-horizontal').height() + 50));
                            }


                            if (lstLatestFiles && lstLatestFiles.length > 0) {

                                UploadFiles();
                            }
                        });
                    }

                }
                fileBrowser.trigger('click');
            }
            //  attachmentContainerOpen = true;

        };

        function createattachmentcontainer() {
            $uploaddiv = $('<div></div>');


            var divup = $('<div></div>');

            $root.find('.vis-email-attachmentContainer').append(divup);

            if (newdesign == false) {
                $btnupload = $('<a class="vis-attach-ico browse-ico" style="margin-right:8px;float:right;height:30px;width:30px;margin-top:6px;"></a>');
                $uploaddiv.append($btnupload);
                divup.append($btnupload);
            }

            $Attachdiv = $('<div></div>');

            divup.append($Attachdiv);

            dLAContent = $("<div class='vis-attach-content-wrap' style='height:83px;border-bottom:2px solid rgba(var(--v-c-secondary), 1);padding-bottom:0px'>");
            dLAContent.append($('<div style="height:auto;overflow:auto" ></div>'));
            $Attachdiv.append(dLAContent);
            $root.find('.vis-email-attachmentContainer').append(divReadOnly);
            if (newdesign == false) {
                $insertAttachdiv = $('<div></div>');

                divup.append($insertAttachdiv);
                $btnInsert = $('<a href="javascript:void(0)" class="vis-attach-ico uploadall-ico" style="height:30px;width:30px;margin-right: 7px;float:right"></a>');
                $insertAttachdiv.append($btnInsert);


                $btnInsert.on("click", function () {


                    UploadFiles();
                });
            }
        };

        var showProgress = function (show) {
            if (show) {
                divReadOnly.show();
                divProgress.show();
            }
            else {
                divReadOnly.hide();
                divProgress.hide();
            }
        };

        var invalidExtensions = [];
        var AppendFile = function (sender) {
            invalidExtensions = [];
            for (var i = 0; i < sender.files.length; i++) {
                file = sender.files[i];
                if (file == undefined) {
                    return;
                }
                if (file.size == 0) {
                    continue;
                }

                var allowedExtensions = VIS.context.getContext("#ALLOWED_FILE_EXTENSION");

                if (allowedExtensions && allowedExtensions.length > 0) {
                    if (allowedExtensions.split(',').indexOf('.' + file.name.split('.').pop()) == -1) {
                        invalidExtensions.push(file.name);
                        continue;
                    }
                }


                for (var itm in lstLatestFiles) {
                    if (file.name == lstLatestFiles[itm].name) {
                        window.setTimeout(function () {
                            VIS.ADialog.info('fileAlreadyAttached');
                        }, 2);
                        return;

                    }
                }
                if (filesforAttachmentforOpenFormat != null) {
                    for (var o = 0; o < filesforAttachmentforOpenFormat.length; o++) {
                        if (file.name == filesforAttachmentforOpenFormat[o]) {
                            window.setTimeout(function () {
                                VIS.ADialog.info('fileAlreadyAttached');
                            }, 2);
                            return;

                        }
                    }
                }


                totalChunks = 0;
                for (var itm in lstLatestFiles) {
                    totalChunks += lstLatestFiles[itm].size;
                }


                if ((totalChunks + file.size) > (chunkSize * 24)) {
                    window.setTimeout(function () {
                        VIS.ADialog.info("MaxFileSize25MB");
                    }, 2);
                    return;

                }

                if (file.size > (chunkSize * 24)) {
                    window.setTimeout(function () {
                        VIS.ADialog.info("MaxFileSize25MB");
                    }, 2);
                    return;

                }



                //var windowWidth = $(window).width();
                ///* latop and large display screen size */
                //if (windowWidth >= 1366) {
                //}
                //if (windowWidth > 1024 && windowWidth < 1366) {
                //}
                //else if (windowWidth >= 1000 && windowWidth <= 1024) {
                //}
                //else if (windowWidth < 1000) {
                //}



                var fileInfo = {};
                var dAWrap = $("<div style='margin-bottom:3px' class='vis-attach-file-wrapla'>");
                dLAContent.children(0).append(dAWrap);

                var dTop = $("<div class='vis-attach-file-top'>");
                var btnRemove = $("<a class='vis-file-close-ico'><i class='vis vis-mark'></i></a>");
                dTop.append(btnRemove);
                dAWrap.append(dTop);
                dLAContent.show();

                btnRemove.on("click", function () {

                    var c = null;
                    var divFInfo = $($(this).parent()).parent();
                    // divFInfo.css("display", "none");
                    var html = divFInfo.html();
                    divFInfo.remove();
                    divFInfo = null;
                    for (var itm in lstLatestFiles) {
                        if ((String(html).indexOf(lstLatestFiles[itm].name)) > -1) {
                            totalChunks = totalChunks - itm.size;
                            lstLatestFiles.splice(itm, 1);
                            break;
                        }
                    }

                    filesforAttachmentforNewAttachment.splice(0, filesforAttachmentforNewAttachment.length);

                    for (var itm in lstLatestFiles) {
                        filesforAttachmentforNewAttachment.push(lstLatestFiles[itm].name);
                    }

                    if (!hasMultipleAttachmentRows()) {
                        fitAttachmentStrip();
                        if (callingFromOutsideofWindow) {
                            $root.find(".vis-Email-textarea-div").height($('.vis-Email-ContentArea').height() - ($('.vis-form-horizontal').height() + 30));
                        }
                        else {
                            $root.find(".vis-Email-textarea-div").height($('.vis-Email-ContentArea').height() - ($('.vis-form-horizontal').height() + 50));
                        }
                    }

                    if (lstLatestFiles.length == 0) {
                        $root.find('.vis-email-attachmentContainer').hide();
                        $root.find('.vis-email-attachmentContainer').height(90);
                        $root.find('.vis-attach-content-wrap').height(83);
                        if (callingFromOutsideofWindow) {
                            $root.find(".vis-Email-textarea-div").height($('.vis-Email-ContentArea').height() - ($('.vis-form-horizontal').height() + 30));
                        }
                        else {
                            $root.find(".vis-Email-textarea-div").height($('.vis-Email-ContentArea').height() - ($('.vis-form-horizontal').height() + 50));
                        }
                    }
                    currentFile--;
                });

                var dAContent = $("<div class='vis-attach-file-content'>");
                dAWrap.append(dAContent);

                var dIcon = $("<div class='vis-attach-file-icon'>");
                var imgsrc = getImageUrl(file.name);
                dIcon.append($("<img src='" + imgsrc + "'>"));
                dAContent.append(dIcon);

                var dfInfo = $("<div class='vis-attach-file-text' style='margin-bottom:10px'>");
                var shortName = '';
                var lblFName = $("<p>");
                if (file.name.length > 17) {
                    shortName = file.name.toString().substr(0, 17);
                    lblFName.append(shortName);
                    var aFName = $("<a href='javascript:void(0)' class='VIS_Pref_tooltip'>").append('...');
                    var span = $("<span style='width: inherit;'>");
                    span.append($("<img class='VIS_Pref_callout'>").attr('src', VIS.Application.contextUrl + "Areas/VIS/Images/email-ccc.png").append("ToolTip Text"));
                    span.append($("<label class='VIS_Pref_Label_Font'>").append(file.name));
                    aFName.append(span);
                    lblFName.append(aFName);
                }
                else {
                    lblFName.append(file.name);
                }
                // dfInfo.append($("<p>").append(shortName));
                dfInfo.append(lblFName);
                dfInfo.append($("<p>").append((Number(file.size) / 1024).toFixed(2) + "KB"));
                dAContent.append(dfInfo);
                fileInfo.Name = file.name;
                fileInfo.Size = file.size;
                lstLatestFiles.push(file);

                fitAttachmentStrip();

            }


            if (invalidExtensions && invalidExtensions.length > 0) {
                var FileNames = '';
                for (var item in invalidExtensions) {
                    FileNames += invalidExtensions[item].toString() + ', ';
                }

                var resString = '';
                if (invalidExtensions.length == 1) {
                    resString += 'FileInvalidExtension';
                }
                else {
                    resString += 'FilesInvalidExtension';
                }
                VIS.ADialog.warn(resString, true, FileNames);
            }
        };

        // Are the attachment tiles on more than one row? Judged from where the tiles actually sit.
        function hasMultipleAttachmentRows() {
            var $tiles = dLAContent.children(0).children('.vis-attach-file-wrapla');

            if ($tiles.length < 2) {
                return false;
            }
            return $tiles.last()[0].offsetTop > $tiles.first()[0].offsetTop;
        };

        // Size the attachment strip from its tiles: one row keeps the default size (90 / 83 px); two or more rows
        // get the taller one (155 / 145 px) and scroll beyond that. This replaces a test against a fixed 75px
        // height, which one row of tiles could pass on some screens (font size, display scaling) - the strip then
        // jumped to the tall size and showed blank space under one or two attachments.
        function fitAttachmentStrip() {
            var wrapHeight = 83;
            var containerHeight = 90;

            if (hasMultipleAttachmentRows()) {
                wrapHeight = 145;
                containerHeight = 155;
            }
            else {
                // a single row that is taller than the default (large fonts) is shown whole, not scrolled
                var rowHeight = Math.min(Math.ceil(dLAContent.children(0).outerHeight(true)), 145);

                if (rowHeight > wrapHeight) {
                    containerHeight += rowHeight - wrapHeight;
                    wrapHeight = rowHeight;
                }
            }
            $root.find('.vis-attach-content-wrap').height(wrapHeight);
            $root.find('.vis-email-attachmentContainer').height(containerHeight);
        };

        var getImageUrl = function (fileName) {

            if (fileName == null || fileName.length == 0) {
                return '';
            }
            var index = fileName.lastIndexOf('.');
            var imgUrl = VIS.Application.contextUrl + "Areas/VIS/Images/";
            if (index < 1) {
                //return Default Image
                imgUrl += 'defult.png';
                return imgUrl;
            }
            var ext = fileName.substr(index, fileName.length - index);
            if (ext == '.xlsx' || ext == '.xls') {
                imgUrl += 'excel.png';
            }
            else if (ext == '.html' || ext == '.htm') {
                imgUrl += 'html.png';
            }
            else if (ext == '.pdf') {
                imgUrl += 'pdf.png';
            }
            else if (ext == '.ppt') {
                imgUrl += 'ppt.png';
            }
            else if (ext == '.txt') {
                imgUrl += 'text.png';
            }
            else if (ext == '.docx' || ext == '.doc') {
                imgUrl += 'word.png';
            }
            else if (ext == '.xml') {
                imgUrl += 'xml.png';
            }
            else {
                imgUrl += 'defult.png';
            }
            return imgUrl;
        };

        var AppendFileOldRegion = function (file, size, index) {
            //var dAWrap = $("<div class='attach-file-wrapla'>");
            //dLAContent.append(dAWrap);

            //var dTop = $("<div class='attach-file-top'>");
            //var btnRemove = $("<a class='file-close-ico'>");
            //dTop.append(btnRemove);
            //dAWrap.append(dTop);

            //btnRemove.on("click", function () {
            //    
            //    var c = null;
            //    var divFInfo = $($(this).parent()).parent();
            //    divFInfo.css("display", "none");
            //    var html = divFInfo.html();
            //    divFInfo.empty();
            //    divFInfo = null;
            //    for (var itm in filesforAttachmentforOpenFormat) {
            //        if ((String(html).indexOf(filesforAttachmentforOpenFormat[itm])) > -1) {
            //            filesforAttachmentforOpenFormat.splice(itm, 1);
            //            break;
            //        }
            //    }
            //});

            //filesforAttachmentforOpenFormat.push(file);

            var dAWrap = $("<div class='vis-attach-file-wrapla'>");
            dLAContent.append(dAWrap);
            var dTop = $("<div class='vis-attach-file-top'>");
            var btnRemove = $("<a class='vis-file-close-ico'>");
            dTop.append(btnRemove);
            dAWrap.append(dTop);

            btnRemove.on("click", function () {

                var c = null;
                var divFInfo = $($(this).parent()).parent();
                divFInfo.css("display", "none");
                var html = divFInfo.html();
                divFInfo.empty();
                divFInfo = null;
                for (var itm in filesforAttachmentforOpenFormat) {
                    if ((String(html).indexOf(filesforAttachmentforOpenFormat[itm])) > -1) {
                        filesforAttachmentforOpenFormat.splice(itm, 1);
                        break;
                    }
                }
            });


            var oldFile = {};
            var dAContent = $("<div class='vis-attach-file-content'>");
            dAWrap.append(dAContent);

            var dIcon = $("<div class='vis-attach-file-icon'>");
            dIcon.append($("<img src='" + getImageUrl(file) + "'>"));
            dAContent.append(dIcon);

            var dfInfo = $("<div class='vis-attach-file-text'  style='margin-bottom:10px'>");
            var shortName = '';
            var lblFName = $("<p>");
            if (file.length > 17) {
                shortName = file.toString().substr(0, 17);
                lblFName.append(shortName);
                var aFName = $("<a href='javascript:void(0)' class='VIS_Pref_tooltip'>").append('...');
                var span = $("<span style='width: inherit;'>");
                span.append($("<img class='VIS_Pref_callout'>").attr('src', VIS.Application.contextUrl + "Areas/VIS/Images/email-ccc.png").append("ToolTip Text"));
                span.append($("<label class='VIS_Pref_Label_Font'>").append(file));
                aFName.append(span);
                lblFName.append(aFName);
            }
            else {
                lblFName.append(file);
            }
            dfInfo.append(lblFName);


            dfInfo.append($("<p>").append((Number(size) / 1024).toFixed(2) + "KB"));
            dAContent.append(dfInfo);

            oldFile.Name = file;
            // oldFile.Size = file.Size;
            oldFile.Line_ID = 0;
            oldFile.HaveSource = false;
            oldFile.Source = null;
            oldFile.IsDeleted = false;
            oldFiles.push(oldFile);

        };

        var UploadFiles = function () {


            var fileInfo = null;
            //folder = Date.now().toString();
            //$bsyDiv[0].style.visibility = "visible";


            var tcSingleFile = 0;
            var currentChunk = 0;


            // filesforAttachment.splice(0, filesforAttachment.length);
            var totalSize = 0;
            totalChunks = 0;
            for (var itm in lstLatestFiles) {

                tcSingleFile = parseInt(lstLatestFiles[itm].size / chunkSize);
                if (file.size % chunkSize > 0) {
                    tcSingleFile++;
                }
                totalChunks += tcSingleFile;
                totalSize += lstLatestFiles[itm].size;
                fileInfo = {};
                filesforAttachmentforNewAttachment.push(lstLatestFiles[itm].name);
                fileInfo.Name = lstLatestFiles[itm].name;
                fileInfo.Size = lstLatestFiles[itm].size;
                filesInfo.push(fileInfo);
            }


            if (totalSize > (chunkSize * 24)) {
                return;
            }

            showProgress(true);

            TransferFile();

        };

        var TransferFile = function () {
            if (lstLatestFiles == null || lstLatestFiles.length == 0) {
                showProgress(false);
                $root.find('.vis-email-attachmentContainer').hide();
                $root.find(".vis-Email-textarea-div").height($root.find(".vis-Email-textarea-div").height() + ($root.find(".vis-email-attachmentContainer").height() + 13));
                window.setTimeout(function () {
                    VIS.ADialog.info("NothingToUpload");
                    return;
                }, 2);
            }
            if (currentFile >= lstLatestFiles.length) {
                showProgress(false);
                return;
            }

            var xhr = new XMLHttpRequest();
            var fd = new FormData();
            fd.append("file", lstLatestFiles[currentFile].slice(currentFileChunkNo * chunkSize, currentFileChunkNo * chunkSize + Number(chunkSize)));
            xhr.open("POST", VIS.Application.contextUrl + "Email/SaveAttachmentinTemp?filename=" + lstLatestFiles[currentFile].name + "&folderKey=" + folder, false);

            xhr.onload = function () {
                if (xhr.readyState === xhr.DONE) {
                    if (xhr.status === 200) {
                        if (xhr.responseText && xhr.responseText.indexOf("ERROR") > -1) {
                            var response = xhr.responseText;
                            response = response.replace("ERROR: ", "");
                            for (var itm in lstLatestFiles) {
                                if ((String(response).indexOf(lstLatestFiles[itm].name)) > -1) {
                                    lstLatestFiles.splice(itm, 1);
                                }
                            }
                            VIS.ADialog.warn("FilesInvalidExtension", true, xhr.responseText);

                            // FilesInvalidExtension

                            showProgress(false);
                            IsBusy(false);
                            return;
                        }
                        var response = xhr.responseText;
                        response = response.replace("ERROR: ", "");
                        currentchunk++;
                        currentFileChunkNo++;
                        var totalFileChunk = parseInt(lstLatestFiles[currentFile].size / chunkSize);
                        if (lstLatestFiles[currentFile].size % chunkSize > 0) {
                            totalFileChunk++;
                        }

                        if (currentFileChunkNo == totalFileChunk) {
                            currentFile++;
                            currentFileChunkNo = 0;
                        }

                        if (currentchunk <= totalChunks) {
                            setProgressValue(parseInt((currentchunk / totalChunks) * 100));
                        }
                        window.setTimeout(function () {
                            TransferFile();
                        }, 2);
                    }
                }
            }




            xhr.send(fd);


        };

        var setProgressValue = function (value) {
            divGreen.css('width', value + '%');
            lblpercentage.empty();
            lblpercentage.append(value + '%');
        };

        function dynamicDisplaychange(e) {
            if (this.checked) {
                if ($leftDiv.width() != 40) {
                    $leftDiv.find('ul').show();
                }
                //in ase of dynmic mail, to, bccc and cc will be enabled only for single record.
                //otherwise disable them.
                if (isEmail == true && _curGC.singleRow == false && rowsSource.length > 1) {
                    $to.val('');
                    $to.prop('disabled', true);
                    $cc.val('');
                    $cc.prop('disabled', true);
                    $bcc.val('');
                    $bcc.prop('disabled', true);
                    [$to, $cc, $bcc].forEach(function ($box) { resizeAddressBox($box); });
                }
                flagImg = true;
            }
            else {
                if ($leftDiv.width() != 40) {
                    shrinkLeftDiv();
                }
                if (isEmail == true && _curGC.singleRow == false && rowsSource.length > 1 && $chkBSendPFasAtt.prop("checked") == false) {
                    $to.prop('disabled', false);
                    $cc.prop('disabled', false);
                    $bcc.prop('disabled', false);
                }
                flagImg = false;

                $toggleAction.css("border-bottom", "none");
                if (!callingFromOutsideofWindow) {
                    $divlbNav.css("display", "none");
                }
            }

        };

        function attachDynamicPF(e) {

            if (this.checked) {
                // File Format is always hidden; the print format is always sent as PDF
                $cmbPfFiletype.parent().hide();
                //in ase of dynmic mail, to, bccc and cc will be enabled only for single record.
                //otherwise disable them.

                if (isEmail == true && _curGC.singleRow == false && rowsSource.length > 1) {
                    $to.val('');
                    $to.prop('disabled', true);
                    $cc.val('');
                    $cc.prop('disabled', true);
                    $bcc.val('');
                    $bcc.prop('disabled', true);
                    [$to, $cc, $bcc].forEach(function ($box) { resizeAddressBox($box); });
                }
            }
            else {
                $cmbPfFiletype.parent().hide();
                if (isEmail == true && _curGC.singleRow == false && rowsSource.length > 1 && $dynamicDisplay.prop("checked") == false) {
                    $to.prop('disabled', false);
                    $cc.prop('disabled', false);
                    $bcc.prop('disabled', false);
                }
            }


        };

        function addPrintOption() {


            $.ajax({
                url: VIS.Application.contextUrl + "JsonData/GetReportFileTypes",
                datatype: "json",
                type: "post",
                cache: false,
                data: {
                    AD_Process_ID: _curtab.getAD_Process_ID()
                },
                success: function (data) {
                    if (data == null) {
                        return;
                    }
                    var d = jQuery.parseJSON(data);

                    if (d.length == 0) {

                        return;
                    }
                    for (var i = 0; i < d.length; i++) {
                        $cmbPfFiletype.append($("<option value=" + d[i].Key + ">" + d[i].Name + "</option>"));
                    }
                }
            });
        };

        function insertSelectedField(e) {
            var fieldText = '@@' + $(this).text() + '@@';

            if (IsSyncEditor) {
                // Insert inside Syncfusion DocumentEditor
                try {
                    rteObj.documentEditor.editor.insertText(fieldText);
                }
                catch (ex) {
                    console.log("Syncfusion insertSelectedField error:", ex);
                }
                return;
            }

            // ---- Existing Kendo logic ----
            $textAreakeno.paste(fieldText);
        };

        function preview(e) {

            if (IsSyncEditor) {

                // Get SFDT from Syncfusion
                var sfdtData = rteObj.documentEditor.serialize();

                var obj = {
                    sfdtContent: sfdtData
                };

                var formData = new FormData();
                formData.append("sfdtContent", sfdtData);

                $.ajax({
                    url: VIS.Application.contextUrl + "Email/ConvertSfdtToHtml",
                    type: "POST",
                    data: formData,
                    processData: false,   // IMPORTANT for FormData
                    contentType: false,
                    success: function (html) {
                        previewContent(html);
                    }
                });

                return;
            }

            var html = $textAreakeno.value();
            previewContent(html);
        }


        function previewContent(html) {
            var finalhtmls = '';
            if (_curGC.singleRow == false || rowsSource.length > 0) {
                finalhtmls = parseHtml1(html, 0);
            }
            else {
                finalhtmls = parseHtml2(html)
            }
            var $preDiv = $('<div></div>');
            $preDiv.append(finalhtmls);

            $($preDiv.find('table')).css({ "width": '100%', "border": "1px solid Black" });
            $($preDiv.find('td')).css({ "border": "1px solid Black" });

            var chp = new VIS.ChildDialog();
            chp.setHeight(420);
            chp.setWidth(850);
            chp.setTitle(VIS.Msg.getMsg("Preview"));
            chp.setModal(true);
            chp.setContent($preDiv);
            chp.show();
            chp.hidebuttons();
        }

        function send(e) {
            var subj = $subject.val();
            var body = $textAreakeno.value();

            var canExecute = true;

            if ((subj == null || subj == "" || subj.trim().length == 0) && (body == null || body == "" || body.trim().length == 0)) {
                canExecute = false;
                VIS.ADialog.confirm("SendWithoutSubjectandBody", true, "", "Confirm", function (result) {
                    if (result) {
                        sendCallback(e, subj, body);
                    }
                });

                return;
                subj = " ";    //done bcoz mail is not being sent if subject length is 0....
            }
            else {
                if (subj == null || subj == "" || subj.trim().length == 0) {
                    canExecute = false;
                    VIS.ADialog.confirm("SendWithoutSubject", true, "", "Confirm", function (result) {
                        if (result) {
                            sendCallback(e, subj, body);
                        }
                    });
                    return;
                    subj = " ";     //done bcoz mail is not being sent if subject length is 0....
                }
                if (body == null || body == "" || body.trim().length == 0) {
                    canExecute = false;
                    //if (!VIS.ADialog.ask(VIS.Msg.getMsg("SendWithoutBody"))) {
                    //    return;
                    //}
                    VIS.ADialog.confirm("SendWithoutBody", true, "", "Confirm", function (result) {
                        if (result) {
                            sendCallback(e, subj, body);
                        }
                    });
                    return;

                }
            }

            if (canExecute) {
                sendCallback(e, subj, body);
            }
        };

        function sendCallback(e, subj, body) {
            hsaValidinputmails = false;

            var toval = $to.val();
            var bccVal = $bcc.val();
            var ccval = $cc.val();


            if (toval.trim().length > 0) {
                if (toval.contains(';')) {
                    var arraybcc = toval.split(';');
                    for (var i = 0; i < arraybcc.length; i++) {
                        if (arraybcc[i] != null && arraybcc[i] != "") {
                            if (!validateEmail(arraybcc[i].trim())) {
                                window.setTimeout(function () {
                                    VIS.ADialog.info("NotValidEmail", true, ":" + arraybcc[i]);

                                }, 2);
                                return;
                            }
                            else {
                                hsaValidinputmails = true;
                            }
                        }
                    }
                }
                else {
                    if (!validateEmail(toval.trim())) {
                        window.setTimeout(function () {
                            VIS.ADialog.info("NotValidEmail", true, ":" + toval);

                        }, 2);
                        return;
                    }
                    else {
                        hsaValidinputmails = true;
                    }
                }
            }

            if (ccval.trim().length > 0) {
                if (ccval.contains(';')) {
                    var arraybcc = ccval.split(';');
                    for (var i = 0; i < arraybcc.length; i++) {
                        if (arraybcc[i] != null && arraybcc[i] != "") {
                            if (!validateEmail(arraybcc[i].trim())) {
                                window.setTimeout(function () {
                                    VIS.ADialog.info("NotValidEmail", true, ":" + arraybcc[i]);

                                }, 2);
                                return;
                            }
                            else {
                                hsaValidinputmails = true;
                            }
                        }
                    }
                }
                else {
                    if (!validateEmail(ccval.trim())) {
                        window.setTimeout(function () {
                            VIS.ADialog.info("NotValidEmail", true, ":" + ccval);
                        }, 2);
                        return;
                    }
                    else {
                        hsaValidinputmails = true;
                    }
                }
            }


            if (bccVal.trim().length > 0) {
                if (bccVal.contains(';')) {
                    var arraybcc = bccVal.split(';');
                    for (var i = 0; i < arraybcc.length; i++) {
                        if (arraybcc[i] != null && arraybcc[i] != "") {
                            if (!validateEmail(arraybcc[i].trim())) {
                                window.setTimeout(function () {
                                    VIS.ADialog.info("NotValidEmail", true, ":" + arraybcc[i]);

                                }, 2);
                                return;
                            }
                            else {
                                hsaValidinputmails = true;
                            }
                        }
                    }
                }
                else {
                    if (!validateEmail(bccVal.trim())) {
                        window.setTimeout(function () {
                            VIS.ADialog.info("NotValidEmail", true, ":" + bccVal);

                        }, 2);
                        return;
                    }
                    else {
                        hsaValidinputmails = true;
                    }
                }
            }


            //for static mails
            var mail = [];

            if ($dynamicDisplay.prop("checked") == false && $chkBSendPFasAtt.prop("checked") == false) {
                var hasMailID = false;
                var mailInfo = {};



                mailInfo.To = toval;
                mailInfo.Cc = ccval;

                mailInfo.Bcc = [];

                if (bccVal.contains(';')) {
                    var arraybcc = bccVal.split(';');
                    for (var i = 0; i < arraybcc.length; i++) {
                        if (arraybcc[i] != null && arraybcc[i] != "") {
                            mailInfo.Bcc.push(arraybcc[i]);
                        }
                    }
                }
                else {
                    if (bccVal != null && bccVal != "") {
                        mailInfo.Bcc.push(bccVal);
                    }
                }


                if ($bccChkList != null && $bccChkList != undefined) {

                    selectedValues = [];
                    $("[id*=CheckBoxList1]:checked").each(function () {
                        selectedValues.push($(this).val());
                    });

                    if (selectedValues.length > 0) {
                        for (var l = 0; l < selectedValues.length; l++) {

                            if (!validateEmail(selectedValues[l])) {
                                window.setTimeout(function () {
                                    VIS.ADialog.info("NotValidEmail", true, ":" + selectedValues[l]);

                                }, 2);
                                return;
                            }
                            hasMailID = true;
                            mailInfo.Bcc.push(selectedValues[l]);
                        }
                    }
                }



                mailInfo.Subject = subj;

                // mailInfo.Body = $textAreakeno.value();
                mailInfo.TableID = currentTable_ID;
                // window the mail is sent from, names the print format attachment
                mailInfo.WindowID = (_curtab != null) ? _curtab.getAD_Window_ID() : 0;
                mailInfo.Recordids = '';

                if (rowsSingleView != null) {
                    if (_curGC.singleRow == false || rowsSource.length > 0) {
                        var recsIDs = '';
                        for (var r = 0; r < rowsSource.length; r++) {
                            recsIDs += rowsSource[r][_curtab.keyColumnName.toLower()] + ",";
                        }
                        mailInfo.Recordids = recsIDs;
                    }
                    else {
                        if (Record_ID > 0) {
                            mailInfo.Recordids = Record_ID;
                        }
                        else {
                            if (_curGC.singleRow == true) {
                                mailInfo.Recordids = _curtab.getField(_curtab.keyColumnName.toLower()).value;
                            }
                            else {
                                mailInfo.Recordids = rowsSingleView[_curtab.keyColumnName.toLower()];
                            }
                        }
                    }
                }
                else {
                    if (Record_ID > 0) {
                        mailInfo.Recordids = Record_ID;
                    }
                }
                mailInfo.AttachmentFolder = folder;

                if (!hasMailID) {
                    if (!hsaValidinputmails) {
                        window.setTimeout(function () {
                            VIS.ADialog.info("NoEmailAddressFound");

                        }, 2);
                        return;
                    }
                }

                mail.push(mailInfo);
            }
            //for dynamic mails
            else {
                selectedValues = [];
                var selectedRecs = [];
                var currentRec = [];
                $("[id*=CheckBoxList1]:checked").each(function () {
                    selectedValues.push($(this).val());
                    selectedRecs.push($(this).data('recid'));
                    currentRec.push($(this).data('currentrec'));
                });

                if (selectedValues.length > 0) {
                    for (var l = 0; l < selectedValues.length; l++) {
                        if (!validateEmail(selectedValues[l])) {
                            window.setTimeout(function () {
                                VIS.ADialog.info("NotValidEmail", true, ":" + selectedValues[l]);

                            }, 2);
                            return;
                        }
                    }

                    for (var z = 0; z < selectedValues.length; z++) {

                        if (_curGC.singleRow == true && rowsSource.length == 0) {
                            var mailRes = createDynmicmails(rowsSingleView, 0);
                            if (mailRes == null || mailRes == undefined) {
                                return;
                            }
                            mail.push(mailRes);
                        }
                        else {
                            for (var r = 0; r < rowsSource.length; r++) {
                                if (selectedRecs[z] == rowsSource[r][_curtab.getKeyColumnName().toLower()]) {
                                    var mailRes = null;
                                    if (currentRec[z] == "N") {
                                        mailRes = createDynmicmails(rowsSource[r], r, selectedValues[z])
                                    }
                                    else {
                                        mailRes = createDynmicmails(rowsSource[r], r)
                                    }

                                    if (mailRes == null || mailRes == undefined) {
                                        continue;
                                    }
                                    mail.push(mailRes);
                                }
                            }
                        }
                    }
                }
                else if (hsaValidinputmails) {
                    if (_curGC.singleRow == true && rowsSource.length == 0) {
                        var mailRes = createDynmicmails(rowsSingleView, 0);
                        if (mailRes == null || mailRes == undefined) {
                            return;
                        }
                        mail.push(mailRes);
                    }
                    else {
                        for (var r = 0; r < rowsSource.length; r++) {
                            var mailRes = createDynmicmails(rowsSource[r], r)
                            if (mailRes == null || mailRes == undefined) {
                                continue;
                            }
                            mail.push(mailRes);
                        }
                    }
                }

                //if (_curGC.singleRow == true && rowsSource.length == 0) {
                //    var mailRes = createDynmicmails(rowsSingleView, 0);
                //    if (mailRes == null || mailRes == undefined) {
                //        return;
                //    }
                //    mail.push(mailRes);
                //}
                //else {
                //    for (var r = 0; r < rowsSource.length; r++) {

                //        var mailRes = createDynmicmails(rowsSource[r], r)
                //        if (mailRes == null || mailRes == undefined) {
                //            continue;
                //        }
                //        mail.push(mailRes);
                //    }
                //}
            }
            if (mail.length == 0) {
                window.setTimeout(function () {
                    VIS.ADialog.info("NoEmailAddressFound");

                }, 2);
                return;
            }

            var mails = JSON.stringify(mail);
            var wantNotification = true;

            var pfFiletype = 'X';// no Action
            if ($chkBSendPFasAtt.prop("checked")) {
                pfFiletype = 'P'; // always PDF (File Format field is hidden)
            }


            //VIS.ADialog.confirm("WantAlertMessage", true, "", "Confirm", function (result) {
            //    if (result) {
            //        wantNotification = true;
            //    }


            $bsyDiv[0].style.visibility = "visible";
            var datainit = {
                mails: VIS.Utility.encodeText(mails), AD_User_ID: ctx.getAD_User_ID(), AD_Client_ID: ctx.getAD_Client_ID(),
                AD_Org_ID: ctx.getAD_Org_ID(), attachment_ID: attachmentID, fileNamesFornNewAttach: JSON.stringify(filesforAttachmentforNewAttachment),
                fileNamesForopenFormat: JSON.stringify(filesforAttachmentforOpenFormat), mailFormat: VIS.Utility.encodeText($textAreakeno.value()),
                notify: wantNotification, strDocAttach: VIS.context.getContext("DocumentAttachViaEmail_" + self.windowNo),
                /** tab panel- null check ** Dt: 05/07/2021 ** Modified By: Kumar **/
                AD_Process_ID: ((_curtab != null) ? _curtab.getAD_Process_ID() : 0), printformatfileType: pfFiletype
            };
            $.ajax({
                url: VIS.Application.contextUrl + "Email/SendMail",
                data: datainit,
                datatype: "json",
                type: "post",
                cache: false,
                async: true,
                success: function (data) {
                    $bsyDiv[0].style.visibility = "hidden";
                    var res = JSON.parse(data);
                    if (res == "") {
                        self.dispose();
                        self = null;
                        if (doc != null) {
                            doc.dispose();
                        }
                        doc = null;
                    }
                    else {
                        window.setTimeout(function () {

                            VIS.ADialog.info(res);
                            if (res.contains("MailSent")) {
                                VIS.context.setContext("DocumentAttachViaEmail_" + self.windowNo, "");
                            }
                        }, 2);
                    }
                }
            });


            //});




        };

        function validateEmail(email) {
            var re = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
            return re.test(email);
        }

        function saveAttachment(e) {
            var subj = $subject.val();

            if (subj == null || subj == "" || subj.trim().length == 0) {
                VIS.ADialog.info("PleaseAddSubject");
                return;
            }
            var html = "";
            if (IsSyncEditor) {

                var sfdt = rteObj.documentEditor.serialize();

                var formData = new FormData();
                formData.append("sfdtContent", sfdt);

                $.ajax({
                    url: VIS.Application.contextUrl + "Email/ConvertSfdtToHtml",
                    type: "POST",
                    async: false,
                    data: formData,
                    processData: false,   // IMPORTANT for FormData
                    contentType: false,
                    success: function (result) {
                        html = result;
                    }
                });

            } else {
                html = $textAreakeno.value();
            }


            if (html == null || html == "" || html == undefined || html.trim().length < 1) {
                return;
            }
            var finalhtmls = '';
            var values = {};

            rowsSource = _curGC.getSelectedRows();

            // this is data source for single View Records
            rowsSingleView = _curtab.getRecords()[_curtab.getCurrentRow()];


            if (_curGC.singleRow == false || rowsSource.length > 0) {
                for (var r = 0; r < rowsSource.length; r++) {
                    values[rowsSource[r][_curtab.keyColumnName.toLower()]] = listofSelectedItems1(html, r);
                }
            }
            else {
                if (Record_ID > 0) {
                    values[Record_ID] = listofSelectedItems2(html);
                }
                else {
                    values[rowsSingleView[_curtab.keyColumnName.toLower()]] = listofSelectedItems2(html);
                }
            }

            $bsyDiv[0].style.visibility = "visible";

            $.ajax({
                url: VIS.Application.contextUrl + "Email/SaveAttachment",
                datatype: "json",
                type: "post",
                cache: false,
                data: { subject: subj, AD_Table_ID: currentTable_ID, html: VIS.Utility.encodeText(html), values: JSON.stringify(values) },
                success: function (data) {
                    $bsyDiv[0].style.visibility = "hidden";
                    VIS.ADialog.info("LetterAttached");
                    //var result = JSON.parse(data);
                    //htt = result;
                    //var datauri = 'data:application/pdf;base64,' + htt;

                    //window.open(datauri);
                    //return;
                },
                error: function (err) {
                    //A potentially dangerous Request.Form value was detected from the client
                    //VIS.ADialog.error("PotentiallyDangerous");
                    console.log(err);
                    // Always release the loading mask so the user can correct the letter and continue
                    $bsyDiv[0].style.visibility = "hidden";
                    VIS.ADialog.error("LetterNotAttached");
                }
            });

        };

        function pdf(e) {
            var html = "";
            if (IsSyncEditor) {
                var sfdtData = rteObj.documentEditor.serialize();

                var obj = {
                    sfdtContent: sfdtData
                };

                var formData = new FormData();
                formData.append("sfdtContent", sfdtData);

                $.ajax({
                    url: VIS.Application.contextUrl + "Email/ConvertSfdtToHtml",
                    type: "POST",
                    async: false,
                    data: formData,
                    processData: false,   // IMPORTANT for FormData
                    contentType: false,
                    success: function (res) {
                        html = res;
                    }
                });

            } else {

                html = $textAreakeno.value();
            }
            if (html == null || html == "" || html == undefined || html.trim().length < 1) {
                return;
            }
            var finalhtmls = '';
            var values = [];

            rowsSource = _curGC.getSelectedRows();

            // this is data source for single View Records
            rowsSingleView = _curtab.getRecords()[_curtab.getCurrentRow()];


            if (_curGC.singleRow == false || rowsSource.length > 0) {

                for (var r = 0; r < rowsSource.length; r++) {
                    //  finalhtmls += parseHtml1(html, r) + '~';

                    values.push(listofSelectedItems1(html, r));
                    //doc.fromHTML(finalhtmls, 15, 15, {
                    //    'elementHandlers': {}
                    //});
                    //doc.addPage();
                }


            }
            else {

                values.push(listofSelectedItems2(html));
                //finalhtmls = parseHtml2(html);
                //doc.fromHTML(finalhtmls, 15, 15, {
                //    'elementHandlers': {}
                //});
            }



            //newLetters = [];
            //newLetters.push({ Body: finalhtmls, Subject: "asdadsaDSA" });



            $bsyDiv[0].style.visibility = "visible";

            //var mywindow = window.open();
            //mywindow.document.write('<html><head>');
            //mywindow.document.write('</head><body >');

            //mywindow.document.write(html);

            //mywindow.document.write('</body></html>');
            //mywindow.print();

            $.ajax({
                url: VIS.Application.contextUrl + "Email/InsertAttachmentText",
                datatype: "json",
                type: "post",
                cache: false,
                data: { html: VIS.Utility.encodeText(html), values: JSON.stringify(values), isSyncDoc: IsSyncEditor },
                success: function (data) {
                    $bsyDiv[0].style.visibility = "hidden";
                    var result = JSON.parse(data);
                    htt = result;
                    // var datauri = 'data:application/pdf;charset=utf-8;base64,' + htt;
                    var datauri = htt;


                    //var iframe = "<iframe width='100%' height='100%' style='direction:rtl'  src='" + datauri + "'></iframe>"

                    //var x = window.open();
                    //x.document.open();
                    //x.document.write(iframe);
                    //x.document.close();

                    window.open(VIS.Application.contextUrl + datauri);


                    //var mywindow = window.open();
                    //mywindow.document.write('<html dir="rtl"><head>');
                    //mywindow.document.write('</head><body >');
                    //mywindow.document.write(htt);

                    //mywindow.document.write('</body></html>');
                    return;
                },
                error: function (err) {
                    console.log(err);
                    $bsyDiv[0].style.visibility = "hidden";
                    VIS.ADialog.error("LetterNotAttached");
                }
            });
        };

        function uploadToDMS(e) {

            var subj = $subject.val();
            if (subj == null || subj == "" || subj.trim().length == 0) {
                VIS.ADialog.info("PleaseAddSubject");
                return;
            }

            var html = "";
            if (IsSyncEditor) {
                var sfdtData = rteObj.documentEditor.serialize();

                var obj = {
                    sfdtContent: sfdtData
                };

                var formData = new FormData();
                formData.append("sfdtContent", sfdtData);

                $.ajax({
                    url: VIS.Application.contextUrl + "Email/ConvertSfdtToHtml",
                    type: "POST",
                    async: false,
                    data: formData,
                    processData: false,   // IMPORTANT for FormData
                    contentType: false,
                    success: function (res) {
                        html = res;
                    }
                });

            } else {

                html = $textAreakeno.value();
            }
            if (html == null || html == "" || html == undefined || html.trim().length < 1) {
                return;
            }

            $bsyDiv[0].style.visibility = "visible";

            var values = [];

            rowsSource = _curGC.getSelectedRows();

            // This is data source for single View Records
            rowsSingleView = _curtab.getRecords()[_curtab.getCurrentRow()];

            var recordIds = [];

            for (var i = 0; i < rowsSource.length; i++) {
                recordIds.push(rowsSource[i][(_curtab.gridTable.gTable._tableName + '_ID').toLower()]);
            }

            if (_curGC.singleRow == false || rowsSource.length > 0) {

                for (var r = 0; r < rowsSource.length; r++) {

                    values.push(listofSelectedItems1(html, r));
                }
            }
            else {

                values.push(listofSelectedItems2(html));
            }

            window.VADMS.uploadfromotherform(0, _curtab.getAD_Window_ID(), currentTable_ID, recordIds, _curGC.aPanel.$parentWindow.getName(), _curtab.getName(),
                self.windowNo, _curtab.getAD_Tab_ID(), subj, VIS.Utility.encodeText(html), JSON.stringify(values), $bsyDiv);
        }


        var isCallNew = 0;
        function createNewLetter(e) {
            onOkOpentn = false;
            isCallNew = 0;

            // ---------------------------
            // WHEN SUBJECT OR BODY CHANGED
            // ---------------------------
            if ($SubjectTextChange == 1) {

                var hasContent = false;

                if (IsSyncEditor) {
                    // Syncfusion content check
                    var sfdt = rteObj.documentEditor.serialize();
                    hasContent = sfdt && sfdt.length > 50;  // SFDT blank doc is very small
                }
                else {
                    // Kendo content check
                    hasContent = ($textAreakeno.value() != "" || $subject.val() != "");
                }

                if (hasContent) {
                    VIS.ADialog.confirm("DoYouWantToSave", true, "", "Confirm", function (result) {

                        if (!result) {

                            // ---------- DISCARD CHANGES ----------
                            $subject.val("");

                            if (IsSyncEditor) {
                                // Clear Syncfusion document
                                rteObj.documentEditor.openBlank();
                            } else {
                                // Clear Kendo; the signature stays unless the user had deleted it
                                $textAreakeno.value(hasSignature() ? "<p><br></p>" + signatureBlock() : '');
                            }

                            selectedTemplateID = 0;
                            $btnHdrSave.css("opacity", "1");
                            $SubjectTextChange = 0;
                        }
                        else {
                            // ---------- SAVE THEN CREATE NEW ----------
                            save(e);
                            $SubjectTextChange = 0;
                            isCallNew = 1;
                        }
                    });

                    return; // stop here — callback continues the flow
                }
            }


            $subject.val("");

            if (IsSyncEditor) {
                // Syncfusion blank document
                rteObj.documentEditor.openBlank();
            } else {
                // Kendo blank document; the signature stays unless the user had deleted it
                $textAreakeno.value(hasSignature() ? "<p><br></p>" + signatureBlock() : '');
            }

            selectedTemplateID = 0;
            $btnHdrSave.css("opacity", "1");
            $SubjectTextChange = 0;
        }




        var openFormatClientID = ctx.getAD_Client_ID();
        var onOkOpentn = false;
        var getMailFormat = null;
        var openCallAgain = 0;
        function open(e) {
            var openDailogshow = 0;
            openCallAgain = 0;
            var mailformat = new VIS.Openmailformat(_curGC.gTab.getAD_Window_ID(), isEmail);
            getMailFormat = mailformat;

            var hasContent = false;

            if (IsSyncEditor) {
                // Syncfusion content check
                var sfdt = rteObj.documentEditor.serialize();
                hasContent = sfdt && sfdt.length > 50 && $subject.val() != "" // SFDT blank doc is very small
            } else {
                // Kendo content check
                hasContent = $textAreakeno.value() != "" && $subject.val() != "" && $SubjectTextChange == 1
            }


            if (!isEmail) {
                isCallNew = 0;
                if (hasContent) {
                    VIS.ADialog.confirm("DoYouWantToSave", true, "", "Confirm", function (result) {
                        if (!result) {
                            //$subject.val("");
                            //$textAreakeno.value('');
                            selectedTemplateID = 0;
                            $btnHdrSave.css("opacity", "1");
                            $SubjectTextChange = 0;
                            mailformat.show();
                        }
                        else {
                            save(e);
                            openCallAgain = 1;
                            onOkOpentn = true;
                        }
                    });
                    openDailogshow = 1;
                }
            }

            if (openDailogshow == 0) {
                mailformat.show();
            }
            mailformat.onClose = function () {
                $SubjectTextChange = 0;
                var selectedRow = mailformat.getSelectedRow();
                if (selectedRow != null && selectedRow != undefined) {
                    // changes done by Bharat on 27 Sep 2018 to habdle issue of open text format
                    selectedTemplateID = selectedRow.AD_TEXTTEMPLATE_ID;
                    openFormatClientID = selectedRow.AD_CLIENT_ID;
                    $subject.val(selectedRow.SUBJECT);

                    if (openFormatClientID != ctx.getAD_Client_ID()) {

                        $btnHdrSave.css("opacity", "0.4");
                    }
                    else {

                        $btnHdrSave.css("opacity", "1");
                    }


                    if (selectedRow.ISDYNAMICCONTENT == "Y") {
                        $dynamicDisplay.prop("checked", false).trigger("click");

                    }
                    else {
                        $dynamicDisplay.prop("checked", true).trigger("click");

                    }

                    if (selectedRow.AD_Window_ID != null && selectedRow.AD_Window_ID != undefined && selectedRow.AD_Window_ID > 0) {
                        saveForAllWindows = false;
                    }
                    else {
                        saveForAllWindows = true;
                    }

                    formatName = selectedRow.NAME;

                    if (IsSyncEditor) {
                        $.ajax({
                            url: VIS.Application.contextUrl + "Email/ConvertHtmlToSfdt",
                            type: "POST",
                            async: false,
                            data: { htmlContent: encodeURIComponent(selectedRow.MAILTEXT) },
                            success: function (sfdt) {
                                rteObj.documentEditor.open(sfdt.sfdtContent);
                            }
                        });
                    }
                    else {
                        // The format replaces the body; the signature goes back below it unless the user had deleted it
                        $textAreakeno.value(selectedRow.MAILTEXT + (hasSignature() ? signatureBlock() : ""));
                    }
                }
                onOkOpentn = false;
            };
        };

        function saveAs(e) {
            var text = "";

            if (IsSyncEditor) {
                var sfdt = rteObj.documentEditor.serialize();

                var formData = new FormData();
                formData.append("sfdtContent", sfdt);

                $.ajax({
                    url: VIS.Application.contextUrl + "Email/ConvertSfdtToHtml",
                    type: "POST",
                    async: false,
                    data: formData,
                    processData: false,   // IMPORTANT for FormData
                    contentType: false,
                    success: function (result) {
                        text = result;
                    }
                });
            }
            else {
                text = withoutSignature($textAreakeno.value()); // a format does not keep the signature
            }

            if (text != null && text.trim() != "" && text != undefined) {
                var newformat = new VIS.Newmailformat(isEmail);
                newformat.show();
                newformat.onClose = function () {


                    formatName = newformat.getName();
                    saveForAllWindows = newformat.saveForAll();

                    saveFormat(0, text);
                };
            }
        };

        function save(e) {

            if (openFormatClientID != ctx.getAD_Client_ID()) {
                return;
            }

            var text = "";

            if (IsSyncEditor) {
                var sfdt = rteObj.documentEditor.serialize();
                var formData = new FormData();
                formData.append("sfdtContent", sfdt);

                $.ajax({
                    url: VIS.Application.contextUrl + "Email/ConvertSfdtToHtml",
                    type: "POST",
                    async: false,
                    data: formData,
                    processData: false,   // IMPORTANT for FormData
                    contentType: false,
                    success: function (result) {
                        text = result;    // HTML returned
                    }
                });
            }
            else {
                text = withoutSignature($textAreakeno.value());  // existing kendo; a format does not keep the signature
            }

            if (text != null && text != "" && text != undefined) {
                if (selectedTemplateID > 0) {
                    saveFormat(selectedTemplateID, text);
                }
                else {
                    saveAs();
                }
            }
        };


        //Refresh Email IDs..
        function refresh(e) {
            $bccChkList.empty();        //Create already added mail address.

            loadEmails(true); // Load emails

            loadFields(true); // Load Feilds and their bpartner's email IDS....
            //  initEmailAutoComplete();  
        };

        function cancel(e) {
            self.dispose();
            self = null;
        };

        function saveFormat(id, text) {
            var inputData = {
                id: id,
                AD_Client_ID: ctx.getAD_Client_ID(),
                AD_Org_ID: ctx.getAD_Org_ID(),
                name: VIS.Utility.encodeText(formatName),
                isDynamic: $dynamicDisplay.prop("checked"),
                subject: VIS.Utility.encodeText($subject.val()),
                text: VIS.Utility.encodeText(text),
                saveforAll: saveForAllWindows,
                AD_Window_ID: _curtab.getAD_Window_ID(),
                folderName: folder,
                attachmentID: attachmentID
            };

            $.ajax({
                type: 'POST',
                url: VIS.Application.contextUrl + "Email/SaveFormats",
                data: inputData,
                success: function (data) {
                    selectedTemplateID = parseInt(data);
                    openFormatClientID = ctx.getAD_Client_ID();
                    $btnHdrSave.css("opacity", "1");
                    $SubjectTextChange = 0;

                    if (!isEmail) {
                        if (isCallNew == 1) {
                            $subject.val("");
                            $textAreakeno.value("");

                        }
                        if (onOkOpentn == true) {
                            window.setTimeout(function () {
                                if (openCallAgain == 1) {
                                    open();
                                    onOkOpentn = false;
                                }
                            }, 200);
                        }
                    }
                }
            });

        };


        /* Will be visible when user click on link of CC & Bcc*/
        function showBccpanel(e) {
            if ($bcc.is(':visible')) {
                $bcc.hide();
                $cc.hide();
                //   $root.find(".vis-Email-textarea-div").height($root.find(".vis-Email-textarea-div").height() + 85);


                if (!$root.find('.vis-email-attachmentContainer').is(":visible")) {
                    $root.find(".vis-Email-textarea-div").height($root.height() - 180);

                }
                else {
                    $root.find(".vis-Email-textarea-div").height($root.height() - 365);
                }


            }
            else {
                $bcc.show();
                $cc.show();
                // $root.find(".vis-Email-textarea-div").height($root.height() - 265);


                if (!$root.find('.vis-email-attachmentContainer').is(":visible")) {

                    $root.find(".vis-Email-textarea-div").height($root.height() - 255);
                }
                else {
                    $root.find(".vis-Email-textarea-div").height($root.height() - 440);
                }
            }
        };

        function createDynmicmails(source, i, email) {
            var hasMail = false;

            var mailInfo = {};
            mailInfo.To = $to.val();
            mailInfo.Cc = $cc.val();
            mailInfo.Bcc = [];
            if ($bcc.val().contains(';')) {
                var arraybcc = $bcc.val().split(';');
                for (var i = 0; i < arraybcc.length; i++) {
                    if (arraybcc[i] != null && arraybcc[i] != "") {
                        mailInfo.Bcc.push(arraybcc[i]);
                    }
                }
            }
            else {
                if ($bcc.val() != null && $bcc.val() != "") {
                    mailInfo.Bcc.push($bcc.val());
                }
            }

            if (email) {
                if (!validateEmail(email)) {
                    window.setTimeout(function () {
                        VIS.ADialog.info("NotValidEmail", true, ":" + email);
                        return;
                    }, 2);
                }
                mailInfo.Bcc.push(email);
                hasMail = true;
            }
            else if ($bccChkList != null && $bccChkList != undefined) {
                if (Object.keys(source).indexOf("email") > -1 && selectedValues.indexOf(source['email']) > -1) {
                    //var lis = $bccChkList.children('li');
                    //if (lis.length > 0) {
                    //    for (var l = 0; l < lis.length; l++) {
                    //        mailInfo.bcc.push($(lis[l]).data('email'));
                    //    }
                    //}
                    if (!validateEmail(source['email'])) {
                        window.setTimeout(function () {
                            VIS.ADialog.info("NotValidEmail", true, ":" + source['email']);
                            return;
                        }, 2);
                    }
                    mailInfo.Bcc.push(source['email']);
                    hasMail = true;
                }
                else if (!_curGC.singleRow == false && rowsSource.length == 1) {

                }
                else {
                    if (!_curGC.singleRow == false || rowsSource.length > 1) {
                        return;
                    }
                }
            }

            var sssub = $subject.val();
            if (sssub.trim().length == 0) {
                sssub = "  ";
            }
            mailInfo.Subject = sssub;  //done bcoz mail is not being sent if subject length is 0....
            mailInfo.TableID = currentTable_ID;
            mailInfo.WindowID = (_curtab != null) ? _curtab.getAD_Window_ID() : 0;
            if (_curGC.singleRow == true && rowsSource.length == 0) {
                mailInfo.Recordids = Record_ID;
            }
            else {
                mailInfo.Recordids = source[_curtab.keyColumnName.toLower()];
            }
            if (_curGC.singleRow == false) {
                mailInfo.Body = listofSelectedItems1($textAreakeno.value(), i);
            }
            else {
                mailInfo.Body = listofSelectedItems2($textAreakeno.value());
            }

            mailInfo.AttachmentFolder = folder;

            if (_curGC.singleRow == true || rowsSource.length == 1) {
                if (!hasMail) {
                    if (!hsaValidinputmails) {
                        return;
                    }
                }
            }
            return mailInfo;
        };
        /* function addRecipient(mailInfo, email) {
             if (mailInfo.To == null || mailInfo.To.trim().length === 0) {
                 mailInfo.To = email;
             } else {
                 mailInfo.Bcc.push(email);
             }
         }*/
        ///For Multi Row Selection
        function listofSelectedItems1(html, i) {
            var copyhtml = html;
            var retValues = {};
            while (copyhtml.indexOf("@@") > -1) {
                copyhtml = copyhtml.substring(copyhtml.indexOf("@@") + 2);
                var fieldname = copyhtml.substring(0, copyhtml.indexOf("@@"));
                var fieldValue = null;
                var columnName = Object.keys(_curGC.getColumnNames()).filter(function (key) { return _curGC.getColumnNames()[key] === fieldname })[0];
                if (columnName != undefined && columnName != null) {
                    if (VIS.DisplayType.IsLookup(_curtab.getField(columnName).getDisplayType()) || VIS.DisplayType.Location == _curtab.getField(columnName).getDisplayType()) {
                        if (rowsSource[i][columnName.toLower()] != null && rowsSource[i][columnName.toLower()] != undefined) {
                            fieldValue = _curtab.getField(columnName.toLower()).lookup.getDisplay(rowsSource[i][columnName.toLower()]);
                        }
                    }
                    else if (VIS.DisplayType.IsDate(_curtab.getField(columnName).getDisplayType())) {
                        var displayType = _curtab.getField(columnName).getDisplayType()
                        fieldValue = _curtab.getField(columnName).value;

                        if (VIS.DisplayType.Date == displayType) {
                            fieldValue = new Date(fieldValue).toLocaleDateString();
                        }
                        else if (VIS.DisplayType.Time == displayType) {
                            fieldValue = new Date(fieldValue).toLocaleTimeString();
                        }
                        else {
                            fieldValue = new Date(fieldValue).toLocaleString();
                        }

                        //toLocaleDateString
                        //toLocaleTimeString
                    }
                    else {
                        fieldValue = rowsSource[i][columnName.toLower()];
                    }
                }
                copyhtml = copyhtml.substring(copyhtml.indexOf("@@") + 2);
                retValues['@@' + fieldname + '@@'] = fieldValue;
            }
            return retValues;
        };

        ///For Single View Selection
        function listofSelectedItems2(html) {
            var copyhtml = html;
            var retValues = {};
            while (copyhtml.indexOf("@@") > -1) {
                copyhtml = copyhtml.substring(copyhtml.indexOf("@@") + 2);
                var fieldname = copyhtml.substring(0, copyhtml.indexOf("@@"));
                var fieldValue = null;
                var columnName = Object.keys(_curGC.getColumnNames()).filter(function (key) { return _curGC.getColumnNames()[key] === fieldname })[0];
                if (columnName != undefined && columnName != null) {
                    if (VIS.DisplayType.IsLookup(_curtab.getField(columnName).getDisplayType()) || VIS.DisplayType.Location == _curtab.getField(columnName).getDisplayType()) {
                        if (rowsSource.length > 0 && rowsSource[0][columnName.toLower()] != null && rowsSource[0][columnName.toLower()] != undefined) {
                            fieldValue = _curtab.getField(columnName.toLower()).lookup.getDisplay(rowsSource[0][columnName.toLower()]);
                        }
                        else if (rowsSingleView[columnName.toLower()] != null && rowsSingleView[columnName.toLower()] != undefined) {
                            fieldValue = _curtab.getField(columnName.toLower()).lookup.getDisplay(rowsSingleView[columnName.toLower()]);
                        }
                    }
                    else if (VIS.DisplayType.IsDate(_curtab.getField(columnName).getDisplayType())) {
                        var displayType = _curtab.getField(columnName).getDisplayType();
                        fieldValue = _curtab.getField(columnName).value;

                        if (VIS.DisplayType.Date == displayType) {
                            fieldValue = new Date(fieldValue).toLocaleDateString();
                        }
                        else if (VIS.DisplayType.Time == displayType) {
                            fieldValue = new Date(fieldValue).toLocaleTimeString();
                        }
                        else {
                            fieldValue = new Date(fieldValue).toLocaleString();
                        }

                    }
                    else {
                        if (_curGC.singleRow == true && rowsSource.length == 0) {
                            fieldValue = _curtab.getField(columnName).value;
                        }
                        else {
                            if (rowsSource && rowsSource.length > 0) {
                                fieldValue = rowsSource[0][columnName.toLower()];
                            }
                            else
                                fieldValue = rowsSingleView[columnName.toLower()];
                        }
                    }
                }
                copyhtml = copyhtml.substring(copyhtml.indexOf("@@") + 2);
                retValues['@@' + fieldname + '@@'] = fieldValue;
            }
            return retValues;
        };

        ///For Multi Row Selection
        function parseHtml1(html, i) {
            var finalhtmlperRecord = html;
            var copyhtml = html;
            while (copyhtml.indexOf("@@") > -1) {
                copyhtml = copyhtml.substring(copyhtml.indexOf("@@") + 2);
                var fieldname = copyhtml.substring(0, copyhtml.indexOf("@@"));
                var fieldValue = null;
                var columnName = Object.keys(_curGC.getColumnNames()).filter(function (key) { return _curGC.getColumnNames()[key] === fieldname })[0];
                if (columnName != undefined && columnName != null) {
                    if (VIS.DisplayType.IsLookup(_curtab.getField(columnName).getDisplayType()) || VIS.DisplayType.Location == _curtab.getField(columnName).getDisplayType()) {
                        if (rowsSource[i][columnName.toLower()] != null && rowsSource[i][columnName.toLower()] != undefined) {
                            //fieldValue = _curtab.getField(columnName.toLower()).lookup.lookup[" " + rowsSource[i][columnName.toLower()]].Name;
                            fieldValue = _curtab.getField(columnName.toLower()).lookup.getDisplay(rowsSource[i][columnName.toLower()]);
                        }
                    }
                    else if (VIS.DisplayType.IsDate(_curtab.getField(columnName).getDisplayType())) {

                        var displayType = _curtab.getField(columnName).getDisplayType();
                        fieldValue = _curtab.getField(columnName).value;

                        if (VIS.DisplayType.Date == displayType) {
                            fieldValue = new Date(fieldValue).toLocaleDateString();
                        }
                        else if (VIS.DisplayType.Time == displayType) {
                            fieldValue = new Date(fieldValue).toLocaleTimeString();
                        }
                        else {
                            fieldValue = new Date(fieldValue).toLocaleString();
                        }

                    }
                    else {
                        fieldValue = rowsSource[i][columnName.toLower()];
                    }
                }
                copyhtml = copyhtml.substring(copyhtml.indexOf("@@") + 2);
                if (fieldValue != null && fieldValue != undefined) {
                    finalhtmlperRecord = finalhtmlperRecord.replace('@@' + fieldname + '@@', fieldValue);
                }
                else {
                    finalhtmlperRecord = finalhtmlperRecord.replace('@@' + fieldname + '@@', "");
                }
            }

            return finalhtmlperRecord;
        };

        ///For Single View Selection
        function parseHtml2(html) {

            var copyhtml = html;
            while (copyhtml.indexOf("@@") > -1) {
                copyhtml = copyhtml.substring(copyhtml.indexOf("@@") + 2);
                var fieldname = copyhtml.substring(0, copyhtml.indexOf("@@"));
                var fieldValue = null;
                var columnName = Object.keys(_curGC.getColumnNames()).filter(function (key) { return _curGC.getColumnNames()[key] === fieldname })[0];


                if (columnName != undefined && columnName != null) {
                    if (VIS.DisplayType.IsLookup(_curtab.getField(columnName).getDisplayType()) || VIS.DisplayType.Location == _curtab.getField(columnName).getDisplayType()) {
                        if (rowsSingleView[columnName.toLower()] != null && rowsSingleView[columnName.toLower()] != undefined) {
                            fieldValue = _curtab.getField(columnName.toLower()).lookup.getDisplay(rowsSingleView[columnName.toLower()]);
                        }
                        else {
                            fieldValue = "";
                        }
                    }
                    else if (VIS.DisplayType.IsDate(_curtab.getField(columnName).getDisplayType())) {

                        var displayType = _curtab.getField(columnName).getDisplayType()
                        fieldValue = _curtab.getField(columnName).value;

                        if (VIS.DisplayType.Date == displayType) {
                            fieldValue = new Date(fieldValue).toLocaleDateString();
                        }
                        else if (VIS.DisplayType.Time == displayType) {
                            fieldValue = new Date(fieldValue).toLocaleTimeString();
                        }
                        else {
                            fieldValue = new Date(fieldValue).toLocaleString();
                        }
                    }
                    else {
                        if (_curGC.singleRow == true && rowsSource.length == 0) {
                            fieldValue = _curtab.getField(columnName).value;
                            if (fieldValue == null) {
                                fieldValue = "";
                                //$($textAreakeno.selectionRestorePoint.range.commonAncestorContainer.parentNode).remove();
                            }
                        }
                        else {
                            fieldValue = rowsSingleView[columnName.toLower()];
                        }
                    }
                }
                copyhtml = copyhtml.substring(copyhtml.indexOf("@@") + 2);
                html = html.replace('@@' + fieldname + '@@', fieldValue);
            }
            return html;


        };

        function setDesignOnSizeChange() {

            var middleDivWidth = 0;
            $root.height(formHeight);
            $root.width(formWidth);
            $root.find('.contentArea').css('height', $root.height() - 42);


            $root.find('.vis-Email-BccList').height(1);

            $root.find('.vis-email-leftDiv').height($root.find('.contentArea').height());
            if (callingFromOutsideofWindow) {
                if (!$root.find('.vis-email-attachmentContainer').is(":visible")) {

                    $root.find(".vis-Email-textarea-div").height($root.height() - 220);
                }
                else {
                    $root.find(".vis-Email-textarea-div").height($root.height() - 385);
                }

                $root.find('.vis-form-data-sub').width($root.find('.vis-Email-leftWrap').width() - 85);
                middleDivWidth = $root.width() - 40;
            }
            else {
                if (isEmail) {


                    if ($root.find('.vis-email-attachmentContainer').is(":visible")) {
                        $root.find(".vis-Email-textarea-div").height($root.height() - ($root.find('.vis-email-attachmentContainer').height() + 150));

                        //if ($textAreakeno != null && $textAreakeno != undefined) {
                        //    $textAreakeno.body.style.height = ($root.find(".vis-Email-textarea-div").height() - 80) + "px";
                        //}
                    }
                    else {
                        //$root.find(".vis-Email-textarea-div").height($root.height() - ($root.find('.vis-email-attachmentContainer').height() + 50));

                        $root.find(".vis-Email-textarea-div").height($root.height() - ($root.find('.vis-email-attachmentContainer').height() + 95));

                        //if ($textAreakeno != null && $textAreakeno != undefined) {
                        //    $textAreakeno.body.style.height = ($root.find(".vis-Email-textarea-div").height() - 80) + "px";
                        //}
                    }
                    //middleDivWidth = $root.width() - 232;
                    middleDivWidth = formWidth - ($root.find('.vis-email-leftDiv').width() + 30);
                    $root.find('.vis-Email-leftWrap').width(middleDivWidth - 355);
                    $root.find('.vis-form-data-sub').width($root.find('.vis-Email-leftWrap').width() - 45);
                }
                else {

                    $root.find(".vis-Email-textarea-div").height($root.height() - (125 + 60));
                    if (rteObj) {
                        rteObj.height = ($root.height() - (125 + 60)) + "px";   // apply
                        rteObj.dataBind();
                    }

                    if ($textAreakeno != null && $textAreakeno != undefined) {
                        //if ($textAreakeno != null && $textAreakeno != undefined) {
                        //    $textAreakeno.body.style.height = ($root.find(".vis-Email-textarea-div").height() - 80) + "px";
                        //}
                        //$textAreakeno.height($root.height() - (125 + 30 + 10));
                    }
                    // $('.vis-Email-leftWrap').css("width", '100%');
                    //middleDivWidth = $root.width() - 232;
                    middleDivWidth = formWidth - ($root.find('.vis-email-leftDiv').width() + 30);
                    $root.find('.vis-Email-leftWrap').width(middleDivWidth - 15);
                    $root.find('.vis-form-data-sub').width(middleDivWidth - 40);

                }

            }


            if ($middleDiv != null) {
                $middleDiv.css('width', middleDivWidth - 10);
                //window.setInterval(function () {
                //    $middleDiv.css('width', middleDivWidth);
                //}, 200);
            }

            if ($textAreakeno != null && $textAreakeno != undefined) {
                $textAreakeno.body.style.width = (middleDivWidth - 370) + "px";
            }

            if (!callingFromOutsideofWindow) {
                if (window.VADMS) {
                    $root.find('.vis-Email-BccList').height($root.find('.vis-Email-rytContent').height() - ($root.find('.vis-Email-rytForm').height() + 310));
                }
                else {
                    $root.find('.vis-Email-BccList').height($root.find('.vis-Email-rytContent').height() - ($root.find('.vis-Email-rytForm').height() + 70));
                }
            }

        };

        /* function initEmailAutoComplete() {
             if (callingFromOutsideofWindow || !isEmail) return;
 
             [$to, $cc, $bcc].forEach(function ($inp) {
                 if (!$inp || $inp.length === 0) return;
 
                 // already attached -> nothing to refresh, the source is remote
                 if ($inp.data("kendoAutoComplete")) return;
 
                 try {
                     $inp.kendoAutoComplete({
                         filter: "contains",
                         minLength: 2,
                         delay: 300,
                         separator: "; ",
                         clearButton: false,
                         dataSource: {
                             serverFiltering: true,
                             transport: {
                                 read: function (options) {
                                     var f = options.data.filter;
                                     var term = (f && f.filters && f.filters.length > 0) ? f.filters[0].value : "";
 
                                     // 1) reference emails from the checklist (instant)
                                     var local = getReferenceEmails().filter(function (e) {
                                         return e.toLowerCase().indexOf(String(term).toLowerCase()) > -1;
                                     });
                                     var t = getTableInfo();
                                     // 2) all other emails from the server
                                     $.ajax({
                                         url: VIS.Application.contextUrl + "Email/SearchEmails",
                                         type: "POST",
                                         datatype: "json",
                                         cache: false,
                                         *//*data: { term: term },*//*
data: { term: term, tableName: t.tableName, tableID: t.tableID },
success: function (data) {
var remote = [];
try {
remote = (typeof data === "string") ? JSON.parse(data) : data;
} catch (ex) { remote = []; }
if (!$.isArray(remote)) remote = [];

// merge, reference emails first, no duplicates
var seen = {};
var merged = [];
local.concat(remote).forEach(function (e) {
var key = String(e).toLowerCase();
if (!seen[key]) {
seen[key] = true;
merged.push(e);
}
});
options.success(merged);
},
error: function () {
options.success(local);
}
});
}
}
}
});
} catch (ex) {
console.log("AutoComplete not available", ex);
}
});
}*/
        // suggests the addresses of the client's users (by e-mail, first, last or full name) in the To / Cc / Bcc boxes;
        // ';' separates several addresses. Also without a record (new mail from the Inbox): the search does not need the table.
        function initAddressAutoComplete() {
            if (!isEmail || !$.fn.autocomplete) {
                return;
            }

            [$to, $cc, $bcc].forEach(function ($box) {
                if (!$box || $box.length === 0) {
                    return;
                }
                initBoxAutoComplete($box);
            });
        }

        function initBoxAutoComplete($box) {
            $box.autocomplete({
                minLength: 2,
                delay: 300,
                source: function (request, response) {
                    // only the address being typed (after the last ';') is searched
                    var parts = request.term.split(';');
                    var term = parts.pop().trim();
                    // right after "; " show the list for the next address without waiting for 2 characters
                    var afterSeparator = parts.length > 0 && term.length == 0;
                    if (term.length < 2 && !afterSeparator) {
                        response([]);
                        return;
                    }
                    // addresses already entered are not suggested again
                    var entered = parts.map(function (p) { return p.trim().toLowerCase(); });
                    var t = getTableInfo();
                    searchEmails(term, t.tableName, t.tableID, [], {
                        success: function (list) {
                            response($.grep(list, function (e) {
                                return entered.indexOf(suggestionAddress(e).toLowerCase()) == -1;
                            }));
                        }
                    });
                },
                focus: function () {
                    // keep the typed text while moving through the suggestions
                    return false;
                },
                select: function (event, ui) {
                    // replace the address being typed and append ';' so the next address can be typed straight away
                    // (send skips empty parts, so a trailing ';' is valid)
                    var parts = this.value.split(';');
                    parts.pop();
                    parts.push(ui.item.value);
                    this.value = parts.map(function (p) { return p.trim(); }).join('; ') + ';';
                    resizeAddressBox($box);
                    return false;
                },
                open: function () {
                    // the form sits in a modal dialog, lift the list above it
                    var z = 0;
                    $box.parents().each(function () {
                        var pz = parseInt($(this).css("z-index"), 10);
                        if (!isNaN(pz) && pz > z) {
                            z = pz;
                        }
                    });
                    $box.autocomplete("widget").css("z-index", z + 9998);
                }
            });
        }

        // To / Cc / Bcc are one-line textareas so several ';' separated addresses wrap instead of running out of view
        function initAddressBoxes() {
            [$to, $cc, $bcc].forEach(function ($box) {
                if (!$box || $box.length === 0) {
                    return;
                }
                $box.on("keydown", function (e) {
                    // no new lines in an address box; Enter still picks an autocomplete item
                    if (e.keyCode == 13) {
                        e.preventDefault();
                        // a suggestion list is open: let autocomplete handle Enter (its select appends ';')
                        if ($box.data("ui-autocomplete") && $box.autocomplete("widget").is(":visible")) {
                            return;
                        }
                        // manually typed address: append ';' so the next one can be typed straight away
                        var val = this.value.replace(/\s+$/, "");
                        var last = val.split(';').pop().trim();
                        if (last.length > 0 && validateEmail(last)) {
                            this.value = val + ";";
                            resizeAddressBox($box);
                        }
                    }
                });
                $box.on("input focus", function () {
                    // pasted lines become ';' separated addresses
                    if (/[\r\n]/.test(this.value)) {
                        this.value = this.value.replace(/\s*[\r\n]+\s*/g, "; ").replace(/^; |; $/g, "");
                    }
                    resizeAddressBox($(this));
                });
                resizeAddressBox($box);
            });
        }

        // fits the box height to its text up to the css max-height, then scrolls
        function resizeAddressBox($box) {
            if (!$box || $box.length === 0 || !$box.is(":visible")) {
                return;
            }
            var box = $box[0];
            var oldHeight = $box.outerHeight();
            box.style.height = "auto";
            var borders = box.offsetHeight - box.clientHeight;
            var maxHeight = parseInt($box.css("max-height"), 10) || 100;
            var fullHeight = box.scrollHeight + borders;
            box.style.height = Math.min(fullHeight, maxHeight) + "px";
            box.style.overflowY = fullHeight > maxHeight ? "auto" : "hidden";

            // the Bcc checklist below has a fixed height, give it back / take the height the box changed by
            var delta = $box.outerHeight() - oldHeight;
            if (delta != 0 && !callingFromOutsideofWindow) {
                var $list = $root.find('.vis-Email-BccList');
                $list.height($list.height() - delta);
            }
        }

        function searchEmails(term, tableName, tableID, local, options) {
            var t = getTableInfo();
            $.ajax({
                url: VIS.Application.contextUrl + "Email/SearchEmails",
                type: "POST",
                dataType: "json",
                cache: false,
                data: {
                    term: term,
                    tableName: tableName,
                    tableID: tableID
                },
                success: function (data) {
                    var remote = [];
                    try {
                        remote = (typeof data === "string") ? JSON.parse(data) : data;
                    } catch (ex) {
                        remote = [];
                    }

                    if (!$.isArray(remote)) remote = [];

                    var seen = {};
                    var merged = [];

                    local.concat(remote).forEach(function (e) {
                        var key = suggestionAddress(e).toLowerCase();
                        if (!seen[key]) {
                            seen[key] = true;
                            merged.push(e);
                        }
                    });

                    options.success(merged);
                },
                error: function () {
                    options.success(local);
                }
            });
        }
        // the address of a suggestion: { label: "Full Name <address>", value: address } from the server, or a plain address
        function suggestionAddress(e) {
            return String(e && e.value != null ? e.value : e);
        }
        // returns window id / name of the window the mail form was opened from
        function getTableInfo() {
            var info = { tableName: "", tableID: currentTable_ID || 0 };

            if (_curtab != null && _curtab.gridTable && _curtab.gridTable.gTable) {
                info.tableName = _curtab.gridTable.gTable._tableName || "";
            }
            return info;
        }
        this.showCcBccMails = function (mailcc, mailbcc) {
            if (mailcc != undefined && mailcc != null && mailcc != '')
                ccmail = mailcc;
            if (mailbcc != undefined && mailbcc != null && mailbcc != '')
                bccmail = mailbcc;
        }

        this.show = function () {
            ch = new VIS.ChildDialog();
            ch.setHeight(800);
            ch.setWidth(1600);
            ch.setTitle(VIS.Msg.getMsg("EMail"));
            ch.setModal(true);
            ch.show();

            ch.setContent($root);
            initializeComponent();
        };

        this.disposeComponent = function () {
            closeAttachOptionOverLay();
            //this.frame = null;
            //this.windowNo = 0;
            ctx = null;
            ch = null;
            bpColumnName = "";
            //rowsSource = null;
            //rowsSingleView = null;
            currentTable_ID = 0;
            //selectedValues.clear();
            selectedValues = null;

            //if ($btnHdrCancel != null) {
            //    $btnHdrCancel.off('click');
            //}
            if (!callingFromOutsideofWindow) {
                if ($btnHdrOpen != null)
                    $btnHdrOpen.off('click');
                if ($btnHdrPreview != null)
                    $btnHdrPreview.off('click');
                if ($btnHdrSave != null)
                    $btnHdrSave.off('click');
                if ($btnHdrSaveAs != null)
                    $btnHdrSaveAs.off('click');
                if ($imgAction != null)
                    $imgAction.off('click');
                if ($ulFieldNames != null)
                    $ulFieldNames.remove();
                if ($imgAction != null)
                    $imgAction.remove();
                if ($bccChkList != null)
                    $bccChkList.remove();
                if ($dynamicDisplay != null)
                    $dynamicDisplay.remove();
                if ($txtArea != null)
                    $txtArea.remove();
            }
            if ($btnHdrSend != null) {
                $btnHdrSend.off('click');
            }
            if (fileBrowser != null && fileBrowser != undefined) {
                fileBrowser.off("change");
                fileBrowser.off("click");
            }



            $ulFieldNames = null;
            if ($root != null)
                $root.remove();
            $root = null;
            if ($leftDiv != null) {
                $leftDiv.remove();
            }
            $leftDiv = null;
            if ($middleDiv != null)
                $middleDiv.remove();
            $middleDiv = null;
            if ($rightDiv != null)
                $rightDiv.remove();
            $rightDiv = null;
            //$imgAction.remove();
            $imgAction = null;
            // $bccChkList.remove();
            $bccChkList = null;
            //$dynamicDisplay.remove();
            $dynamicDisplay = null;
            if (isEmail) {
                if ($to != null)
                    $to.remove();
                $to = null;
                if ($bcc != null)
                    $bcc.remove();
                $bcc = null;
                if ($cc != null)
                    $cc.remove();
                $cc = null;
            }
            if ($subject != null)
                $subject.remove();
            $subject = null;
            //  $txtArea.remove();
            $txtArea = null;
            if ($textAreakeno != null && $textAreakeno != undefined) {
                $textAreakeno.destroy();
            }
            $textAreakeno = null;
            if ($leftfootArea != null)
                $leftfootArea.remove();
            $leftfootArea = null;

            $btnHdrPreview = null;
            $btnHdrSend = null;
            $btnHdrCancel = null;
            $btnHdrOpen = null;
            $btnHdrSave = null;
            $btnHdrSaveAs = null;

            if ($chkBSendPFasAtt != null) {
                $chkBSendPFasAtt.off("click");
                $chkBSendPFasAtt = null;
            }
            if ($cmbPfFiletype != null) {
                $cmbPfFiletype = null;
            }

            if (window.VADMS) {
                if ($btnUploadToDMS != null) {
                    $btnUploadToDMS.off('click');
                }
                $btnUploadToDMS = null
            }

            //self = null;
        };

        this.sizeChanged = function (height, width) {

            formHeight = height;
            formWidth = width;
            if (isViewLoaded == true) {
                setDesignOnSizeChange();
                this.leftULsize();
            }
        };


        this.ShowDMSDocumentAttchment = function () {

            var docLst = null;
            var a = null;
            $attachDmsDoc.children().remove();
            var attachDocUl = $("<ul></ul>");
            if (VIS.context.getContext("DocumentAttachViaEmail_" + self.windowNo) != "") {
                $dmsheader.empty();
                $dmsheader.append(VIS.Msg.getMsg("Documents"));
                docLst = VIS.context.getContext("DocumentAttachViaEmail_" + self.windowNo).split("|");
                for (var i = 0; i < docLst.length; i++) {
                    if (docLst[i].trim() == "") {
                        continue;
                    }
                    a = docLst[i].split(":");
                    attachDocUl.append("<Li><input type='checkbox' checked value='" + a[0] + "'> " + a[1] + "</Li>");
                }
                $attachDmsDoc.append(attachDocUl);
            }
            else {
                $dmsheader.empty();
            }

            attachDocUl.on("click", "input", function () {
                var strAttachDocs = "";
                var id = $(this).attr("value");
                if (!$(this).is(":checked")) {
                    var l = VIS.context.getContext("DocumentAttachViaEmail_" + self.windowNo).split("|");
                    var r = jQuery.grep(l, function (value) {
                        if (!value.trim().contains(id.toString().trim()))
                            return value;
                    });
                    for (var i = 0; i < r.length; i++) {
                        if (i == 0) {
                            strAttachDocs += r[i].trim();
                        }
                        else {
                            strAttachDocs += "|" + r[i].trim();
                        }
                    }
                }
                else if ($(this).is(":checked")) {
                    var f = id + ":" + $(this).text();
                    strAttachDocs = VIS.context.getContext("DocumentAttachViaEmail_" + self.windowNo);
                    if (strAttachDocs != "") {
                        strAttachDocs += "|" + f;
                    }
                    else { strAttachDocs += f; }
                }
                VIS.context.setContext("DocumentAttachViaEmail_" + self.windowNo, strAttachDocs);

            });
            // self.IsBusy(false);
        };

        this.IsBusy = function (isShow) {

            if (isShow) {
                isBusy.css("display", "block");
            }
            else { isBusy.css("display", "none"); }
            isBusy.appendTo($root);
        };

    };

    //Must Implement with same parameter
    Email.prototype.init = function (windowNo, frame) {
        //Assign to this Varable
        this.frame = frame;
        this.windowNo = windowNo;
        frame.hideHeader(true);
        this.initializeComponent();

        this.frame.getContentGrid().append(this.getRoot());

    };
    Email.prototype.refresh = function () {
        //this.IsBusy(true);
        if (window.VADMS) {
            this.ShowDMSDocumentAttchment();
        }
        this.leftULsize();
    };
    //Must implement dispose
    Email.prototype.dispose = function () {
        /*CleanUp Code */
        //dispose this component
        this.disposeComponent();

        //call frame dispose function
        if (this.frame)
            this.frame.dispose();
        this.frame = null;
    };

    VIS.Email = Email;

})(VIS, jQuery);





//;(function($) {
//    $.fn.hasScrollBar = function() {
//        return this.get(0).scrollHeight > this.height();
//    }
//})(jQuery);