<template>
    <v-container fluid class="px-0 pt-0">
        <v-row>
            <v-col cols="12">
                <v-card>
                    <v-container fluid class="pt-0">
                        <v-row dense class="pa-1">
                            <v-col cols="2">
                                <BaseSelect :label="$t('Company')" v-model="selectedCompany" :lstData="companyList"
                                    item-text="TEXT" item-value="PK" @change="onChangeCompany" />
                            </v-col>
                            <v-col cols="2">
                                <BaseDatePicker v-model="month" outlined :label="$t('date')" default></BaseDatePicker>
                            </v-col>
                            <v-col cols="2">
                                <BaseDatePicker v-model="month_to" outlined :label="$t('date_to')" default>
                                </BaseDatePicker>
                            </v-col>

                            <v-col cols="2" style="margin-top: -14px;">
                                <v-text-field :label="$t('GRAPHIC_CODE/STYLE_CODE')" v-model="txtAccCD_NM"
                                    @keypress.enter="search">
                                </v-text-field>
                            </v-col style>
                            <v-col cols="1">
                                <div class="d-flex justify-end">
                                    <BaseButton icon_type="search" :btn_text="$t('search')" @onclick="search" />
                                </div>
                            </v-col>
                            <v-col cols="1" v-if="selectedTab == 'tabOrder'">
                                <div class="d-flex justify-end">
                                    <BaseButton icon_type="print" :btn_text="$t('print')" @onclick="onReport" />
                                </div>
                            </v-col>
                            <v-col cols="1" v-if="selectedTab !== 'tabOrder'">
                                <div class="d-flex justify-end">
                                    <BaseButton icon_type="print" :btn_text="$t('print-CSV')" @onclick="onReportCSV" />
                                </div>
                            </v-col>
                            <v-col cols="1" style="margin-top: -4px ">
                                <v-btn icon tile color=" error" v-on="on" :disabled="isProcessing"
                                    @click="OnDeleteMaster">
                                    <v-icon>mdi-trash-can</v-icon>
                                </v-btn>
                            </v-col>
                        </v-row>
                        <v-row dense>
                            <v-col cols="2">
                                <BaseSelect :label="$t('FACTORY')" v-model="lstFactory" :lstData="bizPlaceList"
                                    item-text="TEXT" item-value="PK" @change="onChangeFactory" />
                            </v-col>
                            <v-col cols="3">
                                <BaseSelect :label="$t('Item')" v-model="lstItem" :lstData="bizItem" item-text="TEXT"
                                    item-value="PK" @change="onChangeItem" />
                            </v-col>
                            <v-col cols="0">
                            </v-col>
                            <v-col cols="0" v-if="true">
                            </v-col>
                            <v-col />
                            <v-col cols="6" v-if="canImport">
                                <GwImportExcelFile :label="$t('import_file')" :impTempFile="imp_template_file"
                                    :impProc="imp_store_prod" :impStartRow="imp_start_row" :impEndCol="impEndCol"
                                    :impValidValue="impValidValue" :impValidCol="impValidCol"
                                    :impAddParam="[this.month.replace('-', ''), selectedCompany, lstFactory, lstItem]"
                                    @onAfterImport="onAfterImport" />
                            </v-col>

                            <v-col cols="6" v-else>
                                <v-alert dense type="warning" text>
                                    {{ $t('⚠️ Please select Factory and Item to import!') }}
                                </v-alert>
                            </v-col>

                            <div v-if="isLoading" class="loading-overlay">
                                <div class="loading-message">
                                    <div class="loading-spinner"></div>
                                    <div>{{ loadingMessage.english }}</div>
                                    <div>{{ loadingMessage.vietnamese }}</div>
                                    <button @click="cancelAction" class="cancel-button">cancel</button>
                                </div>
                            </div>
                        </v-row>
                    </v-container>
                </v-card>
            </v-col>
        </v-row>
        <v-row>
            <v-col md="4" cols="4" class="align-self-center">
                <v-btn-toggle dense mandatory :color="currentTheme" v-model="selectedTab">
                    <v-btn value="tabOrder">{{ $t("Order") }}</v-btn>
                </v-btn-toggle>
            </v-col>
        </v-row>
        <v-row no-gutters>
            <v-col>
                <keep-alive>
                    <component :is="selectedTab" :ref="selectedTab" :searchParams="searchData"
                        :selectedCompany="selectedCompany"></component>
                </keep-alive>
            </v-col>
        </v-row>
        <AttachmentsDialog ref="refAttachments" table_name="TSH_MATCHING_SAMPLE_FILE" :master_table_pk="0" />
    </v-container>
</template>
<script>
import GwImportExcelFile from '@/components/control/GwImportExcelFile.vue';
export default {
    layout: "default",
    middleware: "user",
    components: {
        tabOrder: () => import("@/components/part/sw/fx/swfx010_Order"),
        tabExport: () => import("@/components/part/sw/fx/swfx010_Export"),
        AttachmentsDialog: () => import("@/components/dialog/AttachmentsDialog"),
        GwImportExcelFile
    },

    data: () => ({
        canImport: false,
        on: null,
        isLoading: false,
        loadingMessage: '',
        isProcessing: true,
        selectedTab: undefined,
        selectedCompany: "",
        lstItem: "ALL",
        txtAccountCode: "",
        txtAccountName: "",
        txtAccountCcy: "",
        txtAccCD_NM: "",
        txtNation: "",
        txtPartnerID: "",
        txtPartnerName: "",
        txtPartnerCD_NM: "",
        companyList: [],
        inputSearch: "",
        searchType: "OBJ_ID",
        searchData: {
            value: "",
            type: "",

        },
        month_to: "",
        month: "",
        deli_date: "",
        menu: false,
        modal: false,
        selectedAccountType: "Y",
        txtBookCCY: "",
        bizPlaceList: [],
        bizItem: [],
        LengthUpper: [],
        lstFactory: "ALL",

        lstLengthUpper: "",
        accountTypeList: [],
        selectedAccountType: "",
        imp_validate: "",
        imp_start_row: 2,
        impEndCol: 73,
        imp_template_file: 'report/sw/10/rpt_import_swfx010_vt.xlsx',// RPT_IMP_ORDER_TAIWAN
        imp_store_prod: 'SW_IMP_SWFX010_ORDER',
        tab_staus: 1,
        impValidValue: '',
        impValidCol: -1,
    }),
    async created() {
        this.onChangeItem();
    },
    watch: {
        lstFactory(newVal) {
            this.updateImportPermission();
        },
        lstItem(newVal) {
            this.updateImportPermission();
        },
        selectedTab(val) {

            this.impValidValue = '';
            this.impValidCol = -1;
            if (val == "tabOrder") {//ORDER
                this.tab_staus = 1;
                this.impEndCol = 73;
                this.imp_start_row = 2;
                this.imp_template_file = 'report/sw/fx/rpt_import_swfx010_vt.xlsx';
                this.imp_store_prod = 'SW_IMP_SWFX010_ORDER';

            }
            // if (val == "tabExport") {//Translate
            //     this.tab_staus = 2;
            //     //alert(this.lstFactory+"-0-"+this.tab_staus);
            //     if (this.lstFactory == 'ENG-ANTA-QR') {
            //         //alert(this.lstFactory);
            //         this.impEndCol = 25;
            //         this.imp_start_row = 2;
            //         this.imp_template_file = 'report/sw/nk/swnk030_import_order_detail_v2.xlsx';
            //         this.imp_store_prod = 'SZ_IMP_SWNK030_ORDER_DTL_V2';
            //     }
        }

    },
    mounted() {
        this.getCompanyList();
        const seft = this;
        this.getListCodes();
        document.addEventListener("paste", function (event) {
            var clipText = event.clipboardData.getData("Text");
        });
    },
    computed: {
        user() {
            return this.$store.getters["auth/user"];
        }
    },

    methods: {
        onTabChange(newTab) {
            this.currentTab = newTab;
        },
        openAccountDialog() {
            this.$refs.accountDialog.dialogIsShow = true;
        },
        openPartnerDialog() {
            this.$refs.partnerDialog.dialogIsShow = true;
        },
        mappingAccount(item) {
            this.txtAccountCode = item.AC_CD;
            this.txtAccountName = item.AC_NM;
            this.txtAccCD_NM = item.AC_CD + ' - ' + item.AC_NM;
            this.txtAccountCcy = item.CCY;
        },
        mappingPartner(item) {
            this.txtPartnerID = item.PARTNER_ID;
            this.txtPartnerName = item.PARTNER_NAME;
            this.txtPartnerCD_NM = item.PARTNER_ID + ' - ' + item.PARTNER_NAME;
        },
        async getCompanyList() {
            const dso = { type: "list", selpro: "sp_sel_list_commoncode", para: ["SWFLEX01"] };
            const result = await this._dsoCall(dso, "select", false);
            if (result) {
                this.companyList = result;
            }
            else {
                this.companyList = [];
            }
        },
        async onChangeCompany() {
            const dso = { type: "list", selpro: "sp_sel_list_commoncode", para: ["SWFLEX02"] };
            const result = await this._dsoCall(dso, "select", false);
            if (result) {
                this.bizPlaceList = result;
            }
            else {
                this.bizPlaceList = [];
            }
        },
        async onChangeItem() {
            const dso = {
                type: "list",
                selpro: "sp_sel_list_commoncode",
                para: ["SWFLEX03"]
            };

            try {
                const result = await this._dsoCall(dso, "select", false);
                if (result) {
                    this.bizItem = result;
                } else {
                    this.bizItem = [];
                }
                if (this.lstFactory === "ALL" || this.lstItem === "ALL") {
                    // this.showNotification(
                    //     "warning",
                    //     this.$t("Please select Factory and Item to import!"),
                    //     "",
                    //     4000
                    // );
                    this.canImport = false;
                } else {
                    this.canImport = true;
                }
            } catch (error) {
                console.error("Error loading items:", error);
                this.showNotification(
                    "error",
                    this.$t("Error loading items. Please try again."),
                    "",
                    4000
                );
                this.bizItem = [];
                this.canImport = false;
            }
        },
        async getListCodes() {
            let lstCommoncode = await this._getCommonCode2(
                [
                    "SWCM0110",
                    "LGPO2001",
                    "LGPO2002",
                    "LGCM0210",
                    "LGCM0130",
                    "LGCM0110",
                    "LGCM0120",
                ],
                this.user.TCO_COMPANY_PK
            );
            this.LengthUpper = lstCommoncode[0];
        },
        updateImportPermission() {
            this.canImport = this.lstFactory !== "ALL" && this.lstItem !== "ALL";
        },
        async onChangeFactory() {

            if (this.lstFactory === "ALL" || this.lstItem === "ALL") {
                // this.showNotification("warning", this.$t("Please select Factory and Item to import!"), "", 4000);
                this.canImport = false;
                return;
            }
            this.canImport = true;
            this.impValidValue = '';
            this.impValidCol = -1;

            if (this.tab_staus == 1) {

                if (this.tab_staus == 1) {
                    this.impEndCol = 73;
                    this.imp_start_row = 2;
                    this.imp_template_file = 'report/sw/fx/rpt_import_swfx010_vt.xlsx';
                    this.imp_store_prod = 'SW_IMP_SWFX010_ORDER';
                }
            }
            // if (this.tab_staus == 2) {//Translate
            //     this.tab_staus = 2;
            //     //alert(this.lstFactory+"-0-"+this.tab_staus);
            //     if (this.lstFactory == 'ENG-ANTA-QR')//TYPE OLD ONE TEMPLET SAME CHINA ANTA=ENGLISH ANTA QR
            //     {
            //         //alert(this.lstFactory);
            //         this.impEndCol = 25;
            //         this.imp_start_row = 2;
            //         this.imp_template_file = 'report/sw/nk/swnk050_import_order_detail_v2.xlsx';
            //         this.imp_store_prod = 'SZ_IMP_SWNK050_ORDER_DTL_V2';
            //     }


        },
        getSearchParas() {
            let paras = [];
            if (this.selectedTab === "tabOrder") {
                paras = [
                    this.selectedCompany,
                    this.txtAccCD_NM,
                    this.month.replace("-", ""),
                    this.month_to.replace("-", ""),
                    this.lstFactory,
                    this.lstItem
                ];
            } else {
                paras = [
                    this.selectedCompany,
                    this.deli_date.replace("-", ""),//this.txtPartnerCD_NM,
                    this.txtAccCD_NM,
                    this.txtNation,//this.selectedAccountType,
                    this.month.replace("-", ""),
                    this.lstFactory,
                    this.month_to.replace("-", ""),
                    this.lstItem

                ];
            }
            return paras;
        },
        search() {
            let paras = this.getSearchParas();
            if (this.selectedTab === "tabOrder") {
                this.$refs[this.selectedTab].search(paras);
            }
            else {
                if (this.txtAccCD_NM != '') {
                    this.$refs[this.selectedTab].search(paras);
                }
                else {
                    alert("pls,input PO NO and Nation to search for export data!");
                }
            }
        },
        addNew() {
            let defaultParas = {
            };
            this.$refs[this.selectedTab].addNew(defaultParas);
        },
        markDeleteItems() {
            this.$refs[this.selectedTab].markDeleteItems();
        },
        async save() {

            let tab = 0;
            if (this.selectedTab == "tabOrder") {
                tab = 0;
            } /*else if (this.selectedTab == "tabMCL") {
                tab = 1;
            }
            else if (this.selectedTab == "tabSeason") {
                   tab = 2;
				   let paras = this.getSearchParas();
					this.$refs[this.selectedTab].save(paras);
                 } 
            else if (this.selectedTab == "tabTranslate") { 
                tab = 3;
            }*/
            else if (this.selectedTab == "tabExport") {
                tab = 2;
                /*alert("Delete Data Order And MCL?");
                const dso = {
                 type: "process",
                 updpro: "SW_PRO_SW10090_DELETE_ORD_MCL",
                 para: [this.selectedCompany, this.month.replace("-", ""), tab, this.lstFactory]
                 };
                 const result = await this._dsoCall(dso, "process", false);
                  setTimeout(() => { 
                      this.search(); 
                  }, 1000);*/
            }
            else if (this.selectedTab == "tabExportAutoSize") {
                tab = 5;
                /*alert("Delete Data Order And MCL?");
                const dso = {
                 type: "process",
                 updpro: "SW_PRO_SW10090_DELETE_ORD_MCL",
                 para: [this.selectedCompany, this.month.replace("-", ""), tab, this.lstFactory]
                 };
                 const result = await this._dsoCall(dso, "process", false);
                  setTimeout(() => { 
                      this.search(); 
                  }, 1000);*/
            }
            //console.log(result); 
        },
        async OnDeleteMaster() {
            let tab = 4;
            alert("Delete Data Order?");
            const dso = {
                type: "process",
                updpro: "SW_PRO_SWFX010_DELETE",
                para: [this.selectedCompany, this.month.replace("-", ""), this.month_to.replace("-", ""), this.lstFactory, this.txtAccCD_NM, this.txtPartnerCD_NM, this.lstItem]

            }; // 
            const result = await this._dsoCall(dso, "process", false);
            setTimeout(() => {
                this.search();
            }, 1000);

        },
        async onProcessAutoSize() {
            const dso = {
                type: "process",
                //updpro: "SW_PRO_SW10110_DELETE_ORD_MCL",
                //para: [this.selectedCompany, this.month.replace("-", ""), tab, this.lstFactory]
                updpro: "sp_sel_swnk030_export_v1",
                para: [this.selectedCompany, '', '', '', this.month.replace("-", ""), 'V3', ''],
                //para: [this.selectedCompany,'','','',this.month.replace("-", ""),this.lstFactory,''],
            };
            const result = await this._dsoCall(dso, "process", false);
            setTimeout(() => {
                this.search();
            }, 1000);
        },
        //============================report-------
        async onReport() {

            if (this.lstFactory === "ALL" || this.lstItem === "ALL") {
                this.showNotification("warning", this.$t("⚠️ Please select Factory and Item to Print!"), "", 4000);
                this.canImport = false;
                return;
            }

            const data_seach = [{
                P_FILE_NAME_NEW: "rptswsoNK030_",
                p_company_pk: this.selectedCompany,
                p_PartnerCD_NM: this.deli_date.replace("-", ""),//this.deli_date.replace("-", ""),   p_PartnerCD_NM :this.txtPartnerCD_NM
                p_AccCD_NM: this.txtAccCD_NM,
                p_AccountType: this.txtNation,
                p_month: this.month.replace("-", ""),
                p_factory_pk: this.lstFactory,
                p_month_to: this.month_to.replace("-", ""),
                p_item: this.lstItem

            },];
            var file_nm = "rpt_OMFLX001_order_report" + "_" + this.user.USER_ID + ".xlsx";//rptswso710_barcode_detail_nike
            var url_path = "/report/rptswso420/rptswsofx010";//D:\Webproject\gsf20\app\Controllers\Http\report\SW\SO\rptswso420.js-->rptswsoNK050_01
            try {
                const result = await this.$axios.$get(url_path, {
                    responseType: "blob",
                    params: {
                        para: data_seach,
                    },
                });
                if (result) {
                    this._ExcelSaveAs(result, file_nm);
                } else {
                    this.showNotification(
                        "danger",
                        this.$t("fail_to_export_report"),
                        "",
                        4000
                    );
                }
            } catch (e) {
                this.showNotification("danger", e.message, "", 4000);
            }

        },
        async onReportCSV() {
            this.isProcessing = true;
            this.isLoading = true;
            this.loadingMessage = {
                english: "Please, wait while the data is being exported to Excel...",
                vietnamese: "Vui lòng chờ trong khi báo cáo đang được tạo đến Excel..."
            };

            if (!this._hasValue(this.lstFactory)) {
                this.showNotification("danger", this.$t("please_select_one_consignor"), "", 4000);
                return;
            }
            this.cancelTokenSource = this.$axios.CancelToken.source();
            let p_param = [
                this.selectedCompany,
                this.txtAccCD_NM,
                this.month.replace("-", ""),
                this.month_to.replace("-", ""),
                this.lstFactory,
                this.lstItem
            ];
            let report_no = this.lstFactory;
            let report_path = "";
            let report_name = "";
            let report_name_ext = "pdf";
            let excel = [];


            let report_main = "rpt_swnk090_csv";
            let report = "rpt_swnk090_PO_" + this.txtAccCD_NM + "_" + this.month.replace("-", "");
            try {
                this._ExcelSaveAs(await this.$axios.$get('/dso/makereport', {
                    responseType: "blob", params: {
                        template: "report/sw/nk/" + report_main + ".xlsx",
                        excel: JSON.stringify([{
                            insertRange: [{
                                range: "A1:T10", proc: "SZ_RPT_SWNK090_CSV_NOCACHE", params: [...p_param],//SW_SEL_SW10110_export_custom
                            }],
                            insertRows: [{
                                startRow: 2, proc: "SZ_RPT_SWNK090_CSV_NOCACHE", params: [...p_param],

                                //startRow: 8, proc: "SW_SEL_SW10090_REPORT_FACT_DT", params: [...p_param]
                            }]
                        }]),
                        convert: "xlsx"
                    }
                }), report + "." + "xlsx");
            } catch (e) {
                this.showNotification("danger", this.$t("fail_to_export_report"), "", 4000);
            }
            finally {
                this.isProcessing = false;
                this.isLoading = false;
                this.loadingMessage = '';
            }

        },
        cancelAction() {
            try {
                if (this.cancelTokenSource) {
                    this.cancelTokenSource.cancel(`Export request canceled by user`);
                }
            } catch (error) {
                console.error("Error cancelling request:", error);
            } finally {
                this.isProcessing = false;
                this.isLoading = false;
            }
        },
        //===========end==print-CSV===========================
        async onReport2() {

            /*const data_seach = [{
                                   P_RPT_FILE: "rpt_SWSO110_AUTO_SIZE",
                                   P_FILE_TYPE: ".xlsx" ,                                     
                                   p_AccountCode : ""   ,
                                   p_AccountType  : ""  ,                                    
                                   p_IMPORT_DATE  : ""  ,
                                   p_Factory  : ""      ,
                                   p_upper_length : ""  //,
                                   //P_LANGUAGE : "rpt_SWSO110_AUTO_SIZE", 
                                  // p_CRT_BY  : this.user.USER_ID  
                                    
                        	
                        }, ];
                        var file_nm =
                            "rpt_SWSO110_AUTO_SIZE" + "_" + this.user.USER_ID + ".xlsx";
                        var url_path = "/report/rptSWSO110/onAutoSize";
                        try {
                            const result = await this.$axios.$get(url_path, {
                                responseType: "blob",
                                params: {
                                    para: data_seach,
                                },
                            });
                            if (result) {
                                this._ExcelSaveAs(result, file_nm);
                            } else {
                                this.showNotification(
                                    "danger",
                                    this.$t("fail_to_export_report"),
                                    "",
                                    4000
                                );
                            }
                        } catch (e) {
                            this.showNotification("danger", e.message, "", 4000);
                        }*/
            if (!this._hasValue(this.lstFactory)) {
                this.showNotification("danger", this.$t("please_select_one_consignor"), "", 4000);
                return;
            }
            let p_param = [
                this.selectedCompany,
                this.txtPartnerCD_NM,
                this.txtAccCD_NM,
                this.selectedAccountType,
                this.month.replace("-", ""),
                this.lstFactory,
                this.month_to.replace("-", ""),
                this.lstItem
            ];
            let report_no = this.lstFactory;
            let report_path = "";
            let report_name = "";
            let report_name_ext = "pdf";
            let excel = [];


            let report_main = "rpt_swnk030_barcode_detail_v01";
            let report = "rpt_swnk030_barcode_detail_PO_" + this.txtAccCD_NM + "_" + this.month.replace("-", "");
            try {
                this._ExcelSaveAs(await this.$axios.$get('/dso/makereport', {
                    responseType: "blob", params: {
                        template: "report/sw/nk/" + report_main + ".xlsx",
                        excel: JSON.stringify([{
                            insertRange: [{
                                range: "A1:T10", proc: "SZ_SEL_SWNK030_EXPORT_MST_NOCACHE", params: [...p_param],//SW_SEL_SW10110_export_custom
                            }],
                            insertRows: [{
                                startRow: 11, proc: "SZ_SEL_SWNK030_EXPORT_NOCACHE", params: [...p_param], stringColumns: ["PO_NO", "BARCODE"], subStyle: {
                                    font: { bold: true }, fill: {
                                        type: 'pattern',
                                        pattern: 'solid',
                                        fgColor: { argb: 'FFE599' },
                                        bgColor: { argb: 'FFE599' }
                                    }
                                }
                                //startRow: 8, proc: "SW_SEL_SW10090_REPORT_FACT_DT", params: [...p_param]
                            }]
                        }]),
                        convert: "xlsx"
                    }
                }), report + "." + "xlsx");
            } catch (e) {
                this.showNotification("danger", this.$t("fail_to_export_report"), "", 4000);
            }

        },
        print() { },
        onAfterImport(obj) {
            this.search()
        }
    }
};

</script>

<style scoped>
.loading-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.7);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 9999;
}

.loading-message {
    background-color: white;
    padding: 30px;
    border-radius: 10px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1), 0 1px 3px rgba(0, 0, 0, 0.08);
    text-align: center;
    max-width: 80%;
    animation: fadeIn 0.2s ease-out;
}

.loading-message div {
    font-weight: 600;
    color: #333;
}

.loading-message div:first-child {
    margin-bottom: 15px;
    font-size: 1.1em;
    color: #2c3e50;
}

.loading-message div:last-child {
    font-size: 0.9em;
    color: #7f8c8d;
}

.loading-spinner {
    border: 4px solid #f3f3f3;
    border-top: 4px solid #3498db;
    border-radius: 50%;
    width: 40px;
    height: 40px;
    animation: spin 1s linear infinite;
    margin: 0 auto 20px;
}

.cancel-button {
    background-color: #e74c3c;
    color: white;
    padding: 10px 20px;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    font-weight: bold;
    transition: background-color 0.3s ease;
}

.cancel-button:hover {
    background-color: #c0392b;
}

@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(-20px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

@keyframes spin {
    0% {
        transform: rotate(0deg);
    }

    100% {
        transform: rotate(360deg);
    }
}
</style>
//=========container=========================

print() { },

}
};

